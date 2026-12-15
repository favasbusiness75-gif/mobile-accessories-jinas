import { Component } from '@theme/component';

/**
 * Live preview for the custom case builder: shows the chosen photo and phone model,
 * and blocks files over the size limit before the native form submits.
 *
 * @typedef {object} Refs
 * @property {HTMLImageElement} previewImage - The photo preview.
 * @property {HTMLElement} fileName - Shows the file name when the file cannot be previewed (PDF).
 * @property {HTMLElement} previewModel - Shows the chosen phone model.
 *
 * @extends {Component<Refs>}
 */
class CaseBuilderComponent extends Component {
  requiredRefs = ['previewImage', 'fileName', 'previewModel'];

  /** @type {AbortController | undefined} */
  #controller;

  /** @type {string | undefined} */
  #objectUrl;

  connectedCallback() {
    super.connectedCallback();
    this.#controller?.abort();
    this.#controller = new AbortController();
    this.addEventListener('change', this.#handleChange, { signal: this.#controller.signal });

    // The model picker may preselect from ?model= before this runs.
    const select = this.querySelector('select');
    if (select) this.refs.previewModel.textContent = select.value;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#controller?.abort();
    this.#revoke();
  }

  /** @param {Event} event */
  #handleChange = (event) => {
    const { target } = event;
    if (target instanceof HTMLSelectElement) {
      this.refs.previewModel.textContent = target.value;
    } else if (target instanceof HTMLInputElement && target.type === 'file') {
      this.#showPhoto(target);
    }
  };

  /** @param {HTMLInputElement} input */
  #showPhoto(input) {
    const { previewImage, fileName } = this.refs;
    const file = input.files?.[0];
    const maxBytes = Number(this.dataset.maxSize) * 1024 * 1024;

    this.#revoke();
    previewImage.hidden = true;
    fileName.textContent = '';

    // An oversized file stays selected but invalid, so the native form refuses to submit it.
    input.setCustomValidity(file && file.size > maxBytes ? this.dataset.sizeError ?? '' : '');
    if (!file || !input.reportValidity()) return;

    if (!file.type.startsWith('image/')) {
      fileName.textContent = file.name;
      return;
    }

    this.#objectUrl = URL.createObjectURL(file);
    previewImage.src = this.#objectUrl;
    previewImage.hidden = false;
  }

  #revoke() {
    if (this.#objectUrl) URL.revokeObjectURL(this.#objectUrl);
    this.#objectUrl = undefined;
  }
}

if (!customElements.get('case-builder-component')) {
  customElements.define('case-builder-component', CaseBuilderComponent);
}
