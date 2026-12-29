// Run npm ci --ignore-scripts and npm test after a dependency update.
// The offline app must ship the same versions tracked in the lockfile.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {dateConfigMap} = require('../node_modules/nepali-date-converter/dist/lib/date-config.js');
const months = 'Baisakh Jestha Asar Shrawan Bhadra Aswin Kartik Mangsir Poush Magh Falgun Chaitra'.split(' ');
const expected = Array.from({length:91}, (_,i) => months.map(key=>dateConfigMap[2000+i][key]));
const table = fs.readFileSync('calendar/months.js','utf8').split('const bsYears = ')[1].trim();
assert.deepEqual(JSON.parse(table.replace(/;$/, '')), expected);
assert.ok(fs.readFileSync('calendar/astronomy.js').equals(
  fs.readFileSync('node_modules/astronomy-engine/astronomy.browser.min.js')
), 'Update the offline Astronomy Engine copy to match package-lock.json');
console.log('Verified the bundled astronomy engine and all 1,092 BS month lengths.');
