#!/usr/bin/env python3
"""Apply the owner-approved Valentine reword (brief valentine-apply-2026-12-09.md).

Seven changed strings from /home/team/shared/content/valentine-reword-2026-12-09.json
go into src/data/deep-sections.json under "/valentine-decor", keyed by their path
below that key, plus the ninth entry appended to sections[2].pieces. The section
id "why-these-eight-pieces" is left alone: it is an anchor, not visible copy.
The companion post /blog/valentine-decor-ideas and the related link pointing at
it are not touched by this script.

The stamp: deep-sections' verified_label becomes "November and December 2026",
and src/routes/valentine-decor.tsx derives verifiedDate/verifiedDateLabel from
the nine cards in src/data/valentine-decor/list-manifest.json (eight read
2026-11-23, the ninth 2026-12-07) instead of typing one day.

Usage:
  python3 scripts/apply-valentine-reword-2026-12-09.py --dry-run
  python3 scripts/apply-valentine-reword-2026-12-09.py
  python3 scripts/apply-valentine-reword-2026-12-09.py --revert
"""
import argparse
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEEP = ROOT / "src/data/deep-sections.json"
ROUTE = ROOT / "src/routes/valentine-decor.tsx"
MANIFEST = ROOT / "src/data/valentine-decor/list-manifest.json"
REWORD = pathlib.Path("/home/team/shared/content/valentine-reword-2026-12-09.json")
BACKUP_DIR = pathlib.Path("/home/team/shared/curation/valentine-reword-2026-12-09")
PAGE = "/valentine-decor"
STAMP_LABEL = "November and December 2026"


# ------------------------------------------------------------------ helpers
def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def dump(data):
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def split_path(path):
    """'sections[0].paragraphs[2]' -> ['sections', 0, 'paragraphs', 2]."""
    tokens = []
    for part in path.split("."):
        match = re.match(r"^([^\[]+)((\[\d+\])*)$", part)
        if not match:
            raise ValueError(f"bad path segment {part!r} in {path!r}")
        tokens.append(match.group(1))
        for index in re.findall(r"\[(\d+)\]", match.group(2)):
            tokens.append(int(index))
    return tokens


def get(node, tokens):
    for token in tokens:
        node = node[token]
    return node


def set_value(node, tokens, value):
    for token in tokens[:-1]:
        node = node[token]
    node[tokens[-1]] = value


# ------------------------------------------------------------ route editing
ROUTE_FROM = '''const copy = cardCopy as unknown as StockingCardCopy;

const guide: StockingGuide = {'''

ROUTE_TO = '''const copy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;

/**
 * The stamp is read off the page's own cards, never typed (owner Room Card
 * Standard): the first eight pieces were read on 2026-11-23 and the ninth on
 * 2026-12-07, so the page names both months.
 */
const cardDates = manifest.items
  .filter((item) => item.appears_on_page && item.buy_box)
  .map((item) => item.verified);
const verifiedDate = [...cardDates].sort().at(-1) ?? manifest.verified;
const verifiedDateLabel =
  cardVerifiedMonths(cardDates) ??
  cardVerifiedMonth(manifest.verified) ??
  "November and December 2026";

const guide: StockingGuide = {'''

ROUTE_STAMP_FROM = '''  verifiedDate: "2026-11-23",
  verifiedDateLabel: "November 23, 2026",
'''

ROUTE_STAMP_TO = '''  verifiedDate,
  verifiedDateLabel,
'''

ROUTE_IMPORT_FROM = 'import { generateStaticMetadata } from "~/lib/seo";\n'
ROUTE_IMPORT_TO = (
    'import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";\n'
    'import { generateStaticMetadata } from "~/lib/seo";\n'
)


def route_text():
    return ROUTE.read_text(encoding="utf-8")


