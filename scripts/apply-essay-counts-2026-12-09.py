#!/usr/bin/env python3
"""Bring the pantry and Galentine's essays up to their pages' real counts.

Brief: /home/team/shared/briefs/teen-rooms-build-2026-12-09.md, job 2. The owner
asked for the same fix the Valentine essay got on 2026-12-09: the essay argues
for a count its page has passed, so every count reference inside the essay is
brought to the page's real count, in her voice, with the argument intact.

  /pantry-organization   page carries nine cards,  essay argued for eight
  /galentines-day-gifts  page carries eleven cards, essay argued for nine

Only count references change. The section ids are anchors, not copy, and are
left alone. The page titles, the stamps, the cards and every other page are not
touched. Nothing here adds a new piece to the per-piece walkthroughs: those are
her copy, and the new cards' lines are hers to write.

Each edit is a (fragment, replacement) pair, applied to one field, and the
script refuses the whole batch if a fragment does not appear exactly once, so a
half-applied essay is impossible.

Usage:
  python3 scripts/apply-essay-counts-2026-12-09.py --dry-run
  python3 scripts/apply-essay-counts-2026-12-09.py
  python3 scripts/apply-essay-counts-2026-12-09.py --revert
"""
import argparse
import json
import pathlib
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEEP = ROOT / "src/data/deep-sections.json"
BACKUP_DIR = pathlib.Path("/home/team/shared/curation/essay-counts-2026-12-09")

# page path -> list of (field path, [(old fragment, new fragment), ...])
CHANGES = {
    "/pantry-organization": [
        (
            "sections[0].heading",
            [("How these eight pieces were chosen", "How these nine pieces were chosen")],
        ),
        (
            "sections[0].paragraphs[0]",
            [
                (
                    "it is eight pieces because eight is what earned a place",
                    "it is nine pieces because nine is what earned a place",
                )
            ],
        ),
        (
            "sections[0].paragraphs[2]",
            [
                (
                    "Every piece was read on its live listing on December 5, 2026: the star rating, the review count, the price and the buy box. All eight came back at 4.3 stars or better with a live buy box and a price under forty two dollars.",
                    "Every piece was read on its live listing: the star rating, the review count, the price and the buy box. The first eight were read on December 5, 2026, and the ninth on December 9, 2026. All nine came back at 4.3 stars or better with a live buy box, and eight of the nine are under forty two dollars.",
                ),
                (
                    "the prices run from $8.99 to $41.99",
                    "the prices run from $8.99 to $112.95",
                ),
            ],
        ),
        (
            "sections[0].paragraphs[3]",
            [
                (
                    "Four of these eight are utility first",
                    "Five of these nine are utility first",
                )
            ],
        ),
    ],
    "/galentines-day-gifts": [
        (
            "sections[0].heading",
            [("Why these nine pieces", "Why these eleven pieces")],
        ),
        (
            "sections[0].paragraphs[0]",
            [
                (
                    "it is nine pieces because nine is what a table of friends actually needs when everyone brings one thing. Eight felt like a party with a missing chair and ten meant a tenth idea that was there to make the number round. Nine is the number I would set a table for.",
                    "it is eleven pieces because eleven is what a table of friends actually needs when everyone brings one thing. Ten felt like a party with a missing chair and twelve meant a twelfth idea that was there to make the number round. Eleven is the number I would set a table for.",
                )
            ],
        ),
        (
            "sections[0].paragraphs[2]",
            [
                (
                    "Every piece was read on its live listing on November 23, 2026: the star rating, the review count, the price and the buy box. All nine came back at 4.3 stars or better with a live buy box, and in stock well before February.",
                    "Every piece was read on its live listing: the star rating, the review count, the price and the buy box. The first nine were read on November 23, 2026, and the last two on December 9, 2026. All eleven came back at 4.3 stars or better with a live buy box, and in stock well before February.",
                ),
                (
                    "the prices run from $8.78 to $36.00",
                    "the prices run from $7.99 to $36.00",
                ),
            ],
        ),
        (
            "sections[0].paragraphs[3]",
            [("Three of the nine carry thin review bases", "Three of the eleven carry thin review bases")],
        ),
        (
            "sections[1].paragraphs[2]",
            [("than nine small ones", "than eleven small ones")],
        ),
    ],
}


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def dump(data):
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def resolve(node, field):
    """'sections[0].paragraphs[2]' -> the string it names."""
    import re

    tokens = []
    for part in field.split("."):
        match = re.match(r"^([^\[]+)((\[\d+\])*)$", part)
        if not match:
            raise SystemExit(f"bad field path {field!r}")
        tokens.append(match.group(1))
        tokens.extend(int(i) for i in re.findall(r"\[(\d+)\]", match.group(2)))
    for token in tokens:
        node = node[token]
    return node


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--revert", action="store_true")
    args = parser.parse_args()

    if args.revert:
        if not BACKUP_DIR.exists():
            raise SystemExit(f"no backup at {BACKUP_DIR}")
        shutil.copy2(BACKUP_DIR / "deep-sections.json", DEEP)
        print(f"reverted {DEEP}")
        return

    deep = load(DEEP)
    plan = []
    for page, edits in CHANGES.items():
        for field, pairs in edits:
            current = resolve(deep[page], field)
            updated = current
            for old, new in pairs:
                count = updated.count(old)
                if count != 1:
                    raise SystemExit(
                        f"{page} {field}: expected 1 occurrence of {old[:60]!r}, found {count}"
                    )
                updated = updated.replace(old, new)
            if updated == current:
                print(f"already applied: {page} {field}")
                continue
            plan.append((page, field, current, updated))

    print(f"{'PLAN' if args.dry_run else 'APPLY'}: {len(plan)} fields")
    for page, field, current, updated in plan:
        print(f"\n{page} {field}")
        print(f"  old: {current}")
        print(f"  new: {updated}")

    if args.dry_run:
        print("\ndry run: nothing written")
        return

    if not BACKUP_DIR.exists():
        BACKUP_DIR.mkdir(parents=True)
        shutil.copy2(DEEP, BACKUP_DIR / "deep-sections.json")
        print(f"\nbackup written to {BACKUP_DIR}")

    for page, field, _current, updated in plan:
        import re

        tokens = []
        for part in field.split("."):
            match = re.match(r"^([^\[]+)((\[\d+\])*)$", part)
            tokens.append(match.group(1))
            tokens.extend(int(i) for i in re.findall(r"\[(\d+)\]", match.group(2)))
        node = deep[page]
        for token in tokens[:-1]:
            node = node[token]
        node[tokens[-1]] = updated

    DEEP.write_text(dump(deep), encoding="utf-8")
    print(f"wrote {DEEP}")


if __name__ == "__main__":
    sys.exit(main())
