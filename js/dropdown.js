/**
 * Custom Dropdown Component
 * A beautiful, accessible custom select dropdown
 */

export class Dropdown {
  constructor(element, options = {}) {
    this.originalSelect = element;
    this.options = {
      animationDuration: 200,
      position: 'bottom',
      ...options,
    };

    this.isOpen = false;
    this.selectedIndex = 0;
    this.options = [];

    this._init();
  }

  _init() {
    // Extract options from original select
    const originalOptions = Array.from(this.originalSelect.querySelectorAll('option'));
    this.options = originalOptions.map((opt, index) => ({
      value: opt.value,
      label: opt.label || opt.textContent,
      selected: opt.selected,
      disabled: opt.disabled,
    }));

    this.selectedIndex = this.options.findIndex(opt => opt.selected) || 0;

    // Check if this is the language selector
    const isLanguageSelector = this.originalSelect.id === 'language-select';

    // Create custom dropdown structure
    this.wrapper = document.createElement('div');
    this.wrapper.className = 'custom-dropdown';
    this.wrapper.setAttribute('role', 'combobox');
    this.wrapper.setAttribute('aria-expanded', 'false');
    this.wrapper.setAttribute('aria-haspopup', 'listbox');

    this.selectedDisplay = document.createElement('div');
    this.selectedDisplay.className = 'dropdown-selected';
    this.selectedDisplay.setAttribute('tabindex', '0');
    this.selectedDisplay.setAttribute('role', 'button');
    this.selectedDisplay.setAttribute('aria-haspopup', 'listbox');
    this.selectedDisplay.setAttribute('aria-expanded', 'false');

    this.selectedLabel = document.createElement('span');
    this.selectedLabel.className = 'dropdown-label';

    // For language selector, show globe icon instead of text
    if (isLanguageSelector) {
      this.selectedLabel.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>';
    } else {
      this.selectedLabel.textContent = this.options[this.selectedIndex]?.label || '';
    }

    this.chevronIcon = document.createElement('span');
    this.chevronIcon.className = 'dropdown-chevron';
    this.chevronIcon.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;

    this.selectedDisplay.appendChild(this.selectedLabel);
    this.selectedDisplay.appendChild(this.chevronIcon);

    this.dropdownList = document.createElement('div');
    this.dropdownList.className = 'dropdown-list';
    this.dropdownList.setAttribute('role', 'listbox');
    this.dropdownList.setAttribute('aria-label', 'Options');

    this.options.forEach((option, index) => {
      const item = document.createElement('div');
      item.className = `dropdown-item${option.disabled ? ' disabled' : ''}${index === this.selectedIndex ? ' selected' : ''}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', index === this.selectedIndex);
      item.setAttribute('data-index', index);
      item.setAttribute('data-value', option.value);
      item.setAttribute('tabindex', '-1');

      if (option.disabled) {
        item.setAttribute('aria-disabled', 'true');
      }

      const itemLabel = document.createElement('span');
      itemLabel.className = 'dropdown-item-label';
      itemLabel.textContent = option.label;

      const itemCheck = document.createElement('span');
      itemCheck.className = 'dropdown-item-check';
      itemCheck.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;

      item.appendChild(itemLabel);
      item.appendChild(itemCheck);

      if (!option.disabled) {
        item.addEventListener('click', (e) => this._selectItem(index, e));
        item.addEventListener('mouseenter', () => this._highlightItem(index));
        item.addEventListener('mouseleave', () => this._clearHighlight());
      }

      this.dropdownList.appendChild(item);
    });

    this.wrapper.appendChild(this.selectedDisplay);
    this.wrapper.appendChild(this.dropdownList);

    // Replace original select with custom dropdown
    this.originalSelect.style.display = 'none';
    this.originalSelect.parentNode.insertBefore(this.wrapper, this.originalSelect.nextSibling);

    // Bind events
    this._bindEvents();
  }

  _bindEvents() {
    // Toggle dropdown
    this.selectedDisplay.addEventListener('click', (e) => {
      e.preventDefault();
      this.toggle();
    });

    // Keyboard navigation
    this.selectedDisplay.addEventListener('keydown', (e) => this._handleKeydown(e));
    this.dropdownList.addEventListener('keydown', (e) => this._handleKeydown(e));

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!this.wrapper.contains(e.target)) {
        this.close();
      }
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (this.isOpen) {
          this._positionDropdown();
        }
      }, 100);
    });
  }

  _handleKeydown(e) {
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          const highlighted = this.dropdownList.querySelector('.highlighted');
          if (highlighted) {
            const index = parseInt(highlighted.getAttribute('data-index'));
            this._selectItem(index, e);
          }
        }
        break;

      case 'ArrowDown':
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this._navigate(1);
        }
        break;

      case 'ArrowUp':
        e.preventDefault();
        if (!this.isOpen) {
          this.open();
        } else {
          this._navigate(-1);
        }
        break;

      case 'Escape':
        e.preventDefault();
        this.close();
        this.selectedDisplay.focus();
        break;

      case 'Tab':
        this.close();
        break;
    }
  }

  _navigate(direction) {
    const items = Array.from(this.dropdownList.querySelectorAll('.dropdown-item:not(.disabled)'));
    const currentIndex = items.findIndex(item => item.classList.contains('highlighted'));
    let newIndex = currentIndex + direction;

    if (newIndex < 0) newIndex = items.length - 1;
    if (newIndex >= items.length) newIndex = 0;

    this._highlightItemByElement(items[newIndex]);
  }

  _highlightItem(index) {
    const items = this.dropdownList.querySelectorAll('.dropdown-item');
    items.forEach((item, i) => {
      item.classList.toggle('highlighted', i === index);
    });
  }

  _clearHighlight() {
    const items = this.dropdownList.querySelectorAll('.dropdown-item');
    items.forEach(item => item.classList.remove('highlighted'));
  }

  _highlightItemByElement(element) {
    const items = this.dropdownList.querySelectorAll('.dropdown-item');
    items.forEach(item => item.classList.remove('highlighted'));
    element.classList.add('highlighted');
    element.scrollIntoView({ block: 'nearest' });
  }

  _selectItem(index, event) {
    if (this.options[index].disabled) return;

    const previousIndex = this.selectedIndex;
    this.selectedIndex = index;

    // Check if this is the language selector
    const isLanguageSelector = this.originalSelect.id === 'language-select';

    // Update display - keep globe icon for language selector
    if (isLanguageSelector) {
      this.selectedLabel.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>';
    } else {
      this.selectedLabel.textContent = this.options[index].label;
    }

    // Update items
    const items = this.dropdownList.querySelectorAll('.dropdown-item');
    items.forEach((item, i) => {
      const isSelected = i === index;
      item.classList.toggle('selected', isSelected);
      item.setAttribute('aria-selected', isSelected);
    });

    // Update original select
    this.originalSelect.value = this.options[index].value;

    // Trigger change event on original select
    const changeEvent = new Event('change', { bubbles: true });
    this.originalSelect.dispatchEvent(changeEvent);

    // Close dropdown
    this.close();

    // Trigger custom change callback if exists
    if (this.options.onChange) {
      this.options.onChange(this.options[index].value, index);
    }
  }

  _positionDropdown() {
    const rect = this.selectedDisplay.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Reset vertical position
    this.dropdownList.style.top = '';
    this.dropdownList.style.bottom = '';

    // Calculate available space
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Get the actual rendered height of the dropdown
    const dropdownHeight = this.dropdownList.offsetHeight;

    // Position vertically
    if (spaceBelow >= dropdownHeight || spaceBelow >= spaceAbove) {
      this.dropdownList.style.top = `${rect.height + 8}px`;
      this.wrapper.classList.remove('dropdown-above');
    } else {
      this.dropdownList.style.bottom = `${rect.height + 8}px`;
      this.wrapper.classList.add('dropdown-above');
    }
  }

  open() {
    if (this.isOpen) return;

    this.isOpen = true;
    this.wrapper.classList.add('open');
    this.wrapper.setAttribute('aria-expanded', 'true');
    this.selectedDisplay.setAttribute('aria-expanded', 'true');

    this._positionDropdown();

    // Highlight current selection
    const selectedItem = this.dropdownList.querySelector('.selected');
    if (selectedItem) {
      this._highlightItemByElement(selectedItem);
    }

    // Focus first item
    setTimeout(() => {
      const firstItem = this.dropdownList.querySelector('.dropdown-item:not(.disabled)');
      if (firstItem) {
        firstItem.focus();
      }
    }, this.options.animationDuration / 2);
  }

  close() {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.wrapper.classList.remove('open');
    this.wrapper.setAttribute('aria-expanded', 'false');
    this.selectedDisplay.setAttribute('aria-expanded', 'false');
    
    // Clear highlight when closing
    this._clearHighlight();
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  setValue(value) {
    const index = this.options.findIndex(opt => opt.value === value);
    if (index !== -1) {
      this._selectItem(index);
    }
  }

  getValue() {
    return this.options[this.selectedIndex]?.value;
  }

  setDisabled(disabled) {
    this.wrapper.classList.toggle('disabled', disabled);
    this.originalSelect.disabled = disabled;
    this.selectedDisplay.setAttribute('aria-disabled', disabled);
    this.selectedDisplay.setAttribute('tabindex', disabled ? '-1' : '0');
  }

  destroy() {
    this.originalSelect.style.display = '';
    this.wrapper.remove();
  }
}

/**
 * Initialize all custom dropdowns on the page
 */
export function initDropdowns(selector = 'select.custom-select') {
  const selects = document.querySelectorAll(selector);
  const dropdowns = [];

  selects.forEach(select => {
    // Skip if already has a custom dropdown next to it
    if (select.nextElementSibling?.classList.contains('custom-dropdown')) {
      return;
    }

    const dropdown = new Dropdown(select);
    dropdowns.push(dropdown);
  });

  return dropdowns;
}
