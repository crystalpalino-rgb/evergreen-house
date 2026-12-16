import { createFileRoute } from "@tanstack/react-router";

import {
  JournalArticle,
  P,
  Section,
  journalArticleMeta,
  type JournalArticleConfig,
} from "~/components/JournalArticle";

/**
 * Blog post: "A January Reset for the House and the Budget".
 *
 * The owner's own essay, the third and last of the December depth run. Her copy
 * arrives verbatim from /home/team/shared/content/house-and-budget-post-2026-12-07.md
 * and not a word of it is edited here. The only formatting decision taken is the
 * one her brief allows: each run-in section title renders as a heading in her
 * exact words, with her paragraph continuing after it.
 *
 * The three outbound links keep her own URL as the visible link text, so the
 * colon in front of each one still has something to introduce. Two of them are
 * pages on this site; the first is her own Beacons store, her own product, so
 * there is no affiliate tag and no disclosure. The post carries no Amazon links.
 *
 * The page is live at its URL now and enters the Journal index by itself on
 * January 2, 2027, through src/lib/blog-schedule.ts.
 */

const SLUG = "a-january-reset-for-the-house-and-the-budget";

const LINK_CLASS =
  "underline decoration-beige decoration-2 underline-offset-4 transition-colors hover:text-terracotta";

const DESCRIPTION =
  "Every January I used to make two lists, one for the house and one for the money, like the two problems had never met. This year I noticed they are the same list, and both of them calm down with the same handful of boring, repeatable moves.";

const config: JournalArticleConfig = {
  slug: SLUG,
  title: "A January Reset for the House and the Budget",
  h1: "A January Reset for the House and the Budget",
  description: DESCRIPTION,
  datePublished: "2027-01-02",
  datePublishedLabel: "January 2, 2027",
  authorName: "Crystal Costa",
  hero: {
    /* The bright white kitchen already live on the Pantry page, chosen by the
       owner on 2026-12-16. Existing file, wired as it stands at 1600x900, WebP
       first with a JPEG fallback, never re-cropped or re-encoded. */
    jpg: "/images/kitchen-hero-2026-12.jpg",
    webp: "/images/kitchen-hero-2026-12.webp",
    alt: "A bright white kitchen with glass jars of dry goods lined along open wood shelves, a stone counter and a window of daylight behind them.",
    width: 1600,
    height: 900,
  },
  intro: [
    "Every January I used to make two lists. One was the house list: the pantry, the junk drawer, the counter that had become a permanent landing strip for everything we own. The other was the money list, written in a different notebook like the two problems had never met. This year I finally noticed they are the same list wearing two outfits. The house feels chaotic for the exact reasons the budget leaks, and both of them calm down with the same handful of boring, repeatable moves.",
    "I am a working mom with two kids and a job that does not care that January me had ambitions. So this reset is built for real life. Nothing here takes a weekend. Nothing here requires buying a single matching container before I am allowed to start. It is one project with two halves, and I do a little of it most days instead of all of it on one heroic Saturday that ends with me sitting on the pantry floor questioning my choices.",
  ],
};

export const Route = createFileRoute(
  "/blog/a-january-reset-for-the-house-and-the-budget",
)({
  head: () => journalArticleMeta(config),
  component: HouseAndBudgetPost,
});

