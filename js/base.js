import Handlebars from 'handlebars';
import fs from 'node:fs';
import {resolve, extname} from 'node:path';

const SCRIPTS_DIR = import.meta.dirname;
const DATA_DIR = resolve(SCRIPTS_DIR, '..', 'data');
const TEMPLATE_DIR = resolve(SCRIPTS_DIR, '..', 'template');
const OUTPUT_DIR = resolve(SCRIPTS_DIR, '..', '_out');

// register partials for template/layouts/*.hbs
const layoutDir = resolve(TEMPLATE_DIR, 'layouts');
for (const file of fs.readdirSync(layoutDir)) {
	const ext = extname(file);
	if (ext.toLowerCase() !== '.hbs') {
		continue;
	}
	Handlebars.registerPartial(
		file.slice(0, -ext.length),
		fs.readFileSync(resolve(layoutDir, file), 'utf-8'),
	);
}

/**
 * Register helpers for common operations.
 *
 * @example
 * {{and mycond1 mycond2 mycond3}}
 * {{or mycond1 mycond2 mycond3}}
 * {{not mycond}}
 * {{typeof myvar}}
 * {{match myvar "go+le" "i"}}
 * {{sum mynum1 mynum2 mynum3}}
 */
{
	const namedOperators = {
		'and': function (...args) { return args.reduce((rv, x) => rv && x); },
		'or': function (...args) { return args.reduce((rv, x) => rv || x); },
		'not': function (x) { return !x; },
		'typeof': function (x) { return typeof x; },
		'match': function (str, regex, flags) {
			if (!(regex instanceof RegExp)) {
				regex = new RegExp(regex, flags);
			}
			return str.match(regex);
		},
		'sum': function (...args) { return args.reduce((rv, x) => rv + x); },
	};

	for (const op in namedOperators) {
		const fn = namedOperators[op];
		Handlebars.registerHelper(op, function (...args) {
			const options = args.pop();
			return fn.apply(this, args);
		});
	}
}

/**
 * Register "op" helper.
 *
 * @example
 * {{op myvar "==" "somestr"}}
 * {{op "foo" "in" "foobar"}}
 * {{op "!" myvar}}
 */
{
	const unaryOperators = {
		'!': function (x) { return !x; },
		'~': function (x) { return ~x; },
		'typeof': function (x) { return typeof x; },
	};
	const binaryOperators = {
		'&&': function (v1, v2) { return v1 && v2; },
		'||': function (v1, v2) { return v1 || v2; },

		'==': function (v1, v2) { return v1 == v2; },
		'===': function (v1, v2) { return v1 === v2; },
		'!=': function (v1, v2) { return v1 != v2; },
		'!==': function (v1, v2) { return v1 !== v2; },
		'<': function (v1, v2) { return v1 < v2; },
		'<=': function (v1, v2) { return v1 <= v2; },
		'>': function (v1, v2) { return v1 > v2; },
		'>=': function (v1, v2) { return v1 >= v2; },

		'+': function (v1, v2) { return v1 + v2; },
		'-': function (v1, v2) { return v1 - v2; },
		'*': function (v1, v2) { return v1 * v2; },
		'/': function (v1, v2) { return v1 / v2; },
		'%': function (v1, v2) { return v1 % v2; },
		'**': function (v1, v2) { return v1 ** v2; },

		'&': function (v1, v2) { return v1 & v2; },
		'|': function (v1, v2) { return v1 | v2; },
		'^': function (v1, v2) { return v1 ^ v2; },
		'<<': function (v1, v2) { return v1 << v2; },
		'>>': function (v1, v2) { return v1 >> v2; },
		'>>>': function (v1, v2) { return v1 >>> v2; },

		'instanceof': function (v1, v2) { return v1 instanceof v2; },

		// Object, Array, String, Set, Map
		'in': function (v1, v2) {
			if (Array.isArray(v2) || typeof v2 === 'string') {
				return v2.includes(v1);
			}
			if (v2 instanceof Set || v2 instanceof Map) {
				return v2.has(v1);
			}
			return v2.hasOwnProperty(v1);
		},
	};

	Handlebars.registerHelper('op', function (...args) {
		const options = args.pop();

		// e.g. {{op "!" myvar}}
		if (args.length === 2) {
			const [op, v1] = args;
			const fn = unaryOperators[op];
			if (!fn) {
				throw new Error(`Unknown unary operator ${JSON.stringify(op)}`);
			}
			return fn.call(this, v1);
		}

		// e.g. {{op myvar "==" "somestr"}}
		const [v1, op, v2] = args;
		const fn = binaryOperators[op];
		if (!fn) {
			throw new Error(`Unknown operator ${JSON.stringify(op)}`);
		}
		return fn.call(this, v1, v2);
	});
}

