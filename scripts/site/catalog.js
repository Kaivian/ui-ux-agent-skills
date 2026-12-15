const root = document.documentElement;
const themeChoice = document.querySelector('#theme-choice');

if (themeChoice) {
  themeChoice.value = root.dataset.theme || 'system';
  themeChoice.closest('.theme-control').hidden = false;
  themeChoice.addEventListener('change', () => {
    const mode = themeChoice.value;
    if (mode === 'system') delete root.dataset.theme;
    else root.dataset.theme = mode;
    try {
      if (mode === 'system') localStorage.removeItem('ui-theme');
      else localStorage.setItem('ui-theme', mode);
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  });
}

const mobileNav = document.querySelector('.mobile-nav');
if (mobileNav) {
  const mobileTrigger = mobileNav.querySelector('summary');
  mobileNav.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNav.open) {
      mobileNav.open = false;
      mobileTrigger.focus();
    }
  });
  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => { mobileNav.open = false; });
  });
  mobileNav.addEventListener('focusout', (event) => {
    if (mobileNav.open && event.relatedTarget && !mobileNav.contains(event.relatedTarget)) {
      mobileNav.open = false;
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (mobileNav.open && !mobileNav.contains(event.target)) mobileNav.open = false;
  });
}

const filterPanel = document.querySelector('.filter-panel');
const query = document.querySelector('#skill-search');
const category = document.querySelector('#category-filter');
const cards = [...document.querySelectorAll('.skill-slot')];
const atlas = document.querySelector('.hero-figure');
if (atlas && cards.length > 1) {
  const image = atlas.querySelector('#atlas-image');
  const link = atlas.querySelector('#atlas-link');
  const title = atlas.querySelector('#atlas-title');
  const position = atlas.querySelector('#atlas-count');
  const status = atlas.querySelector('#atlas-status');
  const length = String(cards.length).padStart(2, '0');
  let current = 0;

  function showSkill(offset) {
    current = (current + offset + cards.length) % cards.length;
    const card = cards[current];
    const skill = card.querySelector('.skill-link');
    title.textContent = skill.textContent.trim();
    link.href = skill.href;
    image.src = card.querySelector('.plate img').src;
    position.textContent = `${String(current + 1).padStart(2, '0')} / ${length}`;
    status.textContent = `${title.textContent}, skill ${current + 1} of ${cards.length}.`;
  }

  atlas.querySelector('#atlas-prev').addEventListener('click', () => showSkill(-1));
  atlas.querySelector('#atlas-next').addEventListener('click', () => showSkill(1));
  atlas.querySelector('.atlas-controls').hidden = false;
}

