/**
 * Minify JavaScript source with esbuild.
 *
 * @param {string} code Source code.
 * @param {string} [filename] Used in error messages.
 * @returns {Promise<string>} Minified code.
 */
async function minifyJS(code, filename) {
	const esbuild = await import('esbuild');
	const result = await esbuild.transform(code, {
		loader: 'js',
		minify: true,
		target: ['chrome98', 'firefox94'],
		charset: 'utf8',
		drop: ['debugger'],
		sourcefile: filename,
	});
	return result.code;
}

function normalizePath(s) {
	return s.replace(/[\s:/&'!]/g, '_').replace(/\+/g, '');
}

export {
	normalizePath,
	minifyJS,
};
