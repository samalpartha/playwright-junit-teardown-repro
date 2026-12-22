# Playwright JUnit global teardown error reproduction

Minimal browser-free reproduction. Tested with Playwright 1.57.0 and Node 24.24.0 on Linux. Run:

```sh
npm install
npm test
echo $?
```

Observe exit code 1 and a top-level error in results.json, but junit.xml reports tests="1" failures="0" errors="0". The test itself passes. The global teardown exception is absent from JUnit.

Controls: make teardown.cjs export an empty function and rerun (exit 0, no errors). With successful teardown, change the test to expect(1).toBe(2) and rerun (exit 1, JUnit failures=1).

Expected: the JUnit artifact represents an out-of-test run error without falsely attributing failure to the passing test. Consumers should also check the runner exit code.

This reproduction was prepared with AI assistance. The full runner was tested only on the pinned version. A separate isolated current-source reporter check was performed, not a full current-main runner test.
