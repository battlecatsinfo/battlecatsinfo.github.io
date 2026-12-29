import {SiteGenerator} from './base.js';

export default class extends SiteGenerator {
	run() {
		const targets = ["stage", "cat", "enemy", "term", "combo", "item", "medal"];
		for (const item of targets) {
			this.writeJson(`t${item}.json`, this.parseTsv(this.load(`t${item}.tsv`)).map((e, idx) => ({
				i: idx,
				twName: e.tw || '',
				jpName: e.jp || '',
				enName: e.en || '',
				krName: e.kr || '',
			})));
		}
	}
}
