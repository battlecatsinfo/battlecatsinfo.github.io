## Unit test suite

### Automated tests

```sh
$ npm run build -- -f  # perform a clean build
$ npm run test         # run tests within a headless browser
```

Check `npm run test -- -h` for more options.

### Manual tests (alternative)

```sh
$ npm run build -- -f  # perform a clean build
$ npm run start        # start the local server
```

Visit `http://localhost:8080/tests/test.html` to check the testing results.

> Deleting the indexedDB manually (through the browser console) before running the test may be required, to prevent an error caused by version conflict.
