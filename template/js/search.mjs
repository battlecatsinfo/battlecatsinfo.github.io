import {config} from './common.mjs';
import {s2tw, escapeRegExp} from './zh_conv_table.mjs';

class TextSearcher {
	constructor(query, {
		fields = [
			['name', 'zh-tw'],
			['jpName', 'ja'],
		],
		matchCase = false,
		withDetails = false,
		hansCrossSearch = config.hansCrossSearch,
	} = {}) {
		Object.assign(this, {
			query,
			fields,
			matchCase,
			withDetails,
			hansCrossSearch,
		});

		let q = String(query ?? '');
		q = hansCrossSearch ? s2tw(q).source : escapeRegExp(q);
		const flags = matchCase ? 'gu' : 'gui';
		this._query = new RegExp(q, flags);
	}

	search(obj) {
		for (const [field, lang] of this.fields) {
			const value = obj[field];
			if (value === undefined) { continue; }

			this._query.lastIndex = 0;
			const m = this._query.exec(value);
			if (!m) { continue; }

			if (!this.withDetails) {
				return true;
			}

			const index = m.index;
			const len = m[0].length;
			return {
				value,
				key: value.slice(index, index + len),
			};
		}

		if (!this.withDetails) {
			return false;
		}

		return null;
	}

	highlight(text, tag = 'span') {
		const frag = document.createDocumentFragment();
		if (!this._query.source || this._query.source === '(?:)') {
			if (text) {
				frag.append(text);
			}
			return frag;
		}
		this._query.lastIndex = 0;
		let lastIndex = 0;
		for (const m of text.matchAll(this._query)) {
			if (m.index > lastIndex) {
				frag.append(text.slice(lastIndex, m.index));
			}
			const el = document.createElement(tag);
			el.textContent = m[0];
			frag.append(el);
			lastIndex = m.index + m[0].length;
		}
		if (lastIndex < text.length) {
			frag.append(text.slice(lastIndex));
		}
		return frag;
	}
}

// Map ids encode `category * 1000 + map`, stage ids encode `category * 1e6 + map * 1000 + stage`.
function stagePageHref(item, isMap) {
	const categoryId = isMap ? Math.floor(item.id / 1000) : Math.floor(item.id / 1000000);
	const mapId = isMap ? item.id % 1000 : Math.floor((item.id % 1000000) / 1000);
	const stageId = item.id % 1000;
	const url = new URL('/stage.html', location.href);
	url.searchParams.set('s', `${categoryId}-${mapId}${isMap ? '' : `-${stageId}`}`);
	return url;
}

export {
	TextSearcher,
	stagePageHref,
};
