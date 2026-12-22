module.exports = { testDir: '.', reporter: [['junit', {outputFile: 'junit.xml'}], ['json', {outputFile: 'results.json'}], ['line']], globalTeardown: './teardown.cjs', workers: 1 };