Handlebars.registerHelper('lookupRankReward', function (table, rank) {
	// handle special ids

	if (rank.reward_count) {
		if (rank.reward_id === '22')
			return '貓罐頭';
		if (rank.reward_id === '21')
			return '稀有券';
		if (rank.reward_id === '20')
			return '貓咪券';

		return Handlebars.Utils.escapeExpression(table.find(x => x.id === rank.reward_id).reward);
	}
	let combos;

	switch (rank.rank) {
		case '2150':
			combos = ['酒瘋青年', '恐龍時代', '百鬼夜行'];
			break;
		case '1450':
			combos = ['喵卜力工作室', '兜襠布祭典', '南瓜褲'];
			break;
		case '2700':
			combos = ['幽魂來也', '懶鬼一族', '四人約會'];
			break;
	}

	return combos ? combos.map(x => `<a target="_blank" href="/combos.html#${x}">${x}</a>`).join('、') : '';
});

Handlebars.registerHelper('split', function (...args) {
	const options = args.pop();
	const [str, separator, limit] = args;
	return str.split(separator, limit);
});

Handlebars.registerHelper('var', function (name, ...args) {
	const options = args.pop();
	// {{#var "myvar"}}<b>value</b>{{/var}}
	if (options.fn) {
		this[name] = options.fn(this);
	}
	// {{var "myvar" a=1 b=2 c=3}}
	else if (args.length === 0) {
		this[name] = options.hash;
	}
	// {{var "myvar" "value"}}
	else if (args.length === 1) {
		this[name] = args[0];
	}
	// {{var "myvar" "value1" "value2"}}
	else {
		this[name] = args;
	}
});

/**
 * A ranged integer generator that works like `range()` in Python.
 *
 * @example
 * {{range 5}} => 0 1 2 3 4
 * {{range 0 10 2}} => 0 2 4 6 8
 * {{range 0 -5 -1}} => 0 -1 -2 -3 -4
 */
Handlebars.registerHelper('range', function* (...args) {
	const options = args.pop();
	const [start, stop, step = 1] = (args.length === 1) ? [0, args[0]] : args;
	for (const v of [start, stop, step]) {
		if (!Number.isInteger(v)) {
			throw new Error(`range() arg ${JSON.stringify(v)} is not an integer`);
		}
	}
	if (step === 0) {
		throw new Error(`range() arg 3 must not be zero`);
	}
	for (let i = start; step > 0 ? i < stop : i > stop; i += step) {
		yield i;
	}
});

Handlebars.registerHelper('toJSON', function (obj, space) {
	return JSON.stringify(obj, null, space);
});

Handlebars.registerHelper('loadTSV', function (filename, options) {
	return SiteGenerator.parseTsv(SiteGenerator.load(filename));
});

Handlebars.registerHelper('loadJSON', function (filename, options) {
	return JSON.parse(SiteGenerator.load(filename));
});

Handlebars.registerHelper('loadHTML', function (filename, options) {
	return fs.readFileSync(
		resolve(TEMPLATE_DIR, 'html', filename),
		'utf8',
	);
});

Handlebars.registerHelper('loadCSS', function (filename, options) {
	return fs.readFileSync(
		resolve(TEMPLATE_DIR, 'css', filename),
		'utf8',
	);
});

Handlebars.registerHelper('buildVersion', function () {
	return process.env.BUILD_VERSION || 'development';
});

