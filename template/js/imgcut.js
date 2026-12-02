import {fetch, saveUrl, saveBlob} from "./common.mjs";

const canvas = document.getElementById("imgcut");
const ctx = canvas.getContext('2d');
const edit = document.getElementById('edit');
const img = new Image();
const preview = document.getElementById('preview');
const pctx = preview.getContext('2d');
const colorSelectEl = document.getElementById('color-select');
let lastT;
let cut;
let imgloaded = false;

let imgfile = '';
let cutfile = '';

class ImgCut {
	constructor(text) {
		if (!text) {
			this.name = '';
			this.cuts = [];
			return;
		}
		const arr = text.replaceAll('\r', '').split('\n');
		this.name = arr[2];
		const L = parseInt(arr[3]);
		let tmp;
		if (!isFinite(L) || L > 5000) throw 'Invalid imgcut';
		this.cuts = new Array(L);
		for (let i = 0; i < L; ++i) {
			tmp = arr[4 + i];
			if (!tmp) {
				this.cuts[i] = [0, 0, 1, 1, ''];
				continue;
			}
			tmp = tmp.split(',');
			const t = new Array(5);
			this.cuts[i] = (t);
			for (let j = 0; j < 4; ++j) {
				let x = parseInt(tmp[j]);
				if (!isFinite(x))
					x = 0;
				t[j] = x;
			}
			t[4] = tmp[4] || '';
		}
	}
}
cut = new ImgCut();

function draw() {
	if (!imgloaded) return;
	let i = 0;
	const nodes = edit.getElementsByClassName('ihover');
	if (nodes.length)
		i = Array.from(edit.children).indexOf(nodes[0]);
	ctx.lineWidth = 2;
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);
	const c = cut.cuts[i];
	ctx.strokeStyle = colorSelectEl.value;
	ctx.strokeRect(c[0], c[1], c[2], c[3]);
}

function createLine(c, i) {
	const tr = document.createElement('tr');
	const tdi = document.createElement('td');
	const tdx = document.createElement('td');
	const tdy = document.createElement('td');
	const tdw = document.createElement('td');
	const tdh = document.createElement('td');
	const tdn = document.createElement('td');
	tdi.innerText = i;
	tdx.innerText = c[0];
	tdy.innerText = c[1];
	tdw.innerText = c[2];
	tdh.innerText = c[3];
	tdn.innerText = c[4];
	tdx.contentEditable = true;
	tdy.contentEditable = true;
	tdw.contentEditable = true;
	tdh.contentEditable = true;
	tdn.contentEditable = true;
	tr.appendChild(tdi);
	tr.appendChild(tdx);
	tr.appendChild(tdy);
	tr.appendChild(tdw);
	tr.appendChild(tdh);
	tr.appendChild(tdn);
	tdx.onblur = function (event) {
		let n = parseInt(event.currentTarget.innerText);
		const i = Array.from(edit.children).indexOf(event.currentTarget.parentNode);
		if (!isFinite(n))
			n = cut.cuts[i][0];
		cut.cuts[i][0] = n;
		event.currentTarget.innerText = n;
		draw();
	};
	tdy.onblur = function (event) {
		let n = parseInt(event.currentTarget.innerText);
		const i = Array.from(edit.children).indexOf(event.currentTarget.parentNode);
		if (!isFinite(n))
			n = cut.cuts[i][1];
		cut.cuts[i][1] = n;
		event.currentTarget.innerText = n;
		draw();
	};
	tdw.onblur = function (event) {
		let n = parseInt(event.currentTarget.innerText);
		const i = Array.from(edit.children).indexOf(event.currentTarget.parentNode);
		if (!isFinite(n))
			n = cut.cuts[i][2];
		cut.cuts[i][2] = n;
		event.currentTarget.innerText = n;
		draw();
	};
	tdh.onblur = function (event) {
		let n = parseInt(event.currentTarget.innerText);
		const i = Array.from(edit.children).indexOf(event.currentTarget.parentNode);
		if (!isFinite(n))
			n = cut.cuts[i][3];
		cut.cuts[i][3] = n;
		event.currentTarget.innerText = n;
		draw();
	};
	tr.onclick = function (event) {
		event.stopPropagation();
		if (lastT) lastT.classList.remove('ihover');
		lastT = event.currentTarget;
		lastT.classList.add('ihover');
		draw();
	};
	tdx.f = tdy.f = tdw.f = tdh.f = tdn.f = true;
	tdx.onkeydown = tdy.onkeydown = tdw.onkeydown = tdh.onkeydown = tdn.onkeydown = function (event) {
		const t = event.currentTarget;
		switch (event.keyCode) {
			case 37: {
				event.preventDefault();
				const x = t.previousElementSibling;
				if (x) {
					x.focus();
					x.f = true;
				}
			}
				break;
			case 38: {
				event.preventDefault();
				let x = t.parentNode;
				if (x) {
					x = x.previousElementSibling;
					if (x) {
						x = x.children[Array.from(t.parentNode.children).indexOf(t)];
						x.focus();
						x.parentNode.click();
						x.f = true;
					}
				}
			}
				break;
			case 39: {
				event.preventDefault();
				const x = t.nextElementSibling;
				if (x) {
					x.focus();
					x.f = true;
				}
			}
				break;
			case 40: {
				event.preventDefault();
				let x = t.parentNode;
				if (x) {
					x = x.nextElementSibling;
					if (x) {
						x = x.children[Array.from(t.parentNode.children).indexOf(t)];
						x.focus();
						x.parentNode.click();
						x.f = true;
					}
				}
			}
				break;
			case 13: {
				event.preventDefault();
				t.blur();
				t.focus();
				break;
			}
			case 8:
				t.textContent = '';
				break;
			default:
				if (t.f) {
					t.textContent = '';
					t.f = false;
				}
		}
	};
	return tr;
}

