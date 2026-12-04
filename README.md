# Shopfront Diary

[Open the diary](https://coolcode.ca/shopfrontdiary/)

Search selected food trades, proprietors and neighbouring premises on Halifax’s Upper Water and Barrington streets, or follow a Vancouver confectioner as his directory listings change. Every result opens its printed evidence.

<!-- coolcode:guide -->
Follow the Halifax hat shop from 80 to 90 Upper Water. The 1891–92 directory lists the firm at both numbers. Search either Hiseler or Heisler to find both spellings. On the same street, see both listed occupants at number 54, alongside the earlier 54–56 range. Compare Vancouver in 1901 and 1903 to see John Oben listed at 413 Hastings W in both, alongside different second shop addresses. Each entry links to its source page.
<!-- /coolcode:guide -->

Direct examples

- [413 West Hastings Street in Vancouver Directories](https://coolcode.ca/shopfrontdiary/413-hastings-west.html)
- [608 Granville Street in Vancouver Directories](https://coolcode.ca/shopfrontdiary/608-granville.html)
- [80 Upper Water Street in Halifax Directories](https://coolcode.ca/shopfrontdiary/80-upper-water.html)

## Scope and method

- Halifax excerpts come from [McAlpine’s 1890–91 directory](https://data2.archives.ca/obj/001075/f2/nlc008229.pdf) and its [1899–1900 edition](https://data2.archives.ca/obj/001075/f2/nlc008238.pdf) at Library and Archives Canada. Records link to the PDF page number. They combine street, personal and trade listings. Initials, rounded street-number ranges and expanded trade descriptions help search. Each record keeps its printed address and a source page for checking the transcription.
- The expandable hat shop story also cites three separately reviewed scans, [1891–92, PDF page 534](https://data2.archives.ca/obj/001075/f2/nlc008230.pdf#page=534), [1895–96, PDF page 120](https://data2.archives.ca/obj/001075/f2/nlc008234.pdf#page=120) and [1898–99, PDF page 624](https://data2.archives.ca/obj/001075/f2/nlc008237.pdf#page=624). These links supply context outside the two sampled Halifax editions and the automated fingerprint check. Recheck those pages, the 1898–99 trade entry on PDF page 83 and the 1899–1900 abbreviation key on PDF page 102 when changing the story. The 1899–1900 alphabetical listing on PDF page 274 cross-references Hiseler under Heisler. Optional row aliases match either spelling while preserving the displayed transcription.
- Vancouver covers selected listings in 1891, 1896, 1901, 1903, 1906, 1908 and 1909. Read the directory reproductions gathered in [WestEndVancouver’s John Oben research](https://westendvancouver.wordpress.com/biographies-n-z/biographies-o/oben-john-1862-1919/) or explore [Vancouver Public Library’s digitized directories](https://bccd.vpl.ca/). Page references are the printed numbers. Listings for the same firm can give multiple shop addresses. Each has its own row.
- The edition comparison aligns exact address labels within one city. Halifax includes the numbered entries between Duke and Buckingham on Upper Water (PDF pages 485 and 630 respectively). This includes separate occupants at the same number and goods entrances. In 1901 Oben’s entry lists 413 Hastings W and 4 Arcade plus a residence. Only the two business addresses enter the comparison.
- The address history groups exact transcribed addresses within a city. Listings at overlapping number ranges or different locations stay separate. Search a surname to find people across addresses. The choices reflect the pages reviewed and cannot establish a business’s opening or closing date. An explicit “shop unoccupied” entry is an observation for that edition.
- Halifax’s citywide civic renumbering affects modern comparisons. Use the [municipal conversion table](https://www.halifax.ca/sites/default/files/documents/about-the-city/archives/AboutTheCity_MunicipalArchives_SearchToolsCivicAddresses_PDF4.pdf) and check other records before matching buildings.

## Refresh and development

Reviewed rows live in `sources/records.json`. The monthly workflow retrieves the two complete Halifax directory PDFs and seven Vancouver page reproductions and verifies their fingerprints. A changed source requires reviewing its transcription before publication. The date on the site is the last successful retrieval and the editions shown are historical.

Address links accept a printed city, address and optional edition. For example, [48 Upper Water in 1899–1900](https://coolcode.ca/shopfrontdiary/?city=Halifax&address=48+Upper+Water&edition=1899%E2%80%931900#history) opens the exact address history and marks the requested edition, including a missing transcription.

Search terms and selections remain in the browser. Run `python3 scripts/refresh.py` to check the originals, `node --test tests/*.test.mjs` and `python3 -m unittest discover -s tests` to check the application, then `python3 scripts/build.py` to build offline. Serve `dist/`. With Playwright installed, `python3 tests/browser_smoke.py` checks navigation and filtering.

<!-- schedule-reliability -->
## Schedule reliability

Public GitHub repositories can have scheduled workflows disabled after 60 days of inactivity. A separate weekly [schedule guard](.github/workflows/schedule-guard.yml) calls GitHub's enable-workflow API for an explicit list of refresh workflows and itself. It can restore workflows disabled for inactivity, preserves manually disabled workflows, and runs independently of collection failures.

This is an interim mitigation, not a scheduling guarantee: GitHub does not document active-workflow renewal as a permanent exemption, and scheduled runs can be delayed or dropped. A scheduler on our own Linux server is the planned independent trigger. The guard does not collect data, create dummy commits, or change source/check timestamps; successful collection and published data freshness still need monitoring.
<!-- /schedule-reliability -->
