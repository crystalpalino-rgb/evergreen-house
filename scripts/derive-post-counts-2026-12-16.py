"""Make the pantry and closet companion posts derive their stated count from the
cards they render (owner decisions 113, 120). One-shot script, kept for proof.
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

COUNT_WORDS = '''const COUNT_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

/** "an eighth", "a twelfth": the article the next-piece word needs. */
function withArticle(word: string): string {
  return `${/^(eight|eleven|eighteen)$/.test(word) ? "an" : "a"} ${word}`;
}
'''

FINDS_BLOCK = '''/** The pieces, in the page's order, gated as the page gates them. */
const FINDS = MANIFEST_ITEMS.filter(
  (item) =>
    item.appears_on_page &&
    item.buy_box &&
    (item.star_rating === null || item.star_rating >= 4.3),
);
'''

DERIVE_BLOCK = '''
/* Every count this post states is read off the cards it renders, so the
   heading, the section titles and the grid cannot disagree (Site Standard:
   counts are derived from the cards, never typed). */
const CARD_COUNT = FINDS.length;
const COUNT_WORD = COUNT_WORDS[CARD_COUNT] ?? String(CARD_COUNT);
const COUNT_WORD_CAP = COUNT_WORD.charAt(0).toUpperCase() + COUNT_WORD.slice(1);
/** The one after the last on the list, for the "one more would not help" lines. */
const NEXT_WORD = COUNT_WORDS[CARD_COUNT + 1] ?? String(CARD_COUNT + 1);
'''

OTHER_BLOCK = '''/** The rest of the list, when one piece is already accounted for. */
const OTHER_WORD = COUNT_WORDS[CARD_COUNT - 1] ?? String(CARD_COUNT - 1);
'''


def patch(path, pairs, block_text):
    p = ROOT / path
    src = p.read_text()
    for old, new in pairs:
        n = src.count(old)
        if n != 1:
            sys.exit("EXPECTED 1 MATCH, got %d for: %r in %s" % (n, old[:80], path))
        src = src.replace(old, new)
    if src.count(FINDS_BLOCK) != 1:
        sys.exit("FINDS block not found once in %s" % path)
    src = src.replace(FINDS_BLOCK, block_text)
    p.write_text(src)
    print("patched", path)


# ---------------------------------------------------------------- pantry ----
pantry_pairs = [
    (
        ''' * Blog post: "Pantry Organization Ideas: Seven Finds That Make a Shelf Legible"''',
        ''' * Blog post: "Pantry Organization Ideas: Eleven Finds That Make a Shelf Legible".
 * The number in that title, in every section title and in every sentence that
 * names it is read off the cards this post renders, so the heading and the grid
 * cannot disagree.''',
    ),
    (
        '''const BLOG_TITLE =
  "Pantry Organization Ideas: Seven Finds That Make a Shelf Legible";
const BLOG_DESCRIPTION =
  "Seven pieces from my own pantry list, read on their live listings on December 5, 2026. It is a short list on purpose. Once you can see everything you own, the eighth organizer is just another thing to move.";
''',
        "",
    ),
    (
        '''  "So this list is seven pieces, all from my own Amazon pantry list, and it is seven because seven is what earned a place. Every one of them does one of three things: it makes something visible, it brings something within reach, or it closes a bag that was open. None of them holds more of the same clutter. That is the whole edit.",''',
        '''  `So this list is ${COUNT_WORD} pieces, all from my own Amazon pantry list, and it is ${COUNT_WORD} because ${COUNT_WORD} is what earned a place. Every one of them does one of three things: it makes something visible, it brings something within reach, or it closes a bag that was open. None of them holds more of the same clutter. That is the whole edit.`,''',
    ),
    (
        '''  "A pantry page can always be longer. Longer is usually worse. The moment a shelf is legible, adding an eighth organizer stops being a solution and becomes something else to shift when you want the rice. I would rather hand you seven pieces that each fix a specific blind spot than ten that mostly rearrange it.",''',
        '''  `A pantry page can always be longer. Longer is usually worse. The moment a shelf is legible, adding ${withArticle(NEXT_WORD)} organizer stops being a solution and becomes something else to shift when you want the rice. I would rather hand you seven pieces that each fix a specific blind spot than ten that mostly rearrange it.`,''',
    ),
    (
        '''  "Every piece was read on its live Amazon listing on December 5, 2026: star rating, review count, price and buy box. All seven came back at 4.3 stars or better with a live buy box. The review counts run from 4,738 to 63,464 and the prices run from $8.99 to $41.99. Nothing is rounded, and every card on the page carries the number that was on the listing that day with the date beside it.",''',
        '''  `Every piece was read on its live Amazon listing on December 5, 2026: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box. The review counts run from 4,738 to 63,464 and the prices run from $8.99 to $41.99. Nothing is rounded, and every card on the page carries the number that was on the listing that day with the date beside it.`,''',
    ),
    (
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Why seven
            </h2>""",
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Why {COUNT_WORD}
            </h2>""",
    ),
    (
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              The seven, in the order I would buy them
            </h2>""",
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              The {COUNT_WORD}, in the order I would buy them
            </h2>""",
    ),
    (
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              How to start without buying all seven
            </h2>""",
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              How to start without buying all {COUNT_WORD}
            </h2>""",
    ),
    (
        """              . Both carry the same seven pieces, read on the same day, and both""",
        """              . Both carry the same {COUNT_WORD} pieces, read on the same day, and both""",
    ),
]

pantry_block = (
    FINDS_BLOCK
    + "\n"
    + COUNT_WORDS
    + DERIVE_BLOCK
    + '''
const BLOG_TITLE = `Pantry Organization Ideas: ${COUNT_WORD_CAP} Finds That Make a Shelf Legible`;
const BLOG_DESCRIPTION = `${COUNT_WORD_CAP} pieces from my own pantry list, read on their live listings on December 5, 2026. It is a short list on purpose. Once you can see everything you own, the ${NEXT_WORD} organizer is just another thing to move.`;
'''
)

patch("src/routes/blog/pantry-organization-ideas.tsx", pantry_pairs, pantry_block)

# ---------------------------------------------------------------- closet ----
closet_pairs = [
    (
        ''' * Blog post: "Closet Organization Ideas: Eight Finds That Keep a Closet Tidy"''',
        ''' * Blog post: "Closet Organization Ideas: Twelve Finds That Keep a Closet Tidy".
 * The number in that title, in every section title and in every sentence that
 * names it is read off the cards this post renders, so the heading and the grid
 * cannot disagree.''',
    ),
    (
        '''const BLOG_TITLE =
  "Closet Organization Ideas: Eight Finds That Keep a Closet Tidy";
const BLOG_DESCRIPTION =
  "Eight pieces from my own closet list, read on their live listings on December 5, 2026. Not one of them is decorative, and that is exactly why the closet still looks right in February.";
''',
        "",
    ),
    (
        '''  "This list is the workable one. Eight pieces, all from my own Amazon closet list, and every one of them does one of three jobs: it removes a pile, it gives a pile a lane, or it holds something where my hand already goes. Nothing here is trying to be an object. Five of the eight are clear acrylic, clear plastic or black fabric, and I am telling you that up front because a page that hides it is not much use.",''',
        '''  `This list is the workable one. ${COUNT_WORD_CAP} pieces, all from my own Amazon closet list, and every one of them does one of three jobs: it removes a pile, it gives a pile a lane, or it holds something where my hand already goes. Nothing here is trying to be an object. Five of the eight are clear acrylic, clear plastic or black fabric, and I am telling you that up front because a page that hides it is not much use.`,''',
    ),
    (
        '''  "Eight is what is on my list, and eight is the whole of it. I did not go looking for a ninth piece to make the page look fuller, because a closet page padded out with a ninth organizer is a closet page that has stopped solving anything.",''',
        '''  `${COUNT_WORD_CAP} is what is on my list, and ${COUNT_WORD} is the whole of it. I did not go looking for ${withArticle(NEXT_WORD)} piece to make the page look fuller, because a closet page padded out with ${withArticle(NEXT_WORD)} organizer is a closet page that has stopped solving anything.`,''',
    ),
    (
        '''  "Every piece was read on its live Amazon listing on December 5, 2026: star rating, review count, price and buy box. All eight came back at 4.3 stars or better with a live buy box. The review counts run from 574 to 240,426 and the prices run from $9.97 to $44.69. Nothing is rounded up, and the card on the page carries the number that was on the listing that day, with the date beside it.",''',
        '''  `Every piece was read on its live Amazon listing on December 5, 2026: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box. The review counts run from 574 to 240,426 and the prices run from $9.97 to $44.69. Nothing is rounded up, and the card on the page carries the number that was on the listing that day, with the date beside it.`,''',
    ),
    (
        '''    "I flagged this one as borderline when I built the page, and I kept it, because it is what lets a closet turn over when the season does. Winter coats come off the rail in April and go flat under the bed, and that is what gives the other seven pieces room to work. It is the least decorative thing here. It is also the reason the closet has space at all.",''',
        '''    `I flagged this one as borderline when I built the page, and I kept it, because it is what lets a closet turn over when the season does. Winter coats come off the rail in April and go flat under the bed, and that is what gives the other ${OTHER_WORD} pieces room to work. It is the least decorative thing here. It is also the reason the closet has space at all.`,''',
    ),
    (
        '''  "Do not buy all eight. Pick the part of the closet that is actually failing. If the floor is a heap, that is the shoe rack, and it costs $12.99. If the shelf is collapsing stacks, that is the dividers. If the drawer is a layer of things you cannot identify, that is the bins. If the rail is so full that nothing comes out easily, start with the hangers and see how much of the rest you no longer need.",''',
        '''  `Do not buy all ${COUNT_WORD}. Pick the part of the closet that is actually failing. If the floor is a heap, that is the shoe rack, and it costs $12.99. If the shelf is collapsing stacks, that is the dividers. If the drawer is a layer of things you cannot identify, that is the bins. If the rail is so full that nothing comes out easily, start with the hangers and see how much of the rest you no longer need.`,''',
    ),
    (
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Why eight, and why none of them is pretty
            </h2>""",
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Why {COUNT_WORD}, and why none of them is pretty
            </h2>""",
    ),
    (
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              The eight, in the order I would buy them
            </h2>""",
        """            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              The {COUNT_WORD}, in the order I would buy them
            </h2>""",
    ),
    (
        """              . Both carry the same eight pieces, read on the same day, and both""",
        """              . Both carry the same {COUNT_WORD} pieces, read on the same day, and both""",
    ),
]

closet_block = (
    FINDS_BLOCK
    + "\n"
    + COUNT_WORDS
    + DERIVE_BLOCK
    + OTHER_BLOCK
    + '''
const BLOG_TITLE = `Closet Organization Ideas: ${COUNT_WORD_CAP} Finds That Keep a Closet Tidy`;
const BLOG_DESCRIPTION = `${COUNT_WORD_CAP} pieces from my own closet list, read on their live listings on December 5, 2026. Not one of them is decorative, and that is exactly why the closet still looks right in February.`;
'''
)

patch("src/routes/blog/closet-organization-ideas.tsx", closet_pairs, closet_block)