function exportaimg() {
	if (!imgloaded) return;
	const src = imgfile || (img.src.startsWith('data:') ? '' : img.src);
	const idx = src.lastIndexOf('/');
	const filename = (idx === -1 ? src : src.slice(idx + 1)) || 'export.png';
	saveUrl(img.src, filename);
}

function exportcut() {
	const name = cutfile || '';
	const idx = name.lastIndexOf('/');
	const filename = (idx === -1 ? name : name.slice(idx + 1)) || 'export.imgcut';
	const content = `[imgcut]\n0\n${cut.name}\n${cut.cuts.length}\n${cut.cuts.map(x => x.join(',')).join('\n')}\n`;
	saveBlob(new Blob([content], {type: 'text/plain;charset=utf-8'}), filename);
}

function exportimga() {
	if (!imgloaded) return;

	function download(i) {
		const c = cut.cuts[i];
		if (!c) return;
		preview.width = c[2];
		preview.height = c[3];
		pctx.clearRect(0, 0, preview.width, preview.height);
		pctx.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, c[2], c[3]);
		preview.toBlob(blob => {
			if (blob) {
				saveBlob(blob, `${i}.png`);
			}
			setTimeout(download, 500, i + 1);
		});
	}
	download(0);
}

function exportimg() {
	if (!imgloaded) return;
	let i = 0;
	const nodes = edit.getElementsByClassName('ihover');
	if (nodes.length)
		i = Array.from(edit.children).indexOf(nodes[0]);
	const c = cut.cuts[i];
	preview.width = c[2];
	preview.height = c[3];
	pctx.clearRect(0, 0, preview.width, preview.height);
	pctx.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, c[2], c[3]);
	const filename = 'cut ' + i.toString() + (c[4] ? ` (${c[4]})` : '') + '.png';
	preview.toBlob(blob => {
		if (blob) {
			saveBlob(blob, filename);
		}
	});
}

function addline() {
	const c = [0, 0, 1, 1, ''];
	const nodes = edit.getElementsByClassName('ihover');
	if (nodes.length) {
		const e = nodes[0];
		let idx = Array.from(edit.children).indexOf(e);
		cut.cuts.splice(idx + 1, 0, c);
		e.after(createLine(c, idx + 1));
		let n = e.nextElementSibling;
		do
			n.children[0].innerText = ++idx;
		while ((n = n.nextElementSibling));
		if (lastT) lastT.classList.remove('ihover');
		lastT = e.nextElementSibling;
		lastT.classList.add('ihover');
		return;
	}
	cut.cuts.push(c);
	if (lastT) lastT.classList.remove('ihover');
	lastT = createLine(c, cut.cuts.length - 1);
	lastT.classList.add('ihover');
	edit.appendChild(lastT);
}

function removeline() {
	if (!edit.firstElementChild) return;
	let e;
	let i;
	const nodes = edit.getElementsByClassName('ihover');
	if (!nodes.length) {
		e = edit.lastElementChild;
		i = edit.children.length - 1;
	} else {
		e = nodes[0];
		i = Array.from(edit.children).indexOf(e);
	}
	cut.cuts.splice(i, 1);
	for (let n = e.nextElementSibling; n; n = n.nextElementSibling)
		n.children[0].innerText = i++;
	edit.removeChild(e);
}
document.onclick = function () {
	lastT = null;
	for (let c of edit.getElementsByClassName('ihover'))
		c.classList.remove('ihover');
};
const file = document.getElementById('file');

function importImg() {
	file.accept = "image/*";
	file.onchange = function () {
		if (!this.files[0]) return;
		const f = new FileReader();
		f.onload = function (e) {
			img.src = e.target.result;
		};
		f.readAsDataURL(this.files[0]);
		imgfile = this.files[0].name;
	};
	file.click();
}

