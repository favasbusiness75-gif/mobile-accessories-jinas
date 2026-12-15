import { Component } from '@theme/component';

/**
 * A brand select that narrows the phone model select to one brand's option group.
 * Without this component the model select shows every brand as an option group.
 *
 * @typedef {object} Refs
 * @property {HTMLSelectElement} select - The model select.
 * @property {HTMLSelectElement} [brand] - The brand select.
 * @property {HTMLElement} [brandField] - The brand field, hidden until this component runs.
 *
 * @extends {Component<Refs>}
 */
class DevicePickerComponent extends Component {
  requiredRefs = ['select'];

  connectedCallback() {
    super.connectedCallback();
    const { select, brand, brandField } = this.refs;

    const wanted = (new URLSearchParams(window.location.search).get('model') ?? this.#storedModel())?.toLowerCase();
    const match = wanted ? [...select.options].find((option) => option.value.toLowerCase() === wanted) : undefined;
    if (match) select.value = match.value;

    const group = select.selectedOptions[0]?.parentElement;
    if (!brand || !brandField || !(group instanceof HTMLOptGroupElement)) return;

    brand.value = group.label;
    brandField.hidden = false;
    this.#filter(group.label, false);
  }

  /** @returns {string | null} The model chosen on a Shop by model tile this session. */
  #storedModel() {
    try {
      return sessionStorage.getItem('selected-model');
    } catch {
      return null;
    }
  }

  /**
   * Shows only the chosen brand's models and selects its first one.
   * @param {Event} event - The change event from the brand select.
   */
  selectBrand(event) {
    if (event.target instanceof HTMLSelectElement) this.#filter(event.target.value, true);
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
