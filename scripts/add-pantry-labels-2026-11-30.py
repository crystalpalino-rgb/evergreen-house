#!/usr/bin/env python3
"""Add the Talented Kitchen labels (B08NH1TYW1) as the eighth piece on
/pantry-organization, and move the page's own count copy from seven to eight.

Every figure is the 2026-11-30 live read in
/home/team/shared/curation/intake-2026-11-30/intake-verified-2026-11-30.csv,
row 8: 4.7 stars from 3,237 ratings at $9.99, in stock, buy box live. The
listing's review count reads 3,237 today, not the 20,809 given at intake, and
3,237 is what the page prints. Title and one-line hook are marketing's, fixed
in the brief. The image is the listing's own main photo.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASIN = "B08NH1TYW1"

MANIFEST = ROOT / "src/data/pantry-organization/list-manifest.json"
CARD_COPY = ROOT / "src/data/pantry-organization/card-copy.json"
DEEP = ROOT / "src/data/deep-sections.json"


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path, data):
    path.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )


# ---------------------------------------------------------------- manifest
manifest = load(MANIFEST)
assert all(item["asin"] != ASIN for item in manifest["items"]), "labels already in manifest"

TITLE = "Talented Kitchen Food Storage Labels, 158 Pieces"
manifest["items"].append(
    {
        "asin": ASIN,
        "title": TITLE,
        "title_length": len(TITLE),
        "listing_title": (
            "Talented Kitchen 158 Food Container Labels - Durable Waterproof "
            "Adhesive - Clear Script Sticker Design for Pantry & Fridge - "
            "Freezer Labels & Symbol Stickers - Clear & Black Laminated Paper"
        ),
        "star_rating": 4.7,
        "review_count": 3237,
        "price": "$9.99",
        "price_usd": 9.99,
        "currency": "USD",
        "buy_box": True,
        "stock_note": "In Stock",
        "verified": "2026-11-30",
        "url": f"https://www.amazon.com/dp/{ASIN}?tag=crystalcost09-20",
        "gate_status": "pass",
        "flags": [
            "review count read 3,237 on 2026-11-30 against the 20,809 given at intake; the page prints the live read"
        ],
        "appears_on_page": True,
        "image_url": "https://m.media-amazon.com/images/I/71phtnIqdWL._AC_SL1500_.jpg",
        "image_alt": (
            "Talented Kitchen food storage labels, 158 pieces, from our "
            "Pantry Organization Ideas list at Evergreen House"
        ),
    }
)
manifest["list_item_count"] = 8
manifest["summary"] = {
    "verified": 8,
    "meets_star_and_buy_box_gates": 8,
    "usable_on_page": 8,
    "no_rating_on_listing": 0,
    "below_4_3_stars": 0,
    "no_buy_box": 0,
    "under_100_reviews": 0,
}
manifest["source"] = (
    "live Amazon product pages read on 2026-11-23 for the first seven and on "
    "2026-11-30 for the labels (each item carries its own verified date), "
    "plain urllib with a desktop user agent, no browser; list contents read "
    "from the list page itself on the same day"
)
save(MANIFEST, manifest)

# --------------------------------------------------------------- card copy
copy = load(CARD_COPY)
copy["h1"] = "Pantry Organization Ideas: Eight Finds for a Shelf You Can Read"
copy["intro"] = copy["intro"].replace("Seven pieces from my own pantry list", "Eight pieces from my own pantry list", 1)
copy["seo_title"] = "Pantry Organization Ideas: Eight Finds That Stay Tidy"
copy["seo_description"] = (
    "Eight pantry organizers read live, seven on November 23, 2026 and the "
    "labels on November 30, 2026: a door rack, can dispenser, risers, "
    "turntables, airtight containers, jars and labels. Every rating dated."
)
copy["list_card_line"] = (
    "Eight pantry organizers chosen to make a shelf legible, read and dated "
    "November 23 and November 30, 2026."
)
copy["cards"][ASIN] = (
    "Black script labels that turn a shelf of matching jars into something you "
    "leave on display."
)
save(CARD_COPY, copy)

# ------------------------------------------------------------ deep sections
deep = load(DEEP)
entry = deep["/pantry-organization"]
entry["page_title"] = "Pantry Organization Ideas: Eight Finds for a Shelf You Can Read"

how = entry["sections"][0]
assert how["id"] == "how-these-seven-were-chosen"
how["id"] = "how-these-eight-were-chosen"
how["heading"] = "How these eight pieces were chosen"
paras = how["paragraphs"]
paras[0] = (
    "This list is my own pantry list, and it is eight pieces because eight is "
    "what earned a place. A pantry page can always be longer, and longer is "
    "usually worse. Once the shelf is legible, the next organizer is not "
    "solving anything, it is just another thing to move when you want the rice."
)
paras[2] = (
    "Every piece was read on its live listing, seven of them on November 23, "
    "2026 and the labels on November 30, 2026: the star rating, the review "
    "count, the price and the buy box. All eight came back at 4.3 stars or "
    "better with a live buy box and a price under thirty four dollars. The "
    "review counts run from 3,237 to 61,072, and the prices run from $8.99 to "
    "$33.59. Nothing is rounded, and the number on each card is the number "
    "that was on the page that day."
)
paras[3] = paras[3].replace("Four of these seven", "Four of these eight", 1)

pieces = entry["sections"][2]["pieces"]
assert len(pieces) == 7
pieces.append(
    {
        "product": TITLE,
        "suits": (
            "One hundred and fifty eight clear labels in black script on a "
            "waterproof adhesive, so the jars and the containers already on "
            "this page stop wearing whatever the supermarket printed. It is "
            "the finishing piece: matching containers read as a set, and a set "
            "is what makes a pantry look deliberate rather than merely tidy. "
            "Nothing here changes how much you can store, and it is the piece "
            "I would add last, once the shelf is already working."
        ),
    }
)
save(DEEP, deep)

print("manifest items:", len(manifest["items"]))
print("cards:", len(copy["cards"]))
print("pieces:", len(pieces))
