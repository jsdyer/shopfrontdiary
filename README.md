# Shopfront Diary

[Open the diary](https://coolcode.ca/shopfrontdiary/)

Compare selected businesses at historic addresses in Halifax, Montréal, Toronto, Vancouver and Winnipeg. Open the printed evidence or compare a Vancouver entry with modern business licences.

<!-- coolcode:guide -->
Choose two editions, then use Next and Previous to walk through the matching addresses. Select an address link to see every sampled edition for that location. What happened to the hat shop at 80 Upper Water in Halifax? Search either Hiseler or Heisler to find both spellings. On the same street, see both listed occupants at number 54, alongside the earlier 54–56 range. Compare Vancouver in 1901 and 1903 to see John Oben listed at 413 Hastings W in both, alongside different second shop addresses. Compare the booksellers at 156 Notre Dame in Montréal, the listings at 48 King East in Toronto or the businesses sharing 370 Main in Winnipeg. Each entry links to its source page. Compare the Provincial Delicatessen Company at 608 Granville in 1908 with the licence rows for Ciao Fashions from 1997 to 2000. A matching street number is a clue, not proof of a continuous business or building.
<!-- /coolcode:guide -->

Direct examples

- [370 Main Street in Winnipeg](https://coolcode.ca/shopfrontdiary/370-main-winnipeg.html)
- [156 Notre Dame in Montréal](https://coolcode.ca/shopfrontdiary/156-notre-dame-montreal.html)
- [48 King Street East in Toronto](https://coolcode.ca/shopfrontdiary/48-king-east-toronto.html)
- [413 West Hastings Street in Vancouver Directories](https://coolcode.ca/shopfrontdiary/413-hastings-west.html)
- [608 Granville Street in Vancouver Directories](https://coolcode.ca/shopfrontdiary/608-granville.html)
- [80 Upper Water Street in Halifax Directories](https://coolcode.ca/shopfrontdiary/80-upper-water.html)

## Vancouver business licences

Open [608 Granville](https://coolcode.ca/shopfrontdiary/?city=Vancouver&address=608+Granville#licences) or [231 Abbott](https://coolcode.ca/shopfrontdiary/?city=Vancouver&address=231+Abbott#licences). Select a year to see its filings. Select it again to restore the full series. Compare the whole record with **Only rows marked Issued**. File statuses and years reflect administrative records rather than confirmed opening or closing dates. A blank unit means no unit was supplied. Multiple rows can describe the same business.

Only Vancouver is connected to modern records. Four printed addresses have reviewed street spellings. For 4 Arcade and the Park Drive intersection you can enter your own comparison, with no inferred match. A comparison keeps the original directory entries in view. The share link identifies the printed address only. An absent record such as 612 Granville may reflect changed numbers, an unreported address or a gap in coverage. Never infer a vacancy or ownership from this join.

[Licence Streets](https://coolcode.ca/licencestreets/) already collects Vancouver licence files weekly. The view reads its existing same-origin configuration, index, check date and compressed group for the selected street on demand. It never sends a house number to the city on a search. Opening a licence link sends the published licence identifier to the [city portal](https://opendata.vancouver.ca/explore/dataset/business-licences/table/). Contains information licensed under the [Open Government Licence – Vancouver](https://opendata.vancouver.ca/pages/licence/). No extra refresh job or key is needed. If the companion is offline the original directory remains usable. For local integration testing, serve a Licence Streets build at /licencestreets/ beside this project. The browser smoke test supplies its own short offline fixture.

Extend the reviewed translations in web/licences.mjs after checking the printed spelling. Entries require a single house number and a known street alias. The directory address selector and years are populated from the current data. The comparator trims surrounding spaces and ignores case but keeps suffixes and units distinct.

## Scope and method

- Montréal samples the booksellers, stationers and bookbinders heading in the 1842–43 and 1844–45 directories digitized by Canadiana. The heading describes a trade group. An individual listing need not supply every service.
- Toronto compares selected King East addresses from Anderson’s 1868–69 directory and the Toronto City Directory for 1900. The 1900 extract uses printed page 165 even though the archive labels it 163.
- Winnipeg samples Main Street near Portage Avenue in Henderson’s 1891 and 1899 directories from the Peel collection. Multiple businesses can share a number. We expand some abbreviations and put given names first. Matching numbers alone cannot prove building continuity.
- The three new comparisons link to Internet Archive reader pages. [Address Chronicle](https://coolcode.ca/addresschronicle/) searches the wider OCR text.

- Halifax excerpts come from [McAlpine’s 1890–91 directory](https://data2.archives.ca/obj/001075/f2/nlc008229.pdf) and its [1899–1900 edition](https://data2.archives.ca/obj/001075/f2/nlc008238.pdf) at Library and Archives Canada. Records link to the PDF page number. They combine street, personal and trade listings. Initials, rounded street-number ranges and expanded trade descriptions help search. Each record keeps its printed address and a source page for checking the transcription.
- The expandable hat shop story also cites three separately reviewed scans, [1891–92, PDF page 534](https://data2.archives.ca/obj/001075/f2/nlc008230.pdf#page=534), [1895–96, PDF page 120](https://data2.archives.ca/obj/001075/f2/nlc008234.pdf#page=120) and [1898–99, PDF page 624](https://data2.archives.ca/obj/001075/f2/nlc008237.pdf#page=624). These links supply context outside the two sampled Halifax editions and the automated fingerprint check. Recheck those pages, the 1898–99 trade entry on PDF page 83 and the 1899–1900 abbreviation key on PDF page 102 when changing the story. The 1899–1900 alphabetical listing on PDF page 274 cross-references Hiseler under Heisler. Optional row aliases match either spelling while preserving the displayed transcription.
- Vancouver covers selected listings in 1891, 1896, 1901, 1903, 1906, 1908 and 1909. Read the directory reproductions gathered in [WestEndVancouver’s John Oben research](https://westendvancouver.wordpress.com/biographies-n-z/biographies-o/oben-john-1862-1919/) or explore [Vancouver Public Library’s digitized directories](https://bccd.vpl.ca/). Page references are the printed numbers. Listings for the same firm can give multiple shop addresses. Each has its own row.
- The edition comparison aligns exact address labels within one city. Halifax includes the numbered entries between Duke and Buckingham on Upper Water (PDF pages 485 and 630 respectively). This includes separate occupants at the same number and goods entrances. In 1901 Oben’s entry lists 413 Hastings W and 4 Arcade plus a residence. Only the two business addresses enter the comparison.
- The address history groups exact transcribed addresses within a city. Listings at overlapping number ranges or different locations stay separate. Search a surname to find people across addresses. The choices reflect the pages reviewed and cannot establish a business’s opening or closing date. An explicit “shop unoccupied” entry is an observation for that edition.
- Halifax’s citywide civic renumbering affects modern comparisons. Use the [municipal conversion table](https://www.halifax.ca/sites/default/files/documents/about-the-city/archives/AboutTheCity_MunicipalArchives_SearchToolsCivicAddresses_PDF4.pdf) and check other records before matching buildings.

## Expand or customize

Reviewed rows live in `sources/records.json`. The monthly workflow retrieves the two complete Halifax directory PDFs, seven Vancouver reproductions and the reviewed Internet Archive page images and verifies their fingerprints. A changed source requires reviewing its transcription before publication. To expand a city, verify each printed page, add its document URL and SHA-256 to `sources/documents.json`, then add the transcribed rows and update coverage and count. Include two editions for a new city. Optional permanent examples belong in `scripts/place_pages.py` and the hub’s use cases. Commit the refreshed edition with the sources, then publish through the main Pages workflow. The date on the site is the last successful retrieval and the editions shown are historical.

Address links accept a printed city, address and optional edition. For example, [48 Upper Water in 1899–1900](https://coolcode.ca/shopfrontdiary/?city=Halifax&address=48+Upper+Water&edition=1899%E2%80%931900#history) opens the exact address history and marks the requested edition, including a missing transcription.

Directory filtering runs locally. Run `python3 scripts/refresh.py` to check the originals, `node --test tests/*.test.mjs` and `python3 -m unittest discover -s tests` to check the application, then `python3 scripts/build.py` to build offline. Serve `dist/`. With Playwright installed, `python3 tests/browser_smoke.py` checks navigation and filtering.

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [refresh.yml](.github/workflows/refresh.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/shopfrontdiary/actions) with the [published freshness data](https://coolcode.ca/shopfrontdiary/data/edition.json).
<!-- /schedule-reliability -->