const spotlightMedia = matchMedia('(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
for (const card of document.querySelectorAll('.skill-card')) {
  card.addEventListener('pointermove', event => {
    if (!spotlightMedia.matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
  });
}

const count = document.querySelector('#count');
const visibleCount = document.querySelector('.section-count');
const empty = document.querySelector('#empty');
let countAnnounceTimer;

function syncFilterUrl() {
  try {
    const url = new URL(window.location.href);
    const term = query.value.trim();
    const cat = category.value;
    if (term) url.searchParams.set('q', term);
    else url.searchParams.delete('q');
    if (cat) url.searchParams.set('category', cat);
    else url.searchParams.delete('category');
    window.history.replaceState(null, '', url);
  } catch {
    // Static file previews without history permission ignore query syncing.
  }
}

function filterSkills({ immediate = true, syncUrl = true } = {}) {
  const term = query.value.trim().toLowerCase();
  let shown = 0;
  for (const card of cards) {
    const matchesQuery = !term || card.dataset.search.includes(term);
    const matchesCategory = !category.value || card.dataset.category === category.value;
    card.hidden = !(matchesQuery && matchesCategory);
    if (!card.hidden) shown += 1;
  }
  empty.hidden = shown > 0;
  visibleCount.textContent = String(shown).padStart(2, '0');
  const announcement = `${shown} ${shown === 1 ? 'skill' : 'skills'}`;
  window.clearTimeout(countAnnounceTimer);
  if (immediate) {
    count.textContent = announcement;
  } else {
    countAnnounceTimer = window.setTimeout(() => {
      count.textContent = announcement;
    }, 280);
  }
  if (syncUrl) syncFilterUrl();
}

if (filterPanel && query && category) {
  filterPanel.hidden = false;
  try {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get('q');
    const initialCategory = params.get('category');
    if (initialQuery) query.value = initialQuery;
    if (initialCategory && [...category.options].some(opt => opt.value === initialCategory)) {
      category.value = initialCategory;
    }
    if (initialQuery || category.value) {
      filterSkills({ immediate: true, syncUrl: false });
    }
  } catch {
    // Ignore malformed query strings.
  }
  query.addEventListener('input', () => filterSkills({ immediate: false, syncUrl: true }));
  category.addEventListener('change', () => filterSkills({ immediate: true, syncUrl: true }));
  document.querySelector('#reset').addEventListener('click', () => {
    query.value = '';
    category.value = '';
    category.dispatchEvent(new Event('change', { bubbles: true }));
    query.focus();
  });
}

const method = document.querySelector('#installer');
const command = document.querySelector('#install-cmd code');
const commandRegion = document.querySelector('#install-cmd');
const copyButton = document.querySelector('#copy');
const copyLabel = document.querySelector('#copy-label');
const copyStatus = document.querySelector('#copy-status');
let copyAttempt = 0;

function resetCopyState() {
  copyAttempt += 1;
  copyButton.disabled = false;
  copyButton.removeAttribute('aria-busy');
  copyButton.dataset.state = 'idle';
  copyLabel.textContent = 'Copy';
  copyStatus.textContent = '';
  delete copyStatus.dataset.tone;
}

function selectCommandForManualCopy() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(command);
  selection.removeAllRanges();
  selection.addRange(range);
  commandRegion.focus();
}

if (method && command && copyButton) {
  method.disabled = false;
  copyButton.hidden = false;
  method.addEventListener('change', () => {
    command.textContent = method.selectedOptions[0].dataset.command;
    resetCopyState();
  });

  copyButton.addEventListener('click', async () => {
    const value = command.textContent;
    const thisAttempt = ++copyAttempt;
    copyButton.disabled = true;
    copyButton.setAttribute('aria-busy', 'true');
    copyButton.dataset.state = 'loading';
    copyLabel.textContent = 'Copying';
    copyStatus.textContent = '';
    delete copyStatus.dataset.tone;

    try {
      await navigator.clipboard.writeText(value);
      if (thisAttempt !== copyAttempt) return;
      copyButton.dataset.state = 'success';
      copyLabel.textContent = 'Copied';
      copyStatus.textContent = `${method.selectedOptions[0].label} command copied to your clipboard.`;
      copyStatus.dataset.tone = 'success';
    } catch {
      if (thisAttempt !== copyAttempt) return;
      copyButton.dataset.state = 'error';
      copyLabel.textContent = 'Copy';
      selectCommandForManualCopy();
      copyStatus.textContent = 'Command selected. Press Ctrl+C or Command+C to copy it manually.';
      copyStatus.dataset.tone = 'error';
    } finally {
      if (thisAttempt === copyAttempt) {
        copyButton.disabled = false;
        copyButton.removeAttribute('aria-busy');
      }
    }
  });
}

const selectInstances = new Set();
const selectGlyphs = {
  chevron: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
  moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
};

function makeSelectIcon(name, className = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', className);
  svg.innerHTML = selectGlyphs[name] || selectGlyphs.chevron;
  return svg;
}

function enhanceSelect(native, config) {
  const wrapper = document.createElement('div');
  wrapper.className = `custom-select custom-select--${config.variant}`;
  wrapper.dataset.customSelectFor = native.id;

  const trigger = document.createElement('button');
  trigger.className = 'select-trigger';
  trigger.type = 'button';
  trigger.id = `${native.id}-trigger`;
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', `${native.id}-listbox`);

  let leadingIcon = config.leading ? makeSelectIcon(config.leading, 'select-leading') : null;
  if (leadingIcon) trigger.appendChild(leadingIcon);
  const value = document.createElement('span');
  value.className = 'select-value';
  value.id = `${native.id}-value`;
  trigger.appendChild(value);
  trigger.appendChild(makeSelectIcon('chevron', 'select-chevron'));
  trigger.setAttribute('aria-labelledby', `${config.labelledby} ${value.id}`);

  const popover = document.createElement('div');
  popover.className = 'select-popover';
  popover.hidden = true;
  const listbox = document.createElement('ul');
  listbox.className = 'select-options';
  listbox.id = `${native.id}-listbox`;
  listbox.setAttribute('role', 'listbox');
  listbox.setAttribute('aria-labelledby', config.labelledby);
  listbox.tabIndex = -1;
  popover.appendChild(listbox);
  wrapper.append(trigger, popover);
  native.insertAdjacentElement('afterend', wrapper);
  native.hidden = true;
  const externalLabel = document.querySelector(`label[for="${native.id}"]`);
  if (externalLabel) externalLabel.htmlFor = trigger.id;

  const options = [...native.options].map((nativeOption, index) => {
    const option = document.createElement('li');
    option.className = 'select-option';
    option.id = `${native.id}-option-${index}`;
    option.dataset.value = nativeOption.value;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(nativeOption.selected));

    const iconName = config.optionIcons?.[nativeOption.value];
    if (iconName) option.appendChild(makeSelectIcon(iconName, 'option-leading'));
    const label = document.createElement('span');
    label.className = 'option-label';
    label.textContent = nativeOption.label;
    option.appendChild(label);
    const check = document.createElement('span');
    check.className = 'option-check';
    check.appendChild(makeSelectIcon('check'));
    option.appendChild(check);
    listbox.appendChild(option);
    return option;
  });

  let activeIndex = Math.max(0, native.selectedIndex);
  let typeahead = '';
  let typeaheadTimer;

  function update() {
    const selectedIndex = Math.max(0, native.selectedIndex);
    const selectedOption = native.options[selectedIndex];
    value.textContent = selectedOption?.label || '';
    wrapper.dataset.value = native.value;
    trigger.disabled = native.disabled;
    options.forEach((option, index) => {
      option.setAttribute('aria-selected', String(index === selectedIndex));
    });
    if (config.optionIcons && leadingIcon) {
      const nextIcon = makeSelectIcon(config.optionIcons[native.value] || config.leading, 'select-leading');
      leadingIcon.replaceWith(nextIcon);
      leadingIcon = nextIcon;
    }
    if (!popover.hidden) setActive(selectedIndex);
  }

  function setActive(index) {
    if (!options.length) return;
    activeIndex = (index + options.length) % options.length;
    options.forEach((option, optionIndex) => {
      option.dataset.active = String(optionIndex === activeIndex);
    });
    listbox.setAttribute('aria-activedescendant', options[activeIndex].id);
    options[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  function positionPopover() {
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 16;
    const above = rect.top - 16;
    const desired = Math.min(280, listbox.scrollHeight + 8);
    const showAbove = below < Math.min(desired, 200) && above > below;
    const available = Math.max(96, Math.min(280, showAbove ? above : below));
    wrapper.classList.toggle('custom-select--above', showAbove);
    popover.style.setProperty('--select-available', `${available}px`);
  }

  function open() {
    if (native.disabled || !popover.hidden) return;
    for (const instance of selectInstances) {
      if (instance.close !== close) instance.close(false);
    }
    popover.hidden = false;
    wrapper.dataset.open = 'true';
    trigger.setAttribute('aria-expanded', 'true');
    positionPopover();
    setActive(Math.max(0, native.selectedIndex));
    listbox.focus();
  }

  function close(restoreFocus = false) {
    if (popover.hidden) return;
    popover.hidden = true;
    delete wrapper.dataset.open;
    wrapper.classList.remove('custom-select--above');
    trigger.setAttribute('aria-expanded', 'false');
    listbox.removeAttribute('aria-activedescendant');
    options.forEach(option => { option.dataset.active = 'false'; });
    if (restoreFocus) trigger.focus();
  }

  function commit(index) {
    native.selectedIndex = index;
    native.dispatchEvent(new Event('change', { bubbles: true }));
    update();
    close(true);
  }

  const api = { close };
  selectInstances.add(api);
  trigger.addEventListener('click', () => {
    if (popover.hidden) open();
    else close(true);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      open();
      setActive(native.selectedIndex);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      open();
      setActive(event.key === 'Home' ? 0 : options.length - 1);
    }
  });
  listbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(activeIndex + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? 0 : options.length - 1);
    } else if (event.key === 'Enter' || (event.key === ' ' && !typeahead)) {
      event.preventDefault();
      commit(activeIndex);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
    } else if (event.key === 'Tab') {
      close(true);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      window.clearTimeout(typeaheadTimer);
      typeahead += event.key.toLowerCase();
      typeaheadTimer = window.setTimeout(() => { typeahead = ''; }, 500);
      const match = options.findIndex((option, index) => index > activeIndex && option.textContent.toLowerCase().startsWith(typeahead));
      const fallback = options.findIndex(option => option.textContent.toLowerCase().startsWith(typeahead));
      if (match !== -1 || fallback !== -1) setActive(match !== -1 ? match : fallback);
    }
  });
  options.forEach((option, index) => {
    option.addEventListener('click', () => commit(index));
    option.addEventListener('pointerenter', () => setActive(index));
  });
  document.addEventListener('pointerdown', event => {
    if (!wrapper.contains(event.target)) close(false);
  });
  window.addEventListener('resize', () => {
    if (!popover.hidden) positionPopover();
  });
  native.addEventListener('change', update);
  update();
}

