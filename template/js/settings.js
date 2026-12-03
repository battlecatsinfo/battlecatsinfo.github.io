import {DB_NAME, DB_VERSION, config, toggleTheme, resetTheme, saveBlob} from './common.mjs';

const sidebarLinks = [...document.querySelectorAll('.settings-nav a[href]')];

function setActiveSidebarLink(targetLink) {
	for (const node of sidebarLinks)
		node.classList.remove('focus');
	if (targetLink)
		targetLink.classList.add('focus');
}

function onSidebarAnchorClick(event) {
	setActiveSidebarLink(event.currentTarget);
}

function onTabLinkClick(event) {
	const tabElem = event.currentTarget;
	const targetId = tabElem.value;
	for (const elem of document.getElementsByClassName("treasure"))
		elem.hidden = true;
	document.getElementById(targetId).hidden = false;
	for (const elem of document.getElementsByClassName("tablink"))
		elem.classList.remove('atab');
	tabElem.classList.add("atab");
}

function renderEmptyFavorites() {
	const card = document.getElementById('my-stars-card');
	const p = document.createElement('p');
	p.className = 'fav-empty';
	p.textContent = '你還沒有收藏的貓咪，在貓咪檢視畫面按下「★加入我的最愛」或貓咪圖鑑收藏貓咪。';
	card.replaceChildren(p);
}

function onStarCatDeleteClick(event) {
	event.preventDefault();
	const tr = event.target.parentNode.parentNode;
	const id = parseInt(tr.children[0].children[0].innerText.slice(1));
	myFavCats = myFavCats.filter(x => x.id != id);
	config.starCats = myFavCats;
	tr.remove();
	if (!myFavCats.length) {
		renderEmptyFavorites();
	}
	return false;
}

function syncRadioGroupState(name) {
	for (const input of document.querySelectorAll(`input[type="radio"][name="${name}"]`)) {
		const label = input.closest('.option-item');
		if (label) {
			label.classList.toggle('is-checked', input.checked);
		}
	}
}

function onSettingChange(event) {
	const elem = event.currentTarget;
	const name = elem.name;
	const value = elem.value;

	if (elem.type === 'radio') {
		syncRadioGroupState(name);
	}

	if (!elem.validity.valid) {
		return;
	}

	// special handling of treasures
	if (name.startsWith('t$')) {
		const idx = parseInt(name.slice(2));
		config.setTreasure(idx, value);
		return;
	}

	// special handling to switch the color theme immediately
	if (name === 'theme') {
		if (value)
			toggleTheme(value);
		else
			resetTheme();
		return;
	}

	if (!(name in config)) {
		throw new Error(`Missing handler for setting: ${name}`);
	}
	config[name] = value;
}

for (const elem of sidebarLinks) {
	elem.addEventListener('click', onSidebarAnchorClick);
}

if ('IntersectionObserver' in window && sidebarLinks.length) {
	const linkById = new Map();
	const sections = [];
	for (const link of sidebarLinks) {
		const id = link.getAttribute('href').slice(1);
		const heading = document.getElementById(id);
		const section = heading ? heading.closest('.settings-group') : null;
		if (section) {
			linkById.set(section, link);
			sections.push(section);
		}
	}
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (entry.isIntersecting) {
				setActiveSidebarLink(linkById.get(entry.target));
				break;
			}
		}
	}, {
		rootMargin: '-15% 0px -70% 0px',
		threshold: 0,
	});
	for (const section of sections) {
		observer.observe(section);
	}
}

for (const elem of document.getElementsByClassName('tablink')) {
	elem.addEventListener('click', onTabLinkClick);
}

const radioNames = new Set();
for (const elem of document.getElementById('settings').elements) {
	if (!elem.name) { continue; }
	elem.addEventListener('change', onSettingChange);

	// init value
	const name = elem.name;
	let value;
	if (name.startsWith('t$')) {
		const idx = parseInt(name.slice(2));
		value = config.getTreasure(idx);
	} else if (name === 'theme') {
		value = config.colorTheme;
	} else {
		value = config[name];
	}

	if (elem.type === 'radio') {
		elem.checked = elem.value == value;
		radioNames.add(name);
	} else {
		elem.value = value;
	}
}
for (const name of radioNames) {
	syncRadioGroupState(name);
}

