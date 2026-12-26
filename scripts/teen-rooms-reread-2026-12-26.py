"""Apply the 2026-12-26 Teen Rooms re-read to the live manifest.

The merchandiser's refreshed file (16 ASINs: the eight boys pieces and the
original eight girls pieces) is merged into the live manifest, which also
carries the 30 later girls pieces read on 2026-12-25. Only the 16 re-read
records are replaced; the other 30 stay at their 2026-12-25 reads.
"""
import json
from decimal import Decimal

MANIFEST = "src/data/teen-rooms/list-manifest.json"
REFRESH = "/home/team/shared/content/teen-rooms-manifest-2026-12-26.json"

with open(MANIFEST) as f:
    main = json.load(f)
with open(REFRESH) as f:
    refresh = json.load(f)

by_asin = {item["asin"]: item for item in refresh["items"]}
replaced = 0
for idx, item in enumerate(main["items"]):
    new = by_asin.get(item["asin"])
    if new is not None:
        main["items"][idx] = new
        replaced += 1
assert replaced == 16, replaced

# Boys pieces all read 2026-12-26, including the sneaker set back in stock.
boys = [i for i in main["items"] if i["room"] == "Teen Boys Room" and i["appears_on_page"] and i["buy_box"]]
girls = [i for i in main["items"] if i["room"] == "Teen Girls Room" and i["appears_on_page"] and i["buy_box"]]
assert len(boys) == 8, len(boys)
assert len(girls) == 38, len(girls)

def total(items):
    return "$" + str(sum(Decimal(str(i["price_usd"])) for i in items))

main["verified"] = "2026-12-26"
main["list_item_count"] = len(main["items"])
main["verified_totals"] = {"Teen Boys Room": total(boys), "Teen Girls Room": total(girls)}
main["source"] = (
    "Merchandiser live reads of the two owner storefront lists. The 16 original Teen Rooms ASINs "
    "(eight Teen Boys Room, eight Teen Girls Room) were re-read on 2026-12-26: "
    "/home/team/shared/curation/teen-rooms-reread-2026-12-26.csv. The 97 Decor sneaker print set "
    "(B0BDRYVFDQ) is back in stock with a live buy box at $11.99 on 2026-12-26, so it comes off the "
    "parked list and its card returns to the page (owner decision, 2026-12-16: parked only until it "
    "restocks). The ropoda mini hoop (B0FL173PN5) and the VIFULIN neon heart (B09G2XL3JQ) came off by "
    "owner decision 2026-12-09 and are not in this file. The 30 further Teen Girls Room pieces from "
    "Crystal's own teen picks, read live on 2026-12-25 "
    "(/home/team/shared/curation/teen-batch-14/teen14-read-2026-12-25.json and "
    "/home/team/shared/curation/held-variants-19/read-2026-12-25.json), were not re-read on 2026-12-26 "
    "and keep their 2026-12-25 reads; the two fails and two skips are not loaded."
)

with open(MANIFEST, "w") as f:
    json.dump(main, f, indent=2, ensure_ascii=False)
    f.write("\n")

print("replaced", replaced, "items", len(main["items"]), "totals", main["verified_totals"])
print("boys", len(boys), "girls", len(girls))