if (themeChoice) {
  enhanceSelect(themeChoice, {
    variant: 'theme',
    labelledby: 'theme-choice-label',
    leading: 'monitor',
    optionIcons: { system: 'monitor', light: 'sun', dark: 'moon' },
  });
}
if (category) {
  enhanceSelect(category, {
    variant: 'field',
    labelledby: 'category-filter-label',
    leading: 'filter',
  });
}
if (method) {
  enhanceSelect(method, {
    variant: 'console',
    labelledby: 'installer-label',
    leading: 'terminal',
  });
}

// Interactive UI/UX Craft Lab controls
const labStage = document.querySelector('#lab-stage');
const dirLtr = document.querySelector('#lab-dir-ltr');
const dirRtl = document.querySelector('#lab-dir-rtl');
const motionToggle = document.querySelector('#lab-motion-toggle');
if (labStage && dirLtr && dirRtl && motionToggle) {
  const setDir = (dir) => {
    labStage.dir = dir;
    dirLtr.setAttribute('aria-pressed', String(dir === 'ltr'));
    dirRtl.setAttribute('aria-pressed', String(dir === 'rtl'));
  };
  dirLtr.addEventListener('click', () => setDir('ltr'));
  dirRtl.addEventListener('click', () => setDir('rtl'));
  motionToggle.addEventListener('click', () => {
    const active = motionToggle.getAttribute('aria-pressed') === 'true';
    const next = !active;
    motionToggle.setAttribute('aria-pressed', String(next));
    labStage.dataset.reduceMotion = String(next);
  });
}

