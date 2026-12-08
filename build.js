import {parseArgs} from 'node:util';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {SCRIPTS_DIR, OUTPUT_DIR} from './js/base.js';

function createBuildVersion() {
	const runId = process.env.GITHUB_RUN_ID;
	const runAttempt = process.env.GITHUB_RUN_ATTEMPT;
	let commit = process.env.GITHUB_SHA;

	if (!commit) {
		try {
			commit = execFileSync('git', ['rev-parse', 'HEAD'], {
				encoding: 'utf8',
				stdio: ['ignore', 'pipe', 'ignore'],
			}).trim();
		} catch {
			commit = 'local';
		}
	}

	const shortCommit = commit.slice(0, 12);
	if (runId) {
		return `${runId}.${runAttempt || '1'}-${shortCommit}`;
	}

	return `${shortCommit}-b${Date.now().toString(36)}`;
}

process.env.BUILD_VERSION = createBuildVersion();

const modules = new Set([
	'assets',
	'unit',
	'combos',
	'stage',
	'reward',
	'collab',
	'gacha',
	'translator',
	'zh_conv',
]);

const args = parseArgs({
	options: {
		minify: {
			type: 'boolean',
			short: 'm',
		},
		force: {
			type: 'boolean',
			short: 'f',
		},
		help: {
			type: 'boolean',
			short: 'h',
		},
	},
	allowPositionals: true,
});

if (args.values.help) {
	const usage = `\
Usage: node build.js [parts ...] [options ...]

Supported parts (default: all):
${[...modules].map(x => `    ${x}`).join('\n')}

Options:
    --help | -h      Display usage help.
    --force | -f     Skip update check and rebuild all requested parts.
    --minify | -m    Minify HTML/CSS/JS files.
`;
	process.stdout.write(usage);
	process.exit(0);
}

const parts = ((_parts) => {
	const mods = [...modules];

	if (!_parts.length) {
		return mods;
	}

	for (const part of _parts) {
		if (!modules.has(part)) {
			console.error(`Unsupported part: ${part}`);
			process.exit(1);
		}
	}

	return mods.filter(m => _parts.includes(m));
})(args.positionals);

(async () => {
	if (args.values.force) {
		console.log(`Force deleting ${OUTPUT_DIR}...`);
		fs.rmSync(OUTPUT_DIR, {force: true, recursive: true});
	}

	try {
		fs.mkdirSync(OUTPUT_DIR);
	} catch (e) {
		if (e.code !== 'EEXIST')
			throw e;
	}

	for (const part of parts) {
		console.log(`Running ${part}.js`);
		const {default: mod} = await import(pathToFileURL(resolve(SCRIPTS_DIR, `${part}.js`)));
		await (new mod).run({
			minify: args.values.minify,
		});
	}
})();
