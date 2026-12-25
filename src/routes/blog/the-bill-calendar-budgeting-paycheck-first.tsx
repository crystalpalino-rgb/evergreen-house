import { createFileRoute } from "@tanstack/react-router";
import {
  Bullets,
  JournalArticle,
  KitLink,
  P,
  Section,
  journalArticleMeta,
  type JournalArticleConfig,
} from "~/components/JournalArticle";
import { EmailSignup } from "~/components/EmailSignup";
/**
 * Blog post: "The Bill Calendar: Budgeting Paycheck First, With a Monthly Budget
 * Planner That Fits Real Pay Cycles".
 *
 * The owner's own post, built from her final copy in
 * /home/team/shared/content/bill-calendar-post-final-2026-12-23.md and hardcoded
 * here: not a word of it is edited. Each section heading renders in her exact
 * words; "Opening" and "Closing" are copy-doc markers, so the opening runs as
 * the intro and the closing runs unheaded at the foot, as in her other essays.
 *
 * The post carries no Amazon products, no Amazon links and no affiliate
 * disclosure. Its one outbound link is her own Bill Calendar + Budget Kit on
 * Beacons, her own product, so it carries no affiliate tag.
 *
 * The page is live at its URL now and enters the Journal index by itself on
 * December 28, 2026, through src/lib/blog-schedule.ts.
 */

const SLUG = "the-bill-calendar-budgeting-paycheck-first";

/** The hero art. A swap to Crystal's own photo is one change here. */
const HERO_JPG = "/images/bill-calendar-hero.jpg";
const HERO_WEBP = "/images/bill-calendar-hero.webp";
const HERO_ALT =
  "An open paper planner with a blank month grid and a wooden pen lies on a light oak kitchen table beside a speckled stoneware mug, a small stack of unopened envelopes and a folded sage linen cloth in morning window light.";

/** The Bill Calendar + Budget Kit on Beacons, exactly as given. */
const KIT_URL =
  "https://shop.beacons.ai/clevermom/34ef6da5-792a-4d51-a717-0991cd5aff64";

const config: JournalArticleConfig = {
  slug: SLUG,
  title: "Bill Calendar and Monthly Budget Planner: Paycheck First",
  h1: "The Bill Calendar: Budgeting Paycheck First, With a Monthly Budget Planner That Fits Real Pay Cycles",
  description:
    "A bill calendar that starts on payday, not the 1st. My three-step system for a monthly budget planner that fits real pay cycles.",
  datePublished: "2026-12-28",
  datePublishedLabel: "December 28, 2026",
  authorName: "Crystal Costa",
  hero: {
    jpg: HERO_JPG,
    webp: HERO_WEBP,
    alt: HERO_ALT,
    width: 1600,
    height: 900,
  },
  intro: [
    "Most budget planners start on the 1st of the month. Mine starts on payday, because the 1st is not when the money lands in my house.",
    "It was after the divorce, when I was setting up a budget with just my income. I had a utility bill due before my paycheck in June and I didn't have the money for it. I started budgeting around payday.",
    "A budget that starts on a date your paycheck ignores is a budget you fight with all month. That is why the whole thing hangs on the paycheck and not on the little calendar boxes. Mine has three parts: map every bill to the paycheck that covers it, put every due date on one calendar, and spend ten to twenty minutes a week looking at it. That is the system. No new app to learn and no spreadsheet.",
  ],
};

export const Route = createFileRoute(
  "/blog/the-bill-calendar-budgeting-paycheck-first",
)({
  head: () => journalArticleMeta(config),
  component: BillCalendarPost,
});

