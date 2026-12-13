// Keep editorial street translations explicit. No guessed streets, ranges or intersections.
export const streets = {
  'Abbott': 'ABBOTT ST',
  'Granville': 'GRANVILLE ST',
  'Hastings W': 'W HASTINGS ST'
};

export function translate(address, aliases = streets) {
  const parts = /^(\d+) (.+)$/.exec(address);
  if (!parts || !Object.hasOwn(aliases, parts[2])) return null;
  return {house: parts[1], street: aliases[parts[2]]};
}

export function atNumber(rows, number) {
  const house = number.trim().toUpperCase();
  if (!house) return [];
  return rows.filter(row => String(row[1]).trim().toUpperCase() === house)
    .sort((a,b) => a[0]-b[0] || String(a[5]).localeCompare(String(b[5])));
}

export function yearsAt(rows, years, issued) {
  const groups = new Map(years.map(year => [Number(year), []]));
  for (const row of rows) {
    if (!groups.has(row[0])) throw new Error('Licence year outside index');
    if (!issued || row[6] === 'Issued') groups.get(row[0]).push(row);
  }
  return [...groups.entries()].sort((a,b) => a[0]-b[0]);
}

export function publisher(row, files) {
  const file = files[row[7]];
  if (!file || !/^business-licences(?:-\d{4}-to-\d{4})?$/.test(file[0]) ||
      row[0] < file[1] || row[0] > file[2]) throw new Error('Unexpected licence source');
  const url = new URL('https://opendata.vancouver.ca/explore/dataset/' + file[0] + '/table/');
  url.searchParams.set('q', '"' + row[5] + '"');
  return url.href;
}
