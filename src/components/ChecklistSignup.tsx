import { EmailSignup } from "~/components/EmailSignup";
import { pushEvent } from "~/lib/analytics";

/**
 * The January Reset checklist capture slot (owner, 2026-12-07).
 *
 * One component, two placements: the January Reset post
 * (/blog/the-january-reset-room-by-room-checklist) and the January Reset page
 * (/seasonal). It is the slot the owner's Kit form lands in.
 *
 * The heading, the one line and the Kit embed all arrive here, in this file,
 * and nowhere else: fill the three constants below and both pages change at
 * once, with no page edit. Until the embed exists the slot renders the site's
 * existing signup, so nothing looks broken and the capture still works.
 *
 * The slot also carries its own GA4 event, `checklist_signup`, so the checklist
 * can be judged on its own conversion rather than disappearing into the
 * site-wide signup. It fires through the one dataLayer push point in
 * src/lib/analytics.ts, only after a real successful subscribe, and the page it
 * fired on travels with it as `page_path`.
 */

/** The checklist's own event name in GA4. */
export const CHECKLIST_SIGNUP_EVENT = "checklist_signup";

/** Which checklist converted, so a second slot later stays separable. */
const CHECKLIST_ID = "january-reset-checklist";

/** The slot's heading. Null keeps the site's existing signup heading. */
const CHECKLIST_HEADING: string | null = null;

/** The one line under the heading. Null keeps the existing signup line. */
const CHECKLIST_LINE: string | null = null;

/**
 * The Kit form embed, as the HTML Kit supplies it (its own script tag and
 * container included). Null renders the site's existing signup instead.
 */
const KIT_EMBED_HTML: string | null = null;

export function ChecklistSignup() {
  if (KIT_EMBED_HTML) {
    return (
      <section id="checklist" className="bg-beige/15 py-8 sm:py-10">
        <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
          <div dangerouslySetInnerHTML={{ __html: KIT_EMBED_HTML }} />
        </div>
      </section>
    );
  }

  return (
    <div id="checklist">
      <EmailSignup
        heading={CHECKLIST_HEADING ?? undefined}
        line={CHECKLIST_LINE ?? undefined}
        onSuccess={() => pushEvent(CHECKLIST_SIGNUP_EVENT, { checklist_id: CHECKLIST_ID })}
      />
    </div>
  );
}