const labAction = document.querySelector('#lab-action');
const labActionLabel = document.querySelector('#lab-action-label');
const labActionStatus = document.querySelector('#lab-action-status');
if (labAction && labActionLabel && labActionStatus) {
  let labTimer;
  labAction.addEventListener('click', () => {
    if (labAction.dataset.state === 'loading') return;
    window.clearTimeout(labTimer);
    labAction.dataset.state = 'loading';
    labAction.setAttribute('aria-busy', 'true');
    labActionLabel.textContent = 'Saving';
    labActionStatus.textContent = 'Saving draft invoice.';
    labTimer = window.setTimeout(() => {
      labAction.dataset.state = 'success';
      labAction.removeAttribute('aria-busy');
      labActionLabel.textContent = 'Saved';
      labActionStatus.textContent = 'Draft invoice saved.';
    }, 350);
  });
}

const labSortBtn = document.querySelector('#lab-sort-balance');
const labTable = document.querySelector('#lab-table');
const labTableStatus = document.querySelector('#lab-table-status');
if (labSortBtn && labTable && labTableStatus) {
  labSortBtn.addEventListener('click', () => {
    const th = labSortBtn.closest('th');
    const tbody = labTable.querySelector('tbody');
    const currentSort = th.getAttribute('aria-sort') || 'descending';
    const nextSort = currentSort === 'descending' ? 'ascending' : 'descending';
    th.setAttribute('aria-sort', nextSort);
    const rows = [...tbody.querySelectorAll('tr')];
    rows.sort((a, b) => {
      const diff = Number(a.dataset.amount) - Number(b.dataset.amount);
      return nextSort === 'ascending' ? diff : -diff;
    });
    tbody.append(...rows);
    labTableStatus.textContent = `Sorted by Balance (USD), ${nextSort}.`;
    labSortBtn.focus();
  });
}
