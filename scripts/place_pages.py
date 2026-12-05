"""Render native city examples from the same public snapshots as the interactive tool."""
from html import escape
import json
import re

from search_metadata import add_search_metadata


def load_sources(stage):
    return json.loads((stage / "data/edition.json").read_text())


def case_content(data, city, address):
    attrs = {"city": city, "address": address}
    records = sorted((r for r in data["rows"] if r["city"] == city and r["address"] == address), key=lambda r: r["edition"])
    items = []
    for r in records:
        source = '<a href="' + escape(r["source"], quote=True) + '">' + escape(r["page"]) + '</a>'
        items.append(f'<li><strong>{escape(r["edition"])} · {escape(r["name"])}</strong> · {escape(r["trade"])} · {source}</li>')
    result = "<ul>" + "".join(items) + "</ul>" if items else "<p>This edition contains no transcribed listing for that exact address.</p>"
    if city == 'Halifax' and address == '80 Upper Water':
        result += '<p>The next clue is at number 90. <a href="#hat-story">Follow the hat shop through five directories</a>.</p>'
    return attrs, result + '<p><a href="#history">Explore the address timeline</a> · <a href="#search">Find another street or shop</a></p>'


CASES = [
    ('370-main-winnipeg', '370 Main Street in Winnipeg Directories', 'W. J. Boyd appears as a baker in 1891 and 1899. Look for the piano and organ firm listed at the same number in the later edition.', 'Winnipeg', '370 Main'),
    ('156-notre-dame-montreal', '156 Notre Dame in Montréal Directories', 'Compare the names under booksellers, stationers and bookbinders in 1842–43 and 1844–45. Which name appears at number 156 in both?', 'Montréal', '156 Notre Dame'),
    ('48-king-east-toronto', '48 King Street East in Toronto Directories', 'The 1868–69 directory lists publishers at number 48. By 1900 the same number has a restaurant listing. The two entries leave a gap of more than thirty years.', 'Toronto', '48 King East'),
    ('413-hastings-west', '413 West Hastings Street in Vancouver Directories', 'Follow John Oben’s directory listings at 413 Hastings W. Open the printed pages for the business name, trade and edition year.', 'Vancouver', '413 Hastings W'),
    ('608-granville', '608 Granville Street in Vancouver Directories', 'See who the Vancouver directories recorded at 608 Granville. Compare the entries for John Oben and the Provincial Delicatessen Company.', 'Vancouver', '608 Granville'),
    ('80-upper-water', '80 Upper Water Street in Halifax Directories', 'What happened to the hat shop at 80 Upper Water? The later directory marks it vacant, but the trail continues at number 90.', 'Halifax', '80 Upper Water'),
]


def publish_pages(stage, template, tool):
    sources = load_sources(stage)
    entries = []
    for slug, title, description, *fields in CASES:
        filename = slug + ".html"
        attributes, evidence = case_content(sources, *fields)
        attributes["use-case"] = slug
        state = " ".join(f'data-{key}="{escape(str(value), quote=True)}"' for key, value in attributes.items())
        page = template.replace("<body ", "<body " + state + " ", 1)
        page = re.sub(r"<title>.*?</title>", lambda _: "<title>" + escape(title) + " · CoolCode</title>", page, count=1)
        page = re.sub(r"(<h1[^>]*>).*?</h1>", lambda m: m[1] + escape(title) + "</h1>", page, count=1, flags=re.S)
        page = page.replace('<div class="kicker">Historic Canadian city directories</div>', '<div class="kicker">Shopfront Diary</div>')
        page = page.replace('<p class="intro">' + escape(tool["description"]) + '</p>', '<p class="intro"><a href="./">Open the full diary</a></p>')
        page = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + escape(description, quote=True), page, count=1)
        example = '<section class="place-evidence" aria-label="Published example"><p>' + escape(description) + '</p>' + evidence + '</section>'
        page = page.replace("<!-- place-example -->", example).replace("<!-- place-links -->", "")
        if slug == '80-upper-water':
            page = page.replace('<details id="hat-story">', '<details id="hat-story" open>')
        info = {**tool, "title": title, "description": description, "url": tool["url"] + filename}
        (stage / filename).write_text(add_search_metadata(page, info), encoding="utf-8")
        entries.append('<a href="./' + filename + '">' + escape(fields[1] + ' · ' + fields[0]) + '</a>')
    links = '<details><summary>Explore a featured address</summary><p class="route-links" aria-label="Historic addresses">' + " ".join(entries) + '</p></details>'
    home = template.replace("<!-- place-example -->", "").replace("<!-- place-links -->", links)
    (stage / "index.html").write_text(add_search_metadata(home, tool), encoding="utf-8")
