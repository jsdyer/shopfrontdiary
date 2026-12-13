import test from 'node:test';
import assert from 'node:assert/strict';
import {translate, atNumber, yearsAt, publisher} from '../web/licences.mjs';
test('an alias covers numbers beyond the original selection but never guesses a corner or range', () => {
  assert.deepEqual(translate('55 Market', {Market:'MARKET ST'}), {house:'55',street:'MARKET ST'});
  assert.deepEqual(translate('413 Hastings W'),{house:'413',street:'W HASTINGS ST'});
  for (const invalid of ['12–16 Granville','4 Arcade','Park Drive at 4th Ave E','42 toString']) assert.equal(translate(invalid),null);
});
test('keep distinct units, filter by status and retain missing and new years', () => {
  const rows = [[2028,'7','2','Y','','20','Issued',0],[2027,'7','1','X','','30','Cancelled',0],[2027,'7B'],[2027,'70']];
  const exact = atNumber(rows,' 7 ');
  assert.deepEqual(exact,[rows[1],rows[0]]);
  assert.deepEqual(yearsAt(exact,['2026','2027','2028'],true),[[2026,[]],[2027,[]],[2028,[rows[0]]]]);
  assert.match(publisher(exact[0],[['business-licences',2024,9999]]),/q=%2230%22/);
  assert.throws(()=>publisher(exact[0],[['bad',2024,9999]]));
  assert.throws(()=>yearsAt(exact,[2026],false));
});
