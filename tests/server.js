import {startDevServer} from './server.mjs';

let verbose = false;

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

const chalk = verbose ? (await import('chalk')).default : undefined;
const devServer = await startDevServer(chalk);
console.log('Server ready at http://localhost:8080/');
process.once('SIGINT', () => {
	console.log('\nGoodbye!');
	devServer.close(() => {
		process.exit(0);
	});
	// Stop waiting for browser keep-alive connections to close on their own.
	devServer.server.closeAllConnections();
});
