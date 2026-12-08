import { createFileRoute } from "@tanstack/react-router";

import {
  JournalArticle,
  P,
  Section,
  journalArticleMeta,
  type JournalArticleConfig,
} from "~/components/JournalArticle";

/**
 * Blog post: "The Dining Room We Actually Eat In".
 *
 * The owner's own essay, post 2 of the December depth run. Her copy arrives
 * verbatim from /home/team/shared/content/dining-room-post-2026-12-07.md and is
 * hardcoded here: not a word is edited. The only formatting decision is the one
 * the brief allows, that each run-in section title renders as a heading in her
 * exact words with the paragraph continuing after it. The one link out is our
 * own dining room page, carrying her own URL as the link text so the sentence
 * reads exactly as she wrote it; the word "here" stays plain text.
 *
 * It is an essay, so it carries no products, no Amazon links and no affiliate
 * disclosure. The page is live at its URL now and enters the Journal index by
 * itself on December 29, 2026, through src/lib/blog-schedule.ts.
 */

const SLUG = "the-dining-room-we-actually-eat-in";

const LINK_CLASS =
  "underline decoration-beige decoration-2 underline-offset-4 transition-colors hover:text-terracotta";

const config: JournalArticleConfig = {
  slug: SLUG,
  title: "The Dining Room We Actually Eat In",
  h1: "The Dining Room We Actually Eat In",
  description:
    "Our dining room had become a very expensive storage unit with a table in it. What brought it back was light that flatters the evening, chairs that survive real kids, and a table that can be cleared in two minutes.",
  datePublished: "2026-12-29",
  datePublishedLabel: "December 29, 2026",
  authorName: "Crystal Costa",
  hero: {
    jpg: "/images/dining-room.jpg",
    webp: "/images/dining-room.webp",
    alt: "A warm dining room in the evening: a wooden table under low-hanging pendants, chairs pulled in close, a small tray holding a candle and a few seasonal pieces.",
  },
  intro: [
    "For a long time, our dining room was not really a dining room. It was a very expensive storage unit with a table in it. School papers lived there. The laundry basket stopped there on its way somewhere else. My laptop charger had its own chair. We ate at the kitchen counter standing up, or on the couch with plates balanced on our knees, while a perfectly good table sat ten feet away holding a stack of mail and two permission slips I had definitely already signed.",
    "The turning point was not a remodel. Nobody has time or money for that in a season when the grocery bill makes me gasp out loud in the aisle. The turning point was me getting tired of eating like a raccoon in my own house and deciding the room had to earn its keep again. Not pretty for guests twice a year. Used, every single day, by the people who actually live here.",
  ],
};

export const Route = createFileRoute("/blog/the-dining-room-we-actually-eat-in")({
  head: () => journalArticleMeta(config),
  component: DiningRoomPost,
});

function DiningRoomPost() {
  return (
    <JournalArticle config={config}>
      <Section heading="The light was doing us no favors.">
        <P>
          The first thing I fixed was the light, and I should have done it years earlier. Our dining room had one sad ceiling fixture that made everything look like a waiting room at 9 PM. Dinner felt like an interrogation. Homework felt worse. Nobody wanted to sit there, including me, and I could not figure out why until I stood in a friend's kitchen under warm pendants and realized her Tuesday night chicken looked like a magazine and mine looked like evidence. Pendants over the table changed the whole personality of the room. Two of them, hung low enough to make a pool of light right where the food and the people are, and suddenly the room feels like evening instead of office. Dinner got slower in the good way. My teenager lingers now, which any parent of a teenager will tell you is basically a miracle with a witnesses requirement. If you are picking lighting, here is what I learned the plain way. Warm light, not daylight white, because nobody wants to eat under a dentist lamp. A dimmer if you can manage it, because homework brightness and dinner brightness are two different settings and both are right. And hang them lower than you think. Mine looked too low for exactly one day, and then they just looked right. I keep the pieces I landed on gathered with the rest of the room here, if you want to see what the finished version looks like pulled together:{" "}
          <a href="/room/dining-room" className={LINK_CLASS}>
            https://evergreenhouse.co/room/dining-room
          </a>
        </P>
      </Section>
      <Section heading="Chairs that survive real kids.">
        <P>
          The second fix was seating, and this one came with opinions. Pretty chairs are everywhere. Chairs that survive a six year old with spaghetti hands, a teenager who sits sideways like the chair owes her money, and a full holiday of relatives are a much shorter list. What works in our house: seats you can wipe without a strategy meeting. Upholstery is lovely until someone drops a meatball, and someone always drops a meatball. Legs that do not wobble after a year of being leaned back in, because kids lean back in chairs the way water runs downhill, it is just physics and you cannot argue with it. And enough of them. We seat six most nights and ten at the holidays with the table pulled out, and having chairs that match instead of a folding chair and a piano bench situation makes the overflow feel like a gathering instead of an apology. Comfort matters more than looks, and I say that as someone who once bought chairs purely because they photographed well. If a chair is not comfortable past twenty minutes, nobody stays at the table, and the whole point of this room is staying at the table. That is where the actual day gets told. School stuff, work stuff, who is mad at who, what the dog did. It all happens in the second half hour, and only if the chairs let it.
        </P>
      </Section>
      <Section heading="A table that clears in two minutes.">
        <P>
          The third fix was the rule that saved the room: the table has to be able to clear in two minutes, because a table that takes twenty minutes to rescue will simply never be rescued. Everything that lands on our table now has to belong to one of three categories. It is part of the meal. It is part of the homework happening right now. Or it is the one small tray in the middle that holds the salt, a candle, and whatever seasonal thing makes me happy to look at. Mail does not live here anymore. Mail gets sorted standing at the counter like a person with a system, and the junk goes straight to recycling before it can start a family. School papers get five minutes after dinner, signed and into backpacks, not aging on the table like fine wine. The laundry basket has been formally notified that the dining room is no longer a rest stop. The two minute rule sounds small, but it is the whole ballgame. A clear table is an invitation. A buried table is a closed door. On the nights the table is clear, we drift there without discussing it. On the nights it is not, we are back to counter eating like raccoons. The room did not change. The habit did, and the habit only stuck because clearing got fast enough to do when I am already tired.
        </P>
      </Section>
      <Section heading="What the room does now.">
        <P>
          On a normal Tuesday, this room is dinner at six, homework spread across one end by seven, and me with tea and a notebook at nine after the kitchen is closed. At Thanksgiving it took the overflow, the extra pie, and the card game that went too long. It is not a showpiece. There is a scratch on the table I could tell you the origin story of, and the pendant on the left hangs a quarter inch lower than its brother and I have decided to love him anyway. If your dining room has become storage with a table in it, you do not need a new room. You need light that flatters the evening, chairs that forgive your actual family, and a table that can be rescued in two minutes flat. Start with the light. It is the fastest change and it makes everything else in the room look like you meant it.
        </P>
      </Section>
    </JournalArticle>
  );
}
