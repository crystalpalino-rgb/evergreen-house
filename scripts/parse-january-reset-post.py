"""Parse the owner's January Reset essay into the post's data file.

The copy at /home/team/shared/content/january-reset-blog-2026-12-07.md is
verbatim and is not edited here: this script only splits it on the blank lines
and the `## ` headings she wrote, and lifts each "Good enough note:" paragraph
into its own field so the page can style it. Run once; the output is committed.
"""

import json
import pathlib

SOURCE = pathlib.Path("/home/team/shared/content/january-reset-blog-2026-12-07.md")
OUT = pathlib.Path(__file__).resolve().parents[1] / "src/data/blog/january-reset-room-by-room-checklist.json"

lines = SOURCE.read_text(encoding="utf-8").splitlines()

# Everything after the `---` rule is her essay; above it is the staging header.
body = lines[lines.index("---") + 1 :]

blocks = []
current = []
for line in body:
    if line.strip() == "":
        if current:
            blocks.append(current)
            current = []
    else:
        current.append(line)
if current:
    blocks.append(current)

intro = []
sections = []
for block in blocks:
    first = block[0]
    if first.startswith("## "):
        sections.append({"heading": first[3:].strip(), "paragraphs": [], "note": None})
        text = " ".join(line.strip() for line in block[1:])
        if text:
            sections[-1]["paragraphs"].append(text)
    else:
        text = " ".join(line.strip() for line in block)
        if sections:
            if text.startswith("Good enough note:"):
                sections[-1]["note"] = text
            else:
                sections[-1]["paragraphs"].append(text)
        else:
            intro.append(text)

data = {
    "title": "The January Reset: A Room-by-Room Checklist for a Calmer Home",
    "slug": "the-january-reset-room-by-room-checklist",
    "description": (
        "January is my reset month, and not in the glossy, new year new me way. "
        "The reset I actually do, one room at a time, in small pieces, with "
        "permission to stop before it is perfect."
    ),
    "author": "Crystal Costa",
    "publishDate": "2026-12-26",
    "publishDateLabel": "December 26, 2026",
    "intro": intro,
    "sections": sections,
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"wrote {OUT} ({len(intro)} intro paragraphs, {len(sections)} sections)")