function importImgU() {
	let url = prompt('圖片網址', '/img/i/o/icons.png');
	if (url) {
		img.src = url;
		imgfile = url;
		const u = new URL(location.href);
		u.searchParams.set('imgfile', url);
		history.pushState({}, "", u);
	}
}

function importCut() {
	file.accept = '.imgcut';
	file.onchange = function () {
		if (!this.files[0]) return;
		const f = new FileReader();
		f.onload = function (e) {
			cut = new ImgCut(e.target.result);
			edit.textContent = '';
			for (let i = 0; i < cut.cuts.length; ++i)
				edit.appendChild(createLine(cut.cuts[i], i));
		};
		f.readAsText(this.files[0]);
		cutfile = this.files[0].name;
	};
	file.click();
}

function importCutU() {
	let url = prompt('ImgCut網址', '/img/i/o/icons.imgcut');
	if (url) {
		fetch(url)
			.then(res => res.text())
			.then(text => {
				cut = new ImgCut(text);
				edit.textContent = '';
				for (let i = 0; i < cut.cuts.length; ++i)
					edit.appendChild(createLine(cut.cuts[i], i));
				cutfile = url;
				const u = new URL(location.href);
				u.searchParams.set('cutfile', url);
				history.pushState({}, "", u);
			});
	}
}
document.onpaste = function (event) {
	const items = (event.clipboardData || event.originalEvent.clipboardData).items;
	for (let index in items) {
		const item = items[index];
		if (item.kind === 'file') {
			let blob = item.getAsFile();
			let reader = new FileReader();
			reader.onload = function (event) {
				img.src = event.target.result;
				imgfile = 'clipboard';
			};
			reader.readAsDataURL(blob);
			return;
		}
	}
};
async function pasteImg() {
	const items = await navigator.clipboard.read();
	for (const c of items) {
		const imageTypes = c.types.filter(x => x.startsWith('image/'));
		for (const t of imageTypes) {
			const blob = await c.getType(t);
			let reader = new FileReader();
			reader.onload = function (event) {
				img.src = event.target.result;
				imgfile = 'clipboard';
			};
			reader.readAsDataURL(blob);
			return;
		}
	}
}

(async function () {
	img.crossOrigin = "anonymous";
	img.onload = function () {
		canvas.width = this.naturalWidth;
		canvas.height = this.naturalHeight;
		ctx.drawImage(this, 0, 0, this.naturalWidth, this.naturalHeight);
		imgloaded = true;
	};
	img.onerror = function () {
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.fillText("導入圖片失敗", canvas.width / 2, canvas.height / 2);
		imgloaded = false;
	};

	const params = new URLSearchParams(location.search);
	let id = params.get('unit');
	if (id !== null && !Number.isNaN(id = parseInt(id, 10))) {
		if (id < 0) {
			id = -(id + 1);
			fetch(`img/e/${id}/a`).then(res => res.json()).then(data => {
				cut = new ImgCut(data[0]);
				for (let i = 0; i < cut.cuts.length; ++i)
					edit.appendChild(createLine(cut.cuts[i], i));
			}).catch(e => alert(e.message));
			img.src = `/img/e/${id}/c.png`;
		} else {
			const form = parseInt(params.get('form') ?? 0, 10);
			fetch(`img/u/${id}/a`).then(res => res.json()).then(data => {
				cut = new ImgCut(data[form][0]);
				for (let i = 0; i < cut.cuts.length; ++i)
					edit.appendChild(createLine(cut.cuts[i], i));
			}).catch(e => alert(e.message));
			img.src = `/img/u/${id}/c${form}.png`;
		}
	} else {
		imgfile = params.get('imgfile');
		if (imgfile) {
			img.src = imgfile;
		} else {
			ctx.font = "30px serif";
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText("導入圖片以開始", canvas.width / 2, canvas.height / 2);
		}
		cutfile = params.get('cutfile');
		if (cutfile) {
			fetch(cutfile)
				.then(res => res.text())
				.then(text => {
					cut = new ImgCut(text);
					for (let i = 0; i < cut.cuts.length; ++i)
						edit.appendChild(createLine(cut.cuts[i], i));
				});
		}
	}
	ctx.strokeStyle = '#ff1100';

	document.getElementById('import-img-file').addEventListener('click', importImg);
	document.getElementById('import-img-url').addEventListener('click', importImgU);
	document.getElementById('import-img-paste').addEventListener('click', pasteImg);
	document.getElementById('import-cut-file').addEventListener('click', importCut);
	document.getElementById('import-cut-url').addEventListener('click', importCutU);
	document.getElementById('export-part').addEventListener('click', exportimg);
	document.getElementById('export-all').addEventListener('click', exportimga);
	document.getElementById('export-img').addEventListener('click', exportaimg);
	document.getElementById('export-cut').addEventListener('click', exportcut);
	document.getElementById('add-line').addEventListener('click', addline);
	document.getElementById('del-line').addEventListener('click', removeline);
})();
