import {config} from './common.mjs';
import {s2tw, escapeRegExp} from './zh_conv_table.mjs';

const searchFields = {
	cat: ['name', 'jpName', 'enName', 'krName'],
	enemy: ['name', 'jpName', 'enName', 'krName', 'fandom'],
	stage: ['name', 'jpName', 'enName', 'krName'],
	translation: ['tw', 'jp', 'en', 'kr'],
	gacha: ['tw_name', 'jp_name', 'en_name'],
};

class TextSearcher {
	constructor(query, {
		fields = searchFields.cat,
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
		this.fields = fields.map(field => typeof field === 'string' ? [field] : field);

		let q = String(query ?? '');
		q = hansCrossSearch ? s2tw(q).source : escapeRegExp(q);
		const flags = matchCase ? 'gu' : 'gui';
		this._query = new RegExp(q, flags);
	}

	search(obj) {
		for (const [field] of this.fields) {
			const value = obj[field];
			if (value === undefined || value === null) { continue; }
			for (const candidate of Array.isArray(value) ? value : [value]) {
				if (candidate === undefined || candidate === null) { continue; }
				const text = String(candidate);

				this._query.lastIndex = 0;
				const m = this._query.exec(text);
				if (!m) { continue; }

				if (!this.withDetails) {
					return true;
				}

				const index = m.index;
				const len = m[0].length;
				return {
					value: text,
					key: text.slice(index, index + len),
					field,
				};
			}
		}

		if (!this.withDetails) {
			return false;
		}

		return null;
	}

	highlight(text, tag = 'span') {
		tag = typeof tag === 'string' && /^[a-z][a-z0-9-]*$/i.test(tag) ? tag : 'span';
		const escapeHTML = value => value.replace(/[&<>"]/g, char => ({
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
		})[char]);
		const source = String(text ?? '');
		let result = '';
		let lastIndex = 0;
		this._query.lastIndex = 0;
		for (const match of source.matchAll(this._query)) {
			const index = match.index;
			result += escapeHTML(source.slice(lastIndex, index));
			result += `<${tag}>${escapeHTML(match[0])}</${tag}>`;
			lastIndex = index + match[0].length;
		}
		return result + escapeHTML(source.slice(lastIndex));
	}
}

function parseIdQuery(query) {
	const value = String(query ?? '').trim();
	if (!/^\d+$/.test(value)) { return null; }
	const id = Number(value);
	return Number.isSafeInteger(id) ? id : null;
}

function matchesIdOrSearch(entity, searcher, id = entity.id ?? entity.i) {
	const queryId = parseIdQuery(searcher.query);
	return (queryId !== null && id !== undefined && id !== null && Number(id) === queryId) ||
		searcher.search(entity);
}

function matchesCat(cat, searcher) {
	const queryId = parseIdQuery(searcher.query);
	return (queryId !== null && Number(cat.id ?? cat.i) === queryId) ||
		cat.forms.some(form => searcher.search(form));
}

export {
	TextSearcher,
	searchFields,
	parseIdQuery,
	matchesIdOrSearch,
	matchesCat,
};
