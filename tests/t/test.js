import {config as chaiConfig} from './lib/chai.js';

globalThis.__TEST_SUITE__ = null;
globalThis.__TEST_ERROR__ = null;
globalThis.__TEST_QUEUE__ = [];

window.addEventListener('error', (event) => {
	if (!globalThis.__TEST_ERROR__) {
		globalThis.__TEST_ERROR__ = {
			message: event.error?.message || event.message || 'Unknown error',
			stack: event.error?.stack || '',
		};
	}
});
window.addEventListener('unhandledrejection', (event) => {
	if (!globalThis.__TEST_ERROR__) {
		globalThis.__TEST_ERROR__ = {
			message: event.reason?.message || String(event.reason),
			stack: event.reason?.stack || '',
		};
	}
});

// initialize mocha and expose global methods such as describe(), it()
mocha.setup({
	ui: 'bdd',
	checkLeaks: true,
	timeout: 0,
	slow: 5000,
	noHighlighting: true,
});

Object.assign(chaiConfig, {
	truncateThreshold: 1024,
});

// import sub modules
await Promise.all([
	import('./test_common.mjs'),
	import('./test_unit.mjs'),
	import('./test_combo.mjs'),
	import('./test_stage.mjs'),
	import('./test_reward.mjs'),
	import('./test_search.mjs'),
	import('./test_zh_conv.mjs'),
]);

// run tests and expose global information
{
	function buildSuiteTree(suite) {
		const extractHooks = (hooksArray, type) => {
			return hooksArray.map((hook) => ({
				id: hook.id,
				type,
				title: hook.title.replace(/^.*? hook(?:: |$)/, ''),
				timeout: hook.timeout(),
				slow: hook.slow(),
			}));
		};

		return {
			title: suite.title,
			hooks: [
				...extractHooks(suite._beforeAll, 'before'),
				...extractHooks(suite._beforeEach, 'beforeEach'),
				...extractHooks(suite._afterEach, 'afterEach'),
				...extractHooks(suite._afterAll, 'after'),
			],
			tests: suite.tests.map((test) => {
				return {
					id: test.id,
					title: test.title,
					timeout: test.timeout(),
					slow: test.slow(),
				};
			}),
			suites: suite.suites.map(buildSuiteTree),
		};
	}

	globalThis.__TEST_SUITE__ = buildSuiteTree(mocha.suite);

	const runner = mocha.run();
	const {EVENT_TEST_END, EVENT_TEST_FAIL, EVENT_HOOK_END, EVENT_RUN_END} = runner.constructor.constants;
	runner.on(EVENT_TEST_END, (test) => {
		globalThis.__TEST_QUEUE__.push({
			id: test.id,
			state: test.state,
			...(test.state === 'failed' && {error: {
				message: test.err.message,
				stack: test.err.stack,
			}}),
		});
	});
	runner.on(EVENT_TEST_FAIL, (test) => {
		if (test.type === "hook") {
			globalThis.__TEST_QUEUE__.push({
				id: test.id,
				state: test.state,
				...(test.state === 'failed' && {error: {
					message: test.err.message,
					stack: test.err.stack,
				}}),
			});
		}
	});
	runner.on(EVENT_HOOK_END, (hook) => {
		globalThis.__TEST_QUEUE__.push({
			id: hook.id,
			state: hook.state,
		});
	});
	runner.on(EVENT_RUN_END, () => {
		globalThis.__TEST_QUEUE__.push({
			done: true,
		});
	});
}