function BillCalendarPost() {
  return (
    <main>
      <JournalArticle config={config}>
        <Section heading="Why the 1st is the wrong start">
          <P>
            Almost every monthly budget planner I have ever seen is built on a calendar month: thirty little boxes, the 1st at the top left, the rent in the first row. That works if you get paid once, at the end of the month. It falls apart if you get paid on the 5th and the 20th, or every other Friday, because by the second week the planner and your checking account are looking at different weeks.
          </P>
          <P>
            I get paid every two weeks, and the money typically lands on Tuesday. So my budget starts on payday, not on the 1st.
          </P>
          <P>
            So the fix is not a better planner. It is a different first line. Start with the paycheck, then ask what that paycheck has to cover before the next one lands. Every bill belongs to a paycheck. Once you know which one, "can I afford this?" turns into "can this paycheck afford this?" and the second question has an actual answer.
          </P>
        </Section>
        <Section heading="Step 1: Map every bill to the paycheck that covers it">
          <P>
            Write down every bill that has a due date. The rent or the mortgage, the electric, the phone, the insurance, the car payment, the minimum on the cards, the subscriptions, the school things. Put the day it is due next to each one, then write down the paycheck you plan to pay it from.
          </P>
          <P>
            Two rules hold this step together. A bill goes with the paycheck that lands before the due date, with a little room to spare, not the one that lands on the due date itself. I keep at least 15 days of cushion before a due date. My Toyota payment is due on the 22nd and is assigned to my first paycheck.
          </P>
          <P>
            The other rule: if one paycheck is carrying more than its share of the month, deal with it before the month starts. Once a due date has passed, there is nothing to do but pay the late fee. Before it, you can still call about a due date, or move a bill to the other paycheck on purpose instead of by accident.
          </P>
          <P>
            When every bill has a paycheck, the second paycheck gets the bills that land after it. Then whatever is left in a paycheck after its bills is the money the next two weeks runs on. Make that number plain on the calendar instead of guessing at it somewhere around the 17th.
          </P>
        </Section>
        <Section heading="Step 2: One calendar with every due date">
          <P>
            This is the step that makes the first one work. One calendar. One place. Every due date on it.
          </P>
          <P>
            Not the bill app, not the bank's automatic payments, not the back of an envelope in the junk drawer. The bank knows when it sends money. It does not know when the money arrived. One calendar fixes that.
          </P>
          <P>
            And a monthly budget planner is only as good as the dates you give it. Three bills landing in the same week is a fact you cannot see in a stack of statements. Put them on one calendar and it is right there in front of you, and you can do something about it the week before instead of the day of.
          </P>
          <P>
            Mine is a digital monthly calendar on my computer. I put the bill on the date it is due, and I put the paycheck on the date it lands. Two things on one calendar, and the month stops hiding from me. Any due date that falls on a weekend gets looked at a few days early, so nobody is paying the water bill on a Saturday night, tapping a phone, hoping it went through.
          </P>
        </Section>
        <Section heading="Step 3: The weekly check-in">
          <P>
            The calendar only works if somebody looks at it. Mine gets looked at once a week, on Saturday morning, with coffee, my bank account and my budget open. It takes ten to twenty minutes.
          </P>
          <P>
            Ten to twenty minutes, not an hour. Set a timer if you do not trust yourself.
          </P>
          <P>What the check-in is for:</P>
          <Bullets
            items={[
              "Read the next seven days off the calendar. Every bill, every paycheck.",
              "Confirm the paycheck that was supposed to land, landed.",
              "Look for a bill that needs to move to the other paycheck before its due date.",
              "Write the next paycheck date on the calendar so next week has something to read.",
            ]}
          />
          <P>
            That is the whole check-in. It catches the two things that actually go wrong: a bill you forgot, and a paycheck that came in different from the one you planned on. Both are cheaper to find a week early than on the due date.
          </P>
          <P>
            If you miss a week, you sit down and read the calendar. A missed check-in does not undo a month. It just means this week's check-in is the one that matters.
          </P>
        </Section>
        <Section heading="The Bill Calendar + Budget Kit">
          <P>
            If you would rather not build this in a notebook, the Bill Calendar +
            Budget Kit is $4.99 on Beacons:{" "}
            <KitLink href={KIT_URL}>
              https://shop.beacons.ai/clevermom/34ef6da5-792a-4d51-a717-0991cd5aff64
            </KitLink>
            . It is the fillable companion to The Money Binder.
          </P>
          <P>
            The pages are clean and simple, jewel green and gold on cream. The whole month is at a glance, each bill is assigned to a paycheck, and I can update it from my phone or my computer.
          </P>
        </Section>
        {/* Closing: copy-doc marker, rendered unheaded like the other essays. */}
        <P>
          A bill calendar will not fix your money. Nothing on a page does that. What it does is tell you the truth a few days early, while you can still do something about it. That is the reason I still keep mine.
        </P>
        <P>
          Start with one paycheck. Get one payday mapped to its bills. That is the first line, and the rest of the month lines up behind it.
        </P>
        <P>
          One paycheck, one calendar, ten to twenty minutes. If you do nothing else this week, write the next paycheck date at the top of a blank page and put the bills that land before the following one under it. That page is the whole start.
        </P>
      </JournalArticle>
      <EmailSignup />
    </main>
  );
}
