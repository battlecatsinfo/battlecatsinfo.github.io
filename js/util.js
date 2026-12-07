function normalizePath(s) {
	return s.replace(/[\s:/&'!]/g, '_').replace(/\+/g, '');
}

const translationIndexes = new WeakMap();

function findTranslations(entries, twName, jpName) {
	let index = translationIndexes.get(entries);
	if (!index) {
		index = {
			byPair: new Map(),
			byJp: new Map(),
			byTw: new Map(),
		};
		const add = (map, key, value) => {
			if (!key) { return; }
			const values = map.get(key) || [];
			values.push(value);
			map.set(key, values);
		};
		for (const entry of entries) {
			const languages = ['jp', 'tw', 'en', 'kr'].map(lang => (entry[lang] || '').split('|'));
			for (let i = 0; i < Math.max(...languages.map(names => names.length)); ++i) {
				const [jp, tw, en, kr] = languages.map(names => names[i] || '');
				const names = {enName: en, krName: kr};
				if (jp && tw) {
					add(index.byPair, JSON.stringify([jp, tw]), names);
				}
				add(index.byJp, jp, names);
				add(index.byTw, tw, names);
			}
		}
		translationIndexes.set(entries, index);
	}

	const matches = (twName && jpName && index.byPair.get(JSON.stringify([jpName, twName]))) ||
		(jpName && index.byJp.get(jpName)) ||
		(twName && index.byTw.get(twName)) || [];

	const uniqueNames = lang => [...new Set(matches.map(match => match[lang]).filter(Boolean))];
	const compact = names => names.length > 1 ? names : names[0];
	return {
		enName: compact(uniqueNames('enName')),
		krName: compact(uniqueNames('krName')),
	};
}

module.exports = {
	normalizePath,
	findTranslations,
};