const myFavCatsEl = document.querySelector('#my-stars tbody');
let myFavCats = config.starCats;
if (!myFavCats.length) {
	renderEmptyFavorites();
} else {
	for (let cat of myFavCats) {
		const tr = myFavCatsEl.appendChild(document.createElement('tr'));
		const td1 = tr.appendChild(document.createElement('td'));
		const a = td1.appendChild(document.createElement('a'));
		a.href = './unit.html?id=' + cat.id;
		a.innerText = `#${cat.id}`;
		const td2 = tr.appendChild(document.createElement('td'));
		const a2 = td2.appendChild(document.createElement('a'));
		a2.href = a.href;
		const img = a2.appendChild(new Image());
		img.src = cat.icon;
		const td3 = tr.appendChild(document.createElement('td'));
		td3.innerText = cat.name;
		const td4 = tr.appendChild(document.createElement('td'));
		const a3 = td4.appendChild(document.createElement('a'));
		a3.innerText = '移除';
		a3.className = 'btn-remove';
		a3.onclick = onStarCatDeleteClick;
	}
}

const storageStatusEl = document.getElementById('storage-status');
const storageMeterEl = document.getElementById('storage-meter');
const storageBarEl = document.getElementById('storage-bar');
const storageBarFillEl = document.getElementById('storage-bar-fill');
const storageDetailsEl = document.getElementById('storage-details');

const idbStatusEl = document.getElementById('idb-status');
const cacheClearButton = document.getElementById('cache-clear');

const STORAGE_DETAIL_LABELS = {
	indexedDB: 'IndexedDB',
	caches: 'Cache Storage',
	serviceWorkerRegistrations: 'Service Worker',
	fileSystem: 'File System',
};

