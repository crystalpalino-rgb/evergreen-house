import { useEffect, useRef } from "react";
import { claimOnce, pushEvent } from "~/lib/analytics";

/**
 * The January Reset checklist capture slot (owner, 2026-12-07).
 *
 * One component, two placements: the January Reset post
 * (/blog/the-january-reset-room-by-room-checklist) and the January Reset page
 * (/seasonal). It now runs Crystal's Kit form (owner, 2026-12-09, decision 94:
 * Kit is the email system of record for the January Reset capture). The form
 * name is "Evergreen House January Reset", form ID 10310415.
 *
 * Our heading and our one line stay around the embed so the slot still reads as
 * part of the site; the embed itself is Kit's and is not restyled.
 *
 * Analytics: the subscribe happens inside Kit's iframe, so this page cannot
 * observe a conversion. The old `checklist_signup` event fired on the site's own
 * form submit and is gone with that form - firing it here would report a signup
 * that never happened. What we can honestly observe is that the slot was shown,
 * so this fires `checklist_signup_view` once per page view. Signup conversions
 * now live in Kit, not GA4.
 */

/** The slot's view event in GA4. Conversions live in Kit. */
export const CHECKLIST_SIGNUP_VIEW_EVENT = "checklist_signup_view";

/** Which checklist was shown, so a second slot later stays separable. */
const CHECKLIST_ID = "january-reset-checklist";

/** The slot's heading, in our voice, above Kit's embed. */
const CHECKLIST_HEADING = "The January Reset Checklist";

/** The one line under the heading. Kit confirms the email, then hands over the PDF. */
const CHECKLIST_LINE =
  "Join the list and the room-by-room checklist arrives in your inbox.";

/** Kit's JavaScript embed, exactly as supplied: form 10310415. */
const KIT_SCRIPT_UID = "c295853e4c";
const KIT_SCRIPT_SRC = "https://crystal-costa.kit.com/c295853e4c/index.js";

/** Kit's share URL - the fallback when the embed cannot load. */
const KIT_SHARE_URL = "https://crystal-costa.kit.com/c295853e4c";

export function ChecklistSignup() {
  const embedRef = useRef<HTMLDivElement | null>(null);

  // One view event per page view of the slot (StrictMode and remounts deduped).
  useEffect(() => {
    if (!claimOnce(`checklist-signup-view|${CHECKLIST_ID}`, 1500)) return;
    pushEvent(CHECKLIST_SIGNUP_VIEW_EVENT, { checklist_id: CHECKLIST_ID });
  }, []);

  // Kit's script tag, added on the client so it never blocks the page and never
  // runs twice. A blocked or slow script leaves the fallback link below.
  useEffect(() => {
    const mount = embedRef.current;
    if (!mount) return;
    if (mount.querySelector(`script[data-uid="${KIT_SCRIPT_UID}"]`)) return;
    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-uid", KIT_SCRIPT_UID);
    script.src = KIT_SCRIPT_SRC;
    mount.appendChild(script);
  }, []);

  return (
    <section id="checklist" className="bg-beige/15 py-8 sm:py-10">
      <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
        <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
          {CHECKLIST_HEADING}
        </h2>
        <p className="mt-2.5 text-sm text-warm-gray sm:text-base">
          {CHECKLIST_LINE}
        </p>
        {/* Kit renders its own form and iframe in here. Left unstyled on
            purpose: the wrapper only keeps it inside the column. */}
        <div ref={embedRef} className="mt-6 w-full max-w-full" />
        <p className="mt-4 text-xs text-warm-gray/70">
          Form not showing?{" "}
          <a
            href={KIT_SHARE_URL}
            className="underline decoration-beige underline-offset-2 hover:text-warm-dark"
          >
            Open the signup form
          </a>
          .
        </p>
      </div>
    </section>
  );
}
