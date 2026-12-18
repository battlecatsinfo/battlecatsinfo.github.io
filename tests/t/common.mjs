/**
 * A jQuery-style extension of `describe`/`context`/`it` for chainable and
 * conditional skip or xfail.
 *
 * Can generally be imported/aliased as:
 *   - $it = $(it) = MochaQuery(it)
 *   - $context = $(context) = MochaQuery(context)
 *   - $describe = $(describe) = MochaQuery(describe)
 *
 * Usage:
 *   .skip([reason])           // skip (if not yet skipped)
 *   .skipIf(cond [, reason])  // skip if cond (and not yet skipped)
 *   .xfail([reason])          // expect fail (if not yet skipped/xfailed)
 *   .xfailIf(cond, [reason])  // expect fail if cond (and not yet skipped/xfailed)
 *
 *   $(it)
 *     .skipIf(cond1, skipReason1)
 *     .skipIf(cond2, skipReason2)
 *     .xfail(xfailReason)
 *     (title, callback)
 *
 *   $(describe)
 *     .skipIf(cond1, skipReason1)
 *     .skipIf(cond2, skipReason2)
 *     (title, callback)
 */
function MochaQuery(func, data = {}) {
	return data.proxy = new Proxy(func, Object.entries(MochaQuery.handler).reduce((obj, [key, value]) => {
		obj[key] = value.bind(this, data);
		return obj;
	}, {}));
}

MochaQuery.handler = {
	get(data, func, prop) {
		if (prop in MochaQuery.methods) {
			return MochaQuery(func, Object.assign({}, data, {method: prop}));
		}
		return Reflect.get(func, prop);
	},
	apply(data, func, thisArg, args) {
		const methods = MochaQuery.methods, method = methods[data.method];
		if (method) {
			const d = Object.assign({}, data, {method: null});
			method.call(methods, d, ...args);
			return MochaQuery(func, d);
		}

		const [title, callback] = args;
		switch (data.mode) {
			case 'skip': {
				const reason = data.reason ? ` (${data.reason})` : '';
				const titleNew = `${title} - skipped${reason}`;
				return func.skip.call(thisArg, titleNew, callback);
			}
			case 'xfail': {
				const reason = data.reason ? ` (${data.reason})` : '';
				const titleNew = `${title} - expected failure${reason}`;
				const callbackNew = async function (...args) {
					try {
						await callback.apply(this, args);
					} catch (ex) {
						return;
					}
					throw new Error('unexpected success');
				};
				callbackNew.toString = () => callback.toString();
				return func.call(thisArg, titleNew, callbackNew);
			}
		}

		return Reflect.apply(func, thisArg, args);
	},
};

MochaQuery.methods = {
	skip(data, reason) {
		if (data.mode === 'skip') { return; }
		data.mode = 'skip';
		data.reason = reason;
	},
	skipIf(data, condition, reason) {
		if (data.mode === 'skip') { return; }
		if (condition instanceof MochaQuery.Query) {
			[condition, reason] = [condition.condition, reason || condition.reason];
		}
		if (!condition) { return; }
		data.mode = 'skip';
		data.reason = reason;
	},
	xfail(data, reason) {
		if (data.mode) { return; }
		data.mode = 'xfail';
		data.reason = reason;
	},
	xfailIf(data, condition, reason) {
		if (data.mode) { return; }
		if (condition instanceof MochaQuery.Query) {
			[condition, reason] = [condition.condition, reason || condition.reason];
		}
		if (!condition) { return; }
		data.mode = 'xfail';
		data.reason = reason;
	},
};

MochaQuery.Query = class Query {
	constructor(condition, reason) {
		this.condition = condition;
		this.reason = reason;
	}
};

async function _db(dbName, dbVersion) {
	return await new Promise((resolve, reject) => {
		const req = indexedDB.open(dbName, dbVersion);
		req.onsuccess = (event) => resolve(event.target.result);
		req.onerror = (event) => reject(event.target.error);
	});
}

async function dbGet(dbName, dbVersion, storeName, key) {
	const db = await _db(dbName, dbVersion);
	try {
		return await new Promise((resolve, reject) => {
			const req = db.transaction(storeName).objectStore(storeName).get(key);
			req.onsuccess = (event) => resolve(event.target.result);
			req.onerror = (event) => reject(event.target.error);
		});
	} finally {
		db.close();
	}
}

async function dbGetAll(dbName, dbVersion, storeName, query, count) {
	const db = await _db(dbName, dbVersion);
	try {
		return await new Promise((resolve, reject) => {
			const req = db.transaction(storeName).objectStore(storeName).getAll(query, count);
			req.onsuccess = (event) => resolve(event.target.result);
			req.onerror = (event) => reject(event.target.error);
		});
	} finally {
		db.close();
	}
}

async function dbCount(dbName, dbVersion, storeName, query) {
	const db = await _db(dbName, dbVersion);
	try {
		return await new Promise((resolve, reject) => {
			const req = db.transaction(storeName).objectStore(storeName).count(query);
			req.onsuccess = (event) => resolve(event.target.result);
			req.onerror = (event) => reject(event.target.error);
		});
	} finally {
		db.close();
	}
}

async function dbClear(dbName, dbVersion, storeName) {
	const db = await _db(dbName, dbVersion);
	try {
		return await new Promise((resolve, reject) => {
			const req = db.transaction(storeName, 'readwrite').objectStore(storeName).clear();
			req.onsuccess = (event) => resolve(event.target.result);
			req.onerror = (event) => reject(event.target.error);
		});
	} finally {
		db.close();
	}
}

async function dbDelete(dbName) {
	return await new Promise((resolve, reject) => {
		const req = indexedDB.deleteDatabase(dbName);
		req.onsuccess = (event) => resolve(event.target.result);
		req.onerror = (event) => reject(event.target.error);
	});
}

export {
	MochaQuery,
	dbGet,
	dbGetAll,
	dbCount,
	dbClear,
	dbDelete,
};
