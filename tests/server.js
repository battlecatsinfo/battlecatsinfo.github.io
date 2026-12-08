import fs from 'node:fs';
import http from 'node:http';
import mime from 'mime-types';

let verbose = false;

function main(chalk) {
	const server = http.createServer(function (req, res) {
		let pathname = `.${(new URL(req.url, 'http://localhost')).pathname}`;
		if (pathname == './')
			pathname = './index.html';
		if (pathname.startsWith('./img/'))
			pathname = '../' + pathname.slice(2);
		if (pathname.startsWith('./tests/'))
			pathname = '../tests/t/' + pathname.slice(8);
		fs.stat(pathname, (err, stat) => {
			if (err || !stat.isFile()) {
				res.statusCode = 404;
				res.setHeader('content-type', 'text/html');
				res.end(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>404 Not Found</title></head><body><center><h1>404 Not Found</h1><hr><h2>The requested URL <code>${req.url}</code> was not found on this server.</h2></center></body></html>`);
				verbose && console.log(`${chalk.magenta(req.method)} ${chalk.underline.cyan(req.url)} ${chalk.red('404 Not Found')}`);
				return;
			}
			const m = mime.lookup(pathname);
			if (m)
				res.setHeader('content-type', m);
			verbose && console.log(`${chalk.magenta(req.method)} ${chalk.underline.cyan(req.url)} ${chalk.green('200 OK')}`);
			fs.createReadStream(pathname).pipe(res);
		});
	});
	server.listen(8080, () => console.log('Server ready at http://localhost:8080/'));
	process.once('SIGINT', () => {
		console.log('\nGoodbye!');
		server.close(() => {
			process.exit(0);
		});
		// Stop waiting for browser keep-alive connections to close on their own.
		server.closeAllConnections();
	});
}

process.argv.slice(2).forEach(arg => {
	if (arg == '-h' || arg == '-?' || arg == '--help') {
		const usage = `\
Usage: npm run start [-- [options ...]]

Options:
    -v | --verbose    Log requests.
`;
		process.stderr.write(usage);
		process.exit(0);
	} else if (arg == '-v' || arg == '--verbose')
		verbose = true;
	else
		console.error(`Unknown option: ${arg} (Use "-h", "--help" for help)`);
});

process.chdir('_out');

if (verbose)
	import('chalk').then(x => main(x.default));
else
	main();
