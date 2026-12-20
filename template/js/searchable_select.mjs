/**
 * Progressive enhancement for a native <select> element:
 * adds a combobox input with filtering, keyboard navigation and a custom
 * option list. The original <select> stays in the DOM as the data source,
 * so existing code that reads/writes `options`, `length`, `selectedIndex`
 * or `appendChild()` keeps working unchanged.
 *
 * Touch-first devices are left untouched and keep the native <select>, whose
 * system picker is easier to operate on a phone.
 */

let uid = 0;

function normalize(text) {
	return text.toLocaleLowerCase();
}

/**
 * @param {HTMLSelectElement} select
 * @returns {HTMLSelectElement}
 */
export function enhanceSelect(select) {
	if (!select || select.dataset.searchable)
		return select;
	// Only enhance mouse-driven devices: a coarse pointer means phone/tablet,
	// where the system picker is more intuitive and a custom list would also
	// squeeze the three-column layout on narrow screens.
	if (globalThis.matchMedia?.('(pointer: coarse)').matches)
		return select;
	select.dataset.searchable = '1';

	const listId = `ss-list-${++uid}`;
	const wrapper = document.createElement('div');
	wrapper.className = 'ss-wrap';

	const input = document.createElement('input');
	input.type = 'text';
	input.className = 'ss-input';
	input.autocomplete = 'off';
	input.spellcheck = false;
	input.placeholder = '搜尋選項';
	input.setAttribute('role', 'combobox');
	input.setAttribute('aria-autocomplete', 'list');
	input.setAttribute('aria-expanded', 'false');
	input.setAttribute('aria-controls', listId);

	const button = document.createElement('button');
	button.type = 'button';
	button.className = 'ss-toggle';
	button.tabIndex = -1;
	button.setAttribute('aria-label', '展開選項');
	button.textContent = '▾';

	const list = document.createElement('ul');
	list.id = listId;
	list.className = 'ss-list';
	list.setAttribute('role', 'listbox');
	list.hidden = true;

	wrapper.append(input, button, list);
	select.hidden = true;
	select.after(wrapper);

	let isOpen = false;
	let query = '';
	let active = -1;
	let visible = [];
	let composing = false;

	function allOptions() {
		return Array.from(select.options);
	}

	function selectedText() {
		const opt = select.options[select.selectedIndex];
		return opt ? opt.textContent : '';
	}

	function filteredOptions() {
		const opts = allOptions();
		const q = normalize(query.trim());
		if (!q)
			return opts;
		return opts.filter(opt => normalize(opt.textContent).includes(q));
	}

	function updateActive(scroll = true) {
		const items = list.querySelectorAll('.ss-item');
		for (let i = 0; i < items.length; ++i)
			items[i].classList.toggle('active', i === active);
		if (active >= 0 && items[active]) {
			input.setAttribute('aria-activedescendant', items[active].id);
			if (scroll)
				items[active].scrollIntoView({block: 'nearest'});
		} else {
			input.removeAttribute('aria-activedescendant');
		}
	}

	function renderList() {
		visible = filteredOptions();
		list.textContent = '';

		if (!visible.length) {
			const li = document.createElement('li');
			li.className = 'ss-empty';
			li.textContent = '無相符選項';
			list.appendChild(li);
			active = -1;
			updateActive(false);
			return;
		}

		if (active < 0 || active >= visible.length)
			active = 0;

		const frag = document.createDocumentFragment();
		const selectedIndex = select.selectedIndex;
		for (let i = 0; i < visible.length; ++i) {
			const opt = visible[i];
			const li = document.createElement('li');
			li.className = 'ss-item';
			li.id = `${listId}-${i}`;
			li.setAttribute('role', 'option');
			li.setAttribute('aria-selected', opt.index === selectedIndex ? 'true' : 'false');
			if (opt.index === selectedIndex)
				li.classList.add('selected');
			li.textContent = opt.textContent;
			li.dataset.index = opt.index;
			frag.appendChild(li);
		}
		list.appendChild(frag);
		updateActive();
	}

	function open() {
		if (isOpen)
			return;
		isOpen = true;
		query = input.value === selectedText() ? '' : input.value;
		list.hidden = false;
		input.setAttribute('aria-expanded', 'true');
		const opts = allOptions();
		active = opts.findIndex(opt => opt.index === select.selectedIndex);
		if (active < 0)
			active = 0;
		renderList();
	}

	function close(restore = true) {
		if (!isOpen)
			return;
		isOpen = false;
		list.hidden = true;
		input.setAttribute('aria-expanded', 'false');
		input.removeAttribute('aria-activedescendant');
		query = '';
		if (restore) {
			input.value = selectedText();
			input.select();
		}
	}

	function choose(opt) {
		if (!opt)
			return;
		const changed = select.selectedIndex !== opt.index;
		isOpen = false;
		list.hidden = true;
		query = '';
		input.setAttribute('aria-expanded', 'false');
		input.removeAttribute('aria-activedescendant');
		if (changed)
			select.selectedIndex = opt.index;
		input.value = selectedText();
		if (changed) {
			select.dispatchEvent(new Event('input', {bubbles: true}));
			select.dispatchEvent(new Event('change', {bubbles: true}));
		}
		input.focus();
		input.select();
	}

	function onSelectChange() {
		if (!isOpen)
			input.value = selectedText();
	}

	function onOptionsChange() {
		if (!isOpen) {
			input.value = selectedText();
			return;
		}
		renderList();
	}

	function applyQuery() {
		if (!isOpen)
			open();
		query = input.value;
		active = 0;
		renderList();
	}

	// Observe programmatic changes made by page scripts (stage.js rebuilds
	// option lists and fills in option labels asynchronously).
	const selectedIndexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
	if (selectedIndexDesc?.get && selectedIndexDesc?.set) {
		Object.defineProperty(select, 'selectedIndex', {
			configurable: true,
			get() {
				return selectedIndexDesc.get.call(select);
			},
			set(value) {
				selectedIndexDesc.set.call(select, value);
				onSelectChange();
			},
		});
	}

	const lengthDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'length');
	if (lengthDesc?.get && lengthDesc?.set) {
		Object.defineProperty(select, 'length', {
			configurable: true,
			get() {
				return lengthDesc.get.call(select);
			},
			set(value) {
				lengthDesc.set.call(select, value);
				onOptionsChange();
			},
		});
	}

	const nativeAppendChild = Node.prototype.appendChild;
	select.appendChild = function (child) {
		const result = nativeAppendChild.call(select, child);
		onOptionsChange();
		return result;
	};

	const observer = new MutationObserver(onOptionsChange);
	observer.observe(select, {childList: true, subtree: true, characterData: true});

	input.addEventListener('focus', () => {
		input.value = selectedText();
		open();
		input.select();
	});

	input.addEventListener('click', () => {
		if (!isOpen) {
			open();
			input.select();
		} else if (!query) {
			input.select();
		}
	});

	input.addEventListener('mouseup', event => {
		if (isOpen && !query) {
			event.preventDefault();
			input.select();
		}
	});

	input.addEventListener('input', () => {
		if (composing)
			return;
		applyQuery();
	});

	input.addEventListener('compositionstart', () => {
		composing = true;
	});

	input.addEventListener('compositionend', () => {
		composing = false;
		applyQuery();
	});

	input.addEventListener('keydown', event => {
		if (event.isComposing)
			return;
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				if (!isOpen) {
					open();
					return;
				}
				if (visible.length) {
					active = (active + 1) % visible.length;
					updateActive();
				}
				break;
			case 'ArrowUp':
				event.preventDefault();
				if (!isOpen) {
					open();
					return;
				}
				if (visible.length) {
					active = (active - 1 + visible.length) % visible.length;
					updateActive();
				}
				break;
			case 'Enter':
				if (isOpen) {
					event.preventDefault();
					if (visible[active])
						choose(visible[active]);
				}
				break;
			case 'Escape':
				if (isOpen) {
					event.preventDefault();
					close();
				}
				break;
			case 'Tab':
				close();
				break;
		}
	});

	input.addEventListener('blur', () => {
		close();
	});

	button.addEventListener('mousedown', event => event.preventDefault());
	button.addEventListener('click', () => {
		if (isOpen) {
			close();
			input.blur();
		} else {
			input.focus();
			if (!isOpen)
				open();
		}
	});

	list.addEventListener('mousedown', event => event.preventDefault());
	list.addEventListener('pointerdown', event => {
		if (!isOpen || (event.pointerType === 'mouse' && event.button !== 0))
			return;
		const li = event.target instanceof Element ? event.target.closest('.ss-item') : null;
		if (!li)
			return;
		event.preventDefault();
		choose(select.options[parseInt(li.dataset.index, 10)]);
	});
	list.addEventListener('click', event => {
		if (!isOpen)
			return;
		const li = event.target instanceof Element ? event.target.closest('.ss-item') : null;
		if (!li)
			return;
		choose(select.options[parseInt(li.dataset.index, 10)]);
	});

	document.addEventListener('pointerdown', event => {
		if (isOpen && !wrapper.contains(event.target))
			close();
	});

	input.value = selectedText();
	return select;
}
