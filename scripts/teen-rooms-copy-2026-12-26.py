import json

PATH = "src/data/teen-rooms/card-copy.json"
with open(PATH) as f:
    copy = json.load(f)

old_seo = "Two teen bedroom edits for ages 13 to 18, seven pieces and thirty eight pieces, from Crystal's own saved lists, read live on December 16 and December 25, 2026."
new_seo = "Two teen bedroom edits for ages 13 to 18, eight pieces and thirty eight pieces, from Crystal's own saved lists, read live on December 25 and December 26, 2026."
assert copy["seo_description"] == old_seo
copy["seo_description"] = new_seo

old = "the boys room has seven pieces and the girls room has thirty eight, each one chosen for the kid who lives there. Both rooms started from lists I had saved for my own kids, and every price and rating on the cards was read off Amazon, so you can check it yourself."
new = "the boys room has eight pieces and the girls room has thirty eight, each one chosen for the kid who lives there. Both rooms started from lists I had saved for my own kids, and every price and rating on the cards was read off Amazon on December 25 and 26, 2026, so you can check it yourself."
assert old in copy["intro"], copy["intro"]
copy["intro"] = copy["intro"].replace(old, new)

sections = {s["id"]: s for s in copy["sections"]}

boys = sections["teen-boys-room"]
assert boys["intro"].endswith("Seven pieces, nothing precious.")
boys["intro"] = boys["intro"].replace("Seven pieces, nothing precious.", "Eight pieces, nothing precious.")
assert "B0BDRYVFDQ" not in boys["asins"]
boys["asins"].insert(0, "B0BDRYVFDQ")
assert len(boys["asins"]) == 8

girls = sections["teen-girls-room"]
assert "Thirty three pieces, chosen so the room grows" in girls["intro"]
girls["intro"] = girls["intro"].replace(
    "Thirty three pieces, chosen so the room grows", "Thirty eight pieces, chosen so the room grows"
)
assert len(girls["asins"]) == 38

with open(PATH, "w") as f:
    json.dump(copy, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("ok")
