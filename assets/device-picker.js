import { Component } from '@theme/component';

/**
 * Brand tabs that narrow a phone model select to one brand's option group.
 *
 * @typedef {object} Refs
 * @property {HTMLSelectElement} select - The model select.
 * @property {HTMLFieldSetElement} [brands] - The brand tabs, hidden until this component runs.
 *
 * @extends {Component<Refs>}
 */
class DevicePickerComponent extends Component {
  requiredRefs = ['select'];

  connectedCallback() {
    super.connectedCallback();
    const { select, brands } = this.refs;

    const wanted = new URLSearchParams(window.location.search).get('model')?.toLowerCase();
    const match = wanted ? [...select.options].find((option) => option.value.toLowerCase() === wanted) : undefined;
    if (match) select.value = match.value;

    const group = select.selectedOptions[0]?.parentElement;
    if (!brands || !(group instanceof HTMLOptGroupElement)) return;

    for (const radio of brands.querySelectorAll('input')) radio.checked = radio.value === group.label;
    brands.hidden = false;
    this.#filter(group.label, false);
  }

  /**
   * Shows only the chosen brand's models and selects its first one.
   * @param {Event} event - The change event from a brand radio.
   */
  selectBrand(event) {
    if (event.target instanceof HTMLInputElement) this.#filter(event.target.value, true);
  }

  /**
   * @param {string} brand - The option group label to show.
   * @param {boolean} selectFirst - Whether to select the group's first model.
   */
  #filter(brand, selectFirst) {
    const { select } = this.refs;

    for (const group of select.querySelectorAll('optgroup')) {
      const active = group.label === brand;
      // Safari ignores hidden on option groups, so disable them as well.
      group.hidden = !active;
      group.disabled = !active;
      if (active && selectFirst) select.value = group.querySelector('option')?.value ?? '';
    }

    if (selectFirst) select.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

if (!customElements.get('device-picker-component')) {
  customElements.define('device-picker-component', DevicePickerComponent);
}
