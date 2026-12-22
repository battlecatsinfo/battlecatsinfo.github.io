import {POLL_INTERVAL, context as testContext} from "./browser-runner.mjs";

if (!testContext) {
	throw new Error("test context not initialized");
}

await buildAndRunTests(testContext);

async function buildAndRunTests({driver, baseUrl, grep, reporter}) {
	const testPromises = new Map();

	const testPath = `tests/test.html?grep=${encodeURIComponent(grep)}`;
	await driver.get(`${baseUrl}${testPath}`);
	try {
		await driver.wait(async () => {
			return await driver.executeScript(() => {
				return !!globalThis.__TEST_SUITE__ || !!globalThis.__TEST_ERROR__;
			});
		}, 30000);
	} catch (ex) {
		try {
			const diag = await driver.executeScript(() => ({
				url: globalThis.location.href,
				readyState: globalThis.document.readyState,
				error: globalThis.__TEST_ERROR__ || null,
			}));
			ex.message += ` (url=${diag.url}, readyState=${diag.readyState}, error=${JSON.stringify(diag.error)})`;
		} catch {
			// ignore diagnostic errors
		}
		throw ex;
	}
	const initError = await driver.executeScript(() => {
		return globalThis.__TEST_ERROR__;
	});
	if (initError) {
		const err = new Error(initError.message || 'test suite initialization failed');
		if (initError.stack) {
			err.stack = initError.stack;
		}
		throw err;
	}
	const suite = await driver.executeScript(() => {
		return globalThis.__TEST_SUITE__;
	});

	function renderSuiteTree(suiteNode) {
		suiteNode.hooks.forEach((hookNode) => {
			const {id, type, title, timeout, slow} = hookNode;
			const {promise, resolve, reject} = Promise.withResolvers();
			testPromises.set(id, {promise, resolve, reject});
			globalThis[type](title, async function () {
				this.timeout(timeout !== 0 ? timeout + 5000 : timeout);
				this.slow(slow !== 0 ? slow + 2500 : slow);
				const result = await promise;
				switch (result.state) {
					case "pending": {
						this.skip();
						break;
					}
					case "failed": {
						const err = new Error(result.error.message || 'unexpected hook failure');
						err.stack = result.error.stack;
						throw err;
					}
				}
			});
		});

		suiteNode.tests.forEach((test) => {
			const {id, title, timeout, slow} = test;
			const {promise, resolve, reject} = Promise.withResolvers();
			testPromises.set(id, {promise, resolve, reject});
			it(title, async function () {
				this.timeout(timeout !== 0 ? timeout + 5000 : timeout);
				this.slow(slow !== 0 ? slow + 2500 : slow);
				const result = await promise;
				switch (result.state) {
					case "pending": {
						this.skip();
						break;
					}
					case "failed": {
						const err = new Error(result.error.message || 'unexpected test failure');
						err.stack = result.error.stack;
						throw err;
					}
				}
			});
		});

		suiteNode.suites.forEach((childSuite) => {
			describe(childSuite.title, function () {
				renderSuiteTree(childSuite);
			});
		});
	}

	before(async function () {
		this.timeout(0);
		(async () => {
			try {
				while (true) {
					const newResults = await driver.executeScript(() => {
						return globalThis.__TEST_QUEUE__.splice(0, globalThis.__TEST_QUEUE__.length);
					});

					for (const result of newResults) {
						if (result.done) { return; }
						const {resolve} = testPromises.get(result.id);
						resolve(result);
					}

					await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
				}
			} finally {
				for (const [id, {resolve}] of testPromises) {
					resolve({id, state: "pending"});
				}
			}
		})();
	});

	renderSuiteTree(suite);
}
