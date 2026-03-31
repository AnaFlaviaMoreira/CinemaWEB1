/*
  cinema.js
  Shared helpers for the Projeto Cinema application.
  - simple wrapper around localStorage for storing JSON arrays
  - formatting helpers for dates, datetimes and currency
  - small DOM helpers (select builder, message display)
*/

const cinemaStorage = {
  // Retrieve an array stored under `key` (returns [] if not found or on parse error)
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
      return [];
    }
  },
  // Overwrite the stored array for `key`
  save(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
  },
  // Append an item to the array stored at `key` and return the new array
  add(key, item) {
    const items = this.get(key);
    items.push(item);
    this.save(key, items);
    return items;
  },
  // Update an item by id inside the array stored at `key`. Returns new array
  update(key, id, newData) {
    const items = this.get(key);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return items;
    // keep id and createdAt if present
    newData.id = items[idx].id;
    if (!newData.createdAt) newData.createdAt = items[idx].createdAt;
    items[idx] = Object.assign({}, items[idx], newData);
    this.save(key, items);
    return items;
  },
  // Remove an item by id from the array stored at `key`. Returns new array
  remove(key, id) {
    const items = this.get(key).filter(i => i.id !== id);
    this.save(key, items);
    return items;
  },
  // Find a single item by id inside the array stored at `key` (or undefined)
  findById(key, id) {
    return this.get(key).find(item => item.id === id);
  }
};

// Read a query string parameter from the current URL
function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

// Format a date value (ISO or timestamp) to locale date string (pt-BR)
function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleDateString('pt-BR');
}

// Format date + time to a short localized representation
function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  });
}

// Format numbers as Brazilian currency (BRL)
function formatCurrency(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return value;
  return number.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

/*
  Populate a <select> element with given `items`.
  - `renderLabel` is a function(item) that returns the option text
  - `placeholder` is the initial disabled prompt option
*/
function buildSelect(select, items, renderLabel, placeholder) {
  select.innerHTML = '';
  const placeholderOption = document.createElement('option');
  placeholderOption.value = '';
  placeholderOption.textContent = placeholder;
  placeholderOption.disabled = true;
  placeholderOption.selected = true;
  select.appendChild(placeholderOption);

  items.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = renderLabel(item);
    select.appendChild(option);
  });
}

// Show a Bootstrap alert message inside `container`. `type` follows Bootstrap alert classes.
function showMessage(container, message, type = 'success') {
  container.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`;
}

// Simple id generator based on current time (sufficient for this client-only app)
function createId() {
  return Date.now().toString();
}