function formatBytes(bytes) {
	if (!Number.isFinite(bytes) || bytes < 1024)
		return `${bytes || 0} B`;
	if (bytes < 1024 * 1024)
		return `${(bytes / 1024).toFixed(1)} KB`;
	if (bytes < 1024 * 1024 * 1024)
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatPercent(ratio) {
	const pct = Math.min(100, Math.max(0, ratio * 100));
	if (ratio > 0 && pct < 0.01)
		return '< 0.01%';
	if (pct < 1)
		return `${pct.toFixed(2)}%`;
	return `${pct.toFixed(1)}%`;
}

async function refreshStorageEstimate() {
	storageStatusEl.textContent = '正在讀取儲存空間資訊……';
	storageMeterEl.hidden = true;
	storageDetailsEl.hidden = true;
	storageDetailsEl.replaceChildren();

	if (!('storage' in navigator) || typeof navigator.storage.estimate !== 'function') {
		storageStatusEl.textContent = '此瀏覽器不支援 Storage API（navigator.storage.estimate）。';
		return;
	}

	let estimate;
	try {
		estimate = await navigator.storage.estimate();
	} catch {
		storageStatusEl.textContent = '無法讀取儲存空間使用量（可能在無痕模式或權限受限）。';
		return;
	}

	const usage = estimate.usage ?? 0;
	const quota = estimate.quota ?? 0;

	if (Number.isFinite(quota) && quota > 0) {
		const ratio = usage / quota;
		const pct = Math.min(100, Math.max(0, ratio * 100));
		storageStatusEl.textContent =
			`儲存空間：已使用 ${formatBytes(usage)} / 可用配額 ${formatBytes(quota)}（${formatPercent(ratio)}）。`;
		storageBarEl.setAttribute('aria-valuenow', String(Math.round(pct)));
		storageBarFillEl.style.width = usage > 0 ? `${Math.max(pct, 0.5)}%` : '0%';
		storageMeterEl.hidden = false;
	} else {
		storageStatusEl.textContent = `儲存空間：已使用 ${formatBytes(usage)}。`;
	}

	const details = estimate.usageDetails;
	if (details && typeof details === 'object') {
		const orderedKeys = ['indexedDB', 'caches', 'serviceWorkerRegistrations', 'fileSystem'];
		const seen = new Set();
		const entries = [];

		for (const key of orderedKeys) {
			if (key in details && Number.isFinite(details[key])) {
				seen.add(key);
				if (key === 'indexedDB' || key === 'caches' || details[key] > 0)
					entries.push([key, details[key]]);
			}
		}
		for (const [key, val] of Object.entries(details)) {
			if (!seen.has(key) && Number.isFinite(val) && val > 0)
				entries.push([key, val]);
		}

		if (entries.length) {
			for (const [key, val] of entries) {
				const li = document.createElement('li');
				const label = document.createElement('span');
				label.className = 'storage-details-label';
				label.textContent = STORAGE_DETAIL_LABELS[key] ?? key;
				const value = document.createElement('span');
				value.className = 'storage-details-value';
				value.textContent = formatBytes(val);
				li.append(label, value);
				storageDetailsEl.append(li);
			}
			storageDetailsEl.hidden = false;
		}
	}
}

function probeIndexedDb(name) {
	return new Promise((resolve) => {
		let existed = true;
		let req;
		try {
			req = indexedDB.open(name);
		} catch {
			resolve(null);
			return;
		}
		req.onupgradeneeded = (event) => {
			if (event.oldVersion === 0) {
				existed = false;
				event.target.transaction.abort();
			}
		};
		req.onsuccess = (event) => {
			const db = event.target.result;
			const version = db.version;
			db.close();
			resolve(existed ? {name, version} : null);
		};
		req.onerror = () => resolve(null);
		req.onblocked = () => resolve({name, version: null});
	});
}

async function listIndexedDbs() {
	if (typeof indexedDB.databases === 'function') {
		const raw = await indexedDB.databases();
		return raw
			.filter((db) => db && db.name)
			.sort((a, b) => {
				if (a.name === DB_NAME) return -1;
				if (b.name === DB_NAME) return 1;
				return a.name.localeCompare(b.name);
			});
	}

	const probed = await probeIndexedDb(DB_NAME);
	return probed ? [probed] : [];
}

function deleteIndexedDb(name, onBlocked) {
	return new Promise((resolve, reject) => {
		const req = indexedDB.deleteDatabase(name);
		req.onsuccess = () => resolve();
		req.onerror = () => reject(req.error || new Error(`無法刪除資料庫「${name}」`));
		req.onblocked = () => {
			if (onBlocked)
				onBlocked(name);
		};
	});
}

async function refreshIdbInfo() {
	idbStatusEl.replaceChildren();

	if (!('indexedDB' in window)) {
		idbStatusEl.textContent = 'IndexedDB 版本：此瀏覽器不支援 IndexedDB。';
		return;
	}

	let dbs;
	try {
		dbs = await listIndexedDbs();
	} catch {
		idbStatusEl.textContent = 'IndexedDB 版本：無法讀取（可能在無痕模式或權限受限）。';
		return;
	}

	if (!dbs.length) {
		idbStatusEl.textContent = `IndexedDB 版本：尚未建立（網站版本 ${DB_VERSION}）。`;
		return;
	}

	idbStatusEl.append('IndexedDB 版本：');
	dbs.forEach((db, idx) => {
		if (idx > 0)
			idbStatusEl.append('、');
		const code = document.createElement('code');
		code.className = 'cache-names';
		code.textContent = db.version != null ? `v${db.version}` : `${db.name}（版本未知）`;
		idbStatusEl.append(code);
	});
}

async function clearSiteData() {
	if (!window.confirm('確定要清除網站快取與 IndexedDB 資料嗎？清除後頁面會重新載入。'))
		return;

	cacheClearButton.disabled = true;
	cacheClearButton.textContent = '清除中……';

	try {
		const tasks = [];

		if ('caches' in window) {
			tasks.push(caches.keys().then((names) =>
				Promise.all(names
					.filter((name) => name.startsWith('battlecatsinfo-'))
					.map((name) => caches.delete(name)))));
		}

		if ('indexedDB' in window) {
			let dbNames = [DB_NAME];
			try {
				const dbs = await listIndexedDbs();
				const namesSet = new Set(dbs.map((db) => db.name));
				namesSet.add(DB_NAME);
				dbNames = [...namesSet];
			} catch {
				// Fall back to deleting the primary site database.
			}
			for (const name of dbNames) {
				tasks.push(deleteIndexedDb(name, (blockedName) => {
					idbStatusEl.textContent =
						`刪除「${blockedName}」時受到其他分頁佔用，請關閉本站其他分頁以完成清除……`;
				}));
			}
		}

		await Promise.all(tasks);
		storageStatusEl.textContent = '網站資料已清除，正在重新載入……';
		window.location.reload();
	} catch (err) {
		cacheClearButton.disabled = false;
		cacheClearButton.textContent = '清除網站資料';
		storageStatusEl.textContent = `清除網站資料失敗：${err.message || err}`;
	}
}

function refreshAllStorageInfo() {
	return Promise.all([
		refreshStorageEstimate(),
		refreshIdbInfo(),
	]);
}

const exportStatusEl = document.getElementById('export-status');
const settingsExportButton = document.getElementById('settings-export');

function formatDateForFilename(date) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

function exportSettings() {
	const data = config.exportData();
	const json = JSON.stringify(data, null, 2);
	const blob = new Blob([json], {type: 'application/json'});
	const filename = `battlecatsinfo-settings-${formatDateForFilename(new Date())}.json`;
	saveBlob(blob, filename);
	exportStatusEl.textContent = `已匯出設定檔：${filename}`;
	exportStatusEl.hidden = false;
}

settingsExportButton.addEventListener('click', exportSettings);

cacheClearButton.addEventListener('click', clearSiteData);
refreshAllStorageInfo();