class SiteGenerator {
	/**
	 * A compiled template function generated with Handlebars.compile().
	 * @typedef {Function} Template
	 */

	/**
	 * @param {string|Template} tpl
	 * @param {Object} [env]
	 */
	static template(tpl, env = {}) {
		if (typeof tpl === 'string') {
			tpl = Handlebars.compile(tpl);
		}
		return tpl(env);
	}

	template(...args) {
		return this.constructor.template.apply(this, args);
	}

	static writeTemplate(src, output, env) {
		fs.writeFileSync(
			resolve(OUTPUT_DIR, output),
			this.template(this.loadTemplate(src), env),
			'utf8',
		);
	}

	writeTemplate(...args) {
		return this.constructor.writeTemplate.apply(this, args);
	}

	static writeJson(output, obj, replace, space) {
		fs.writeFileSync(
			resolve(OUTPUT_DIR, output),
			JSON.stringify(obj, replace, space),
			'utf8',
		);
	}

	writeJson(...args) {
		return this.constructor.writeJson.apply(this, args);
	}

	static writeString(output, s) {
		return fs.writeFileSync(
			resolve(OUTPUT_DIR, output),
			s,
			'utf8',
		);
	}

	writeString(...args) {
		return this.constructor.writeString.apply(this, args);
	}

	static writeRaw(output, s) {
		return fs.writeFileSync(
			resolve(OUTPUT_DIR, output),
			s,
		);
	}

	writeRaw(...args) {
		return this.constructor.writeRaw.apply(this, args);
	}

	static load(src) {
		return fs.readFileSync(
			resolve(DATA_DIR, src),
			'utf8',
		);
	}

	load(...args) {
		return this.constructor.load.apply(this, args);
	}

	static loadTemplate(src) {
		const contents = fs.readFileSync(
			resolve(TEMPLATE_DIR, src),
			'utf8',
		);
		return Handlebars.compile(contents);
	}

	loadTemplate(...args) {
		return this.constructor.loadTemplate.apply(this, args);
	}

	static open(src) {
		return fs.createReadStream(
			resolve(DATA_DIR, src),
		);
	}

	open(...args) {
		return this.constructor.open.apply(this, args);
	}

	static parseTsv(s, hasHeader = true) {
		const rows = s.split('\n').filter(x => x).map(row => row.split('\t'));
		if (hasHeader) {
			const fields = rows.shift();
			for (const i in rows) {
				rows[i] = rows[i].reduce((rv, v, i) => {
					rv[fields[i]] = v;
					return rv;
				}, {});
			}
		}
		return rows;
	}

	parseTsv(...args) {
		return this.constructor.parseTsv.apply(this, args);
	}

	loadCatNames() {
		const map = new Map();
		for (const row of this.parseTsv(this.load('tcat.tsv'))) {
			map.set(parseInt(row.id, 10), {
				tw: row.tw ? row.tw.split('|') : [],
				jp: row.jp ? row.jp.split('|') : [],
				en: row.en ? row.en.split('|') : [],
				kr: row.kr ? row.kr.split('|') : [],
			});
		}
		return map;
	}

	loadEnemyNames() {
		const map = new Map();
		for (const row of this.parseTsv(this.load('tenemy.tsv'))) {
			map.set(parseInt(row.id, 10), {
				twName: row.tw || undefined,
				jpName: row.jp || undefined,
				enName: row.en || undefined,
				krName: row.kr || undefined,
			});
		}
		return map;
	}

	loadStageNames() {
		const mapNames = new Map();
		const stageNames = new Map();
		for (const row of this.parseTsv(this.load('tstage.tsv'))) {
			if (!row.id) { continue; }
			const target = row.id[0] === 'm' ? mapNames : stageNames;
			target.set(parseInt(row.id.slice(1), 36), {
				twName: row.tw || undefined,
				jpName: row.jp || undefined,
				enName: row.en || undefined,
				krName: row.kr || undefined,
			});
		}
		return {mapNames, stageNames};
	}
}

export {
	SCRIPTS_DIR,
	DATA_DIR,
	TEMPLATE_DIR,
	OUTPUT_DIR,
	SiteGenerator,
};
