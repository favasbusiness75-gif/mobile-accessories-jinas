import { DialogComponent, DialogCloseEvent } from '@theme/dialog';

const STORAGE_KEY = 'welcome-popup-dismissed';

/**
 * Opens the welcome offer once per browser after a delay and remembers the dismissal.
 * In the theme editor it opens only while its section is selected.
 *
 * @extends {DialogComponent}
 */
class WelcomePopupComponent extends DialogComponent {
  /** @type {number | undefined} */
  #timer;

  /** @type {AbortController | undefined} */
  #controller;

  connectedCallback() {
    super.connectedCallback();
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;

    if (window.Shopify?.designMode) {
      document.addEventListener('shopify:section:select', this.#handleEditor, { signal });
      document.addEventListener('shopify:section:deselect', this.#handleEditor, { signal });
      return;
    }

    if (this.#dismissed()) return;

    this.addEventListener(DialogCloseEvent.eventName, this.#remember, { signal });
    this.#timer = window.setTimeout(() => this.showDialog(), Number(this.dataset.delay ?? 0) * 1000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#controller?.abort();
    window.clearTimeout(this.#timer);
  }

  /** @param {Event} event */
  #handleEditor = (event) => {
    if (!(event instanceof CustomEvent) || event.detail?.sectionId !== this.dataset.sectionId) return;
    if (event.type === 'shopify:section:select') this.showDialog();
    else this.closeDialog();
  };

  #remember = () => {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Storage can be blocked; the pop-up then shows again next visit.
    }
  };

  #dismissed() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }
}

if (!customElements.get('welcome-popup-component')) {
  customElements.define('welcome-popup-component', WelcomePopupComponent);
}
