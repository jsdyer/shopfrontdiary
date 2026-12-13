import {setupLicences} from './shop-years.mjs';
import {$, link, node, options, table, load} from './ui.mjs?v=shop';
import {listings, addressHistory, addressKey, compareEditions, matchesEvidence} from './model.mjs?v=more-cities';
load(data => {
  function source(r) { return link(r.page+' ↗', r.source); }
  const cities = [...new Set(data.rows.map(row => row.city))];
  cities.sort((a,b) => a.localeCompare(b, 'en'));
  options('city', ['All cities', ...cities]);
  const preset = document.body.dataset;
  const query = new URLSearchParams(location.search);
  const linked = data.rows.find(row => row.city === query.get('city') && row.address === query.get('address'));
  options('compare-city', cities, linked?.city || preset.city || 'Halifax');
  options('evidence', ['All addresses', 'Both editions', 'One edition only', 'Printed vacancy']);

  function printedEntries(rows) {
    if (!rows.length) return node('span', 'No entry in this extract', 'missing');
    const entries = node('div', undefined, 'entries');
    for (const row of rows) {
      const entry = node('div');
      entry.append(node('strong', row.name), node('span', row.trade), source(row));
      entries.append(entry);
    }
    return entries;
  }

  let matching = [];
  function showDoor() {
    const picker = $('door');
    const index = picker.selectedIndex - 1;
    const shown = index < 0 ? matching : [matching[index]];
    $('prev').disabled = index < 0;
    $('next').disabled = index >= matching.length - 1;
    $('prev').textContent = index === 0 ? '← All' : '← Previous';
    const city = $('compare-city').value;
    $('pair-summary').textContent = index < 0
      ? city + ' · ' + matching.length + (matching.length === 1 ? ' matching address' : ' matching addresses')
      : city + ' · ' + shown[0].address + ' · ' + (index + 1) + ' of ' + matching.length;
    if (!shown.length) {
      $('pairs').replaceChildren(node('p', 'No addresses match this evidence filter in the selected pair.'));
      return;
    }
    table('pairs', ['Address history', $('earlier').value, $('later').value],
      shown.map(pair => {
        const params = new URLSearchParams({city, address:pair.address});
        const address = link(pair.address, './?' + params + '#history');
        return [address, printedEntries(pair.earlier), printedEntries(pair.later)];
      }));
  }
  $('door').onchange = showDoor;
  for (const [id, step] of [['prev',-1], ['next',1]]) {
    $(id).onclick = () => {
      $('door').selectedIndex += step;
      showDoor();
      if ($(id).disabled) $('door').focus({preventScroll:true});
    };
  }
  function comparison(preferred) {
    const city = $('compare-city').value;
    const earlier = $('earlier').value;
    const later = $('later').value;
    const pairs = compareEditions(data.rows, city, earlier, later);
    matching = pairs.filter(pair => matchesEvidence(pair, $('evidence').value));
    const both = pairs.filter(pair => matchesEvidence(pair, 'Both editions')).length;
    const old = preferred ?? $('door').value;
    options('door', ['All matching addresses', ...matching.map(pair => pair.address)], old);
    $('door').closest('.walk').hidden = !matching.length;
    $('overlap').textContent = both + ' of ' + pairs.length +
      ' exact addresses have entries in both sampled editions.';
    showDoor();
  }

  function comparisonYears() {
    return [...new Set(data.rows.filter(row => row.city === $('compare-city').value).map(row => row.edition))].sort();
  }
  function laterYears(preferred, address) {
    options('later', comparisonYears().filter(year => year > $('earlier').value), preferred);
    comparison(address);
  }
  function compareCity(address) {
    const years = comparisonYears();
    const vancouver = $('compare-city').value === 'Vancouver';
    let first = vancouver ? '1901' : years[0];
    let last = vancouver ? '1903' : years.at(-1);
    if (address) {
      const recorded = years.filter(year => data.rows.some(row =>
        row.city === $('compare-city').value && row.address === address && row.edition === year));
      if (recorded.length >= 2 && !(recorded.includes(first) && recorded.includes(last))) {
        first = recorded[0];
        last = recorded.at(-1);
      } else if (recorded.length === 1 && ![first,last].includes(recorded[0])) {
        const index = years.indexOf(recorded[0]);
        first = years[Math.min(index, years.length - 2)];
        last = years[Math.min(index + 1, years.length - 1)];
      }
    }
    options('earlier', years.slice(0, -1), first);
    laterYears(last, address || '');
  }
  $('compare-city').onchange = () => compareCity();
  $('earlier').onchange = () => laterYears($('later').value);
  $('later').onchange = () => comparison();
  $('evidence').onchange = () => comparison();
  compareCity(linked?.address || preset.address);

  function history() {
    const key = $('address').value;
    $('to-licences').hidden = !key.startsWith('Vancouver · ');
    $('hat-story').open = ['Halifax · 80 Upper Water','Halifax · 90 Upper Water'].includes(key);
    const editions = addressHistory(data.rows, key);
    if (!editions.length) {
      $('timeline').replaceChildren();
      $('addressnote').textContent = 'Select a matching address to see its history.';
      return;
    }
    const found = editions.filter(e => e.entries.length).length;
    $('addressnote').textContent = key+' appears in '+found+' of '+editions.length+' selected editions for this city.';
    const timeline = [];
    for (const group of editions) {
      const isLinked = linked && key === addressKey(linked) && group.edition === query.get('edition');
      const edition = () => isLinked ? node('strong', group.edition+' · linked edition') : group.edition;
      if (!group.entries.length) timeline.push([edition(),'No listing transcribed for this address in this edition','—','—']);
      for (const row of group.entries) timeline.push([edition(),row.name,row.trade,source(row)]);
    }
    table('timeline',['Edition','Recorded name','Trade or status','Original'],timeline);
  }
  function render() {
    const found = listings(data.rows,$('city').value,$('edition').value,$('search').value);
    const keys = [...new Set(found.map(addressKey))].sort((a,b) => a.localeCompare(b, 'en', {numeric:true}));
    const old = $('address').value || 'Halifax · 44–46 Upper Water';
    options('address', keys, old);
    $('summary').textContent = found.length+' of '+data.rows.length+' transcribed listings · '+keys.length+' matching '+(keys.length === 1 ? 'address' : 'addresses');
    if (!found.length) {
      $('matches').replaceChildren(node('p','No matches. Try a surname, street name or trade across all editions.','callout'));
    } else {
      table('matches',['Edition','Historic address','Recorded name','Trade or status','Original'],found.map(row => {
        const jump = link(addressKey(row), '#history');
        jump.addEventListener('click', () => { $('address').value = addressKey(row); history(); });
        return [row.edition, jump, row.name, row.trade, source(row)];
      }));
    }
    history();
  }
  function editions() {
    const city = $('city').value;
    const values = [...new Set(data.rows.filter(r => city === 'All cities' || r.city === city).map(r => r.edition))].sort();
    options('edition', ['All editions',...values]);
    render();
  }
  $('city').onchange = editions; $('edition').onchange = render; $('search').oninput = render; $('address').onchange = history;
  document.querySelector('a[href="#hat-story"]')?.addEventListener('click', () => {
    $('hat-story').open = true;
  });
  const initial = linked || preset;
  if (initial.city && initial.address) {
    $('city').value = initial.city;
    $('search').value = initial.address;
  }
  editions();
  setupLicences(data, initial);
  if (linked) {
    $('address').value = addressKey(linked);
    history();
    if (location.hash === '#history') $('history').scrollIntoView();
  }
});
