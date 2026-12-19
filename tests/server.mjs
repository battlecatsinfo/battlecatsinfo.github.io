import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import mime from 'mime-types';
import {fileURLToPath} from "url";

const rootDir = path.resolve(fileURLToPath(import.meta.url), '..', '..', '_out');

function startDevServer(chalk) {
	const server = http.createServer(function (req, res) {
		let pathname = `.${(new URL(req.url, 'http://localhost')).pathname}`;
		if (pathname == './')
			pathname = './index.html';
		if (pathname.startsWith('./img/'))
			pathname = '../' + pathname.slice(2);
		if (pathname.startsWith('./tests/'))
			pathname = '../tests/t/' + pathname.slice(8);
		pathname = path.resolve(rootDir, pathname);
		fs.stat(pathname, (err, stat) => {
			if (err || !stat.isFile()) {
				res.statusCode = 404;
				res.setHeader('content-type', 'text/html');
				res.end(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>404 Not Found</title></head><body><center><h1>404 Not Found</h1><hr><h2>The requested URL <code>${req.url}</code> was not found on this server.</h2></center></body></html>`);
				chalk && console.log(`${chalk.magenta(req.method)} ${chalk.underline.cyan(req.url)} ${chalk.red('404 Not Found')}`);
				return;
			}
			const m = mime.lookup(pathname);
			if (m)
				res.setHeader('content-type', m);
			chalk && console.log(`${chalk.magenta(req.method)} ${chalk.underline.cyan(req.url)} ${chalk.green('200 OK')}`);
			fs.createReadStream(pathname).pipe(res);
		});
	});
	return new Promise((resolve, reject) => {
		const onError = (err) => reject(err);
		server.once("error", onError);
		server.listen(8080, '127.0.0.1', () => {
			server.removeListener("error", onError);
			resolve({
				server,
				close: () => new Promise((done) => server.close(done)),
			});
		});
	});
}

export {
	rootDir,
	startDevServer,
};