def route_target(text):
    for needle in (ROUTE_STAMP_FROM, ROUTE_FROM, ROUTE_IMPORT_FROM):
        if needle not in text:
            raise SystemExit(f"route anchor missing, refusing to write: {needle!r}")
    out = text.replace(ROUTE_IMPORT_FROM, ROUTE_IMPORT_TO, 1)
    out = out.replace(ROUTE_FROM, ROUTE_TO, 1)
    out = out.replace(ROUTE_STAMP_FROM, ROUTE_STAMP_TO, 1)
    return out


# --------------------------------------------------------------------- main
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--revert", action="store_true")
    args = parser.parse_args()

    if args.revert:
        if not BACKUP_DIR.exists():
            raise SystemExit(f"no backup at {BACKUP_DIR}, nothing to revert")
        shutil.copy2(BACKUP_DIR / "deep-sections.json", DEEP)
        shutil.copy2(BACKUP_DIR / "valentine-decor.tsx", ROUTE)
        print(f"reverted {DEEP} and {ROUTE} from {BACKUP_DIR}")
        return

    reword = load(REWORD)["changes"]
    deep = load(DEEP)
    page = deep[PAGE]

    # -- all-or-nothing pre-flight: every path must resolve to today's value.
    plan = []
    for raw_path, value in reword.items():
        path = raw_path[len(PAGE) + 1 :]
        tokens = split_path(path)
        if tokens[0] == "sections" and path.endswith("].pieces[8]"):
            pieces = page["sections"][tokens[1]]["pieces"]
            if len(pieces) != 8:
                raise SystemExit(f"append target: expected 8 pieces, found {len(pieces)}")
            if not isinstance(value, dict) or set(value) != {"product", "suits"}:
                raise SystemExit("append target: expected a {product, suits} entry")
            plan.append((path, None, value))
            continue
        current = get(page, tokens)
        if current == value:
            print(f"already applied: {path}")
            continue
        plan.append((path, current, value))

    stamp_before = page.get("verified_label")
    route_before = route_text()
    route_after = route_target(route_before)

    print(f"{'PLAN' if args.dry_run else 'APPLY'} {PAGE}")
    for path, current, value in plan:
        print(f"  {path}")
        if current is None:
            print(f"    append  {json.dumps(value, ensure_ascii=False)[:110]}")
        else:
            print(f"    from  {str(current)[:110]}")
            print(f"    to    {str(value)[:110]}")
    print(f"  verified_label  {stamp_before!r} -> {STAMP_LABEL!r}")
    print("  route           verifiedDate/verifiedDateLabel -> derived from the nine cards")

    if args.dry_run:
        print("dry run: nothing written")
        return

    if not BACKUP_DIR.exists():
        BACKUP_DIR.mkdir(parents=True)
        shutil.copy2(DEEP, BACKUP_DIR / "deep-sections.json")
        shutil.copy2(ROUTE, BACKUP_DIR / "valentine-decor.tsx")
        (BACKUP_DIR / "before.json").write_text(
            dump(
                {
                    "page": PAGE,
                    "verified_label": stamp_before,
                    "changed": {path: current for path, current, _ in plan},
                    "route_stamp": "verifiedDate 2026-11-23 / verifiedDateLabel November 23, 2026",
                    "manifest_dates": [
                        item["verified"] for item in load(MANIFEST)["items"]
                    ],
                }
            ),
            encoding="utf-8",
        )
        print(f"backup written to {BACKUP_DIR}")

    for path, _current, value in plan:
        tokens = split_path(path)
        if path.endswith("].pieces[8]"):
            page["sections"][tokens[1]]["pieces"].append(value)
        else:
            set_value(page, tokens, value)
    page["verified_label"] = STAMP_LABEL

    DEEP.write_text(dump(deep), encoding="utf-8")
    ROUTE.write_text(route_after, encoding="utf-8")
    print(f"wrote {DEEP} and {ROUTE}")


if __name__ == "__main__":
    sys.exit(main())