function HouseAndBudgetPost() {
  return (
    <JournalArticle config={config}>
      <Section heading="The savings challenge that starts embarrassingly small.">
        <P>
          The money half starts with the 52 week savings challenge, and I want
          to be honest about why this one works when my grander plans did not.
          You save one dollar in week one, two dollars in week two, and so on up
          to fifty two dollars in the last week of the year. By December you
          have put away $1,378, which is real money, the kind that turns a car
          repair from a crisis into an errand. The trick that made it stick for
          me is running the smallest weeks first and crossing each one off like
          it counts, because it does. January is exactly when motivation is high
          and money is tight after the holidays, and a one dollar week respects
          both of those facts. By the time the bigger weeks arrive in the fall,
          the habit is old news and the account already has a few hundred
          dollars in it doing quiet moral support. I keep a printed grid on the
          fridge where the kids can see it, mostly because my son has appointed
          himself the auditor and asks about it with the seriousness of a bank
          examiner. I made the tracker I use into a free sheet, and it lives in
          my little store if you want the same grid:{" "}
          <a
            href="https://beacons.ai/clevermom"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            beacons.ai/clevermom
          </a>
          {"."} Print it, stick it on the fridge, and let a small person hold
          you accountable. It is weirdly effective.
        </P>
      </Section>

      <Section heading="The pantry is a budget document.">
        <P>
          Now the house half, and here is where the two lists shake hands. Every
          time I have cleaned out our pantry properly, I have found money in
          there. Not coins. Duplicates. Three open bags of the same pasta. Two
          jars of a spice I bought because I could not find the first jar, which
          was behind the cereal the whole time like it was hiding from the law.
          Every duplicate is a grocery trip I paid for twice, and in a house
          where the grocery bill already makes me wince, that is the leak I can
          actually fix. So the pantry reset is not about beauty. It is about
          being able to see what we have before I buy more of it. Everything
          out, expired things gone without a guilt ceremony, and what is left
          goes back in groups I can scan in five seconds: breakfast, dinner
          building blocks, snacks, baking. The rule for putting things back is
          simple. If I cannot see it, I will buy it again, so nothing hides
          behind anything else. The deep shelf got a turntable for sauces and
          jars, and the tall stuff went to the back on purpose, where tall stuff
          belongs. This is the setup I keep coming back to, if you want the full
          walkthrough of how the shelves are arranged:{" "}
          <a href="/pantry-organization" className={LINK_CLASS}>
            https://evergreenhouse.co/pantry-organization
          </a>{" "}
          Since January, the grocery list gets written standing in front of the
          open pantry, phone in hand, checking before anything gets added. It
          takes four minutes and it has genuinely changed the bill, not because
          we eat differently, but because we stopped buying food we already own.
          Calmer shelves, calmer spending. Same project.
        </P>
      </Section>

      <Section heading="One counter that stays clear.">
        <P>
          The last piece is the kitchen counter, and I am only promising one.
          Not all the counters, I am not a wizard. One stretch of counter, the
          one beside the stove where dinner actually gets made, stays clear as a
          house rule. Everything that used to live there got a home or got
          honest about being clutter. The small appliances we use daily stayed
          within reach but off that stretch, and the paper pile that breeds on
          counters got a single basket with a weekly appointment to be emptied,
          which is more dignity than it deserves. A clear work counter does
          something to my head that I did not expect. Cooking feels less like an
          obstacle course. Cleanup takes half the time because there is
          somewhere to put things down. And because the kitchen is where the
          money decisions physically happen, the list, the leftovers, the lunch
          packing, having one calm surface in it makes the whole budget feel
          more handled than it has any right to. If you are gathering ideas for
          how the kitchen side of a reset comes together, the pieces I use live
          here:{" "}
          <a href="/collections/kitchen-organization-edit" className={LINK_CLASS}>
            https://evergreenhouse.co/collections/kitchen-organization-edit
          </a>
        </P>
      </Section>

      <Section heading="How the two halves hold each other up.">
        <P>
          Here is the part nobody told me in all the years of separate lists.
          The house half makes the money half easier, because a pantry I can see
          means a grocery bill that stops surprising me, and that frees up the
          exact dollars the savings challenge asks for in its bigger weeks. The
          money half makes the house half easier too, because a woman with $400
          set aside does not panic buy organizers at 11 PM. Ask me how I know. So
          this January it is one list. A fridge grid that grows by a dollar a
          week. A pantry that tells the truth. One counter that stays clear like
          it has a job. None of it is glamorous, and all of it is still working
          in February, which is more than I can say for any reset I have ever
          bought in a prettier package.
        </P>
      </Section>
    </JournalArticle>
  );
}
