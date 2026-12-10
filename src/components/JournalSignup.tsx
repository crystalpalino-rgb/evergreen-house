import { useEffect, useRef } from "react";
import { claimOnce, pushEvent } from "~/lib/analytics";

/**
 * The Journal email capture (owner, 2026-12-10).
 *
 * Crystal built a second Kit form for the Journal: "Evergreen House Journal",
 * form ID 10311856, UID a34852abe4, email required and first name optional,
 * confirmation email on, no download attached. It is wired exactly the way
 * ChecklistSignup wires the January Reset form, including the plain fallback
 * link for the case where scripts are blocked.
 *
 * Our heading and our one line stay around the embed so the slot still reads as
 * part of the site; the embed itself is Kit's and is not restyled.
 *
 * Analytics: the subscribe happens inside Kit's iframe, so this page cannot
 * observe a conversion, and it never pretends to. What it can honestly record
 * is that the slot was shown, so it fires `journal_signup_view` once per page
 * view. Signup conversions live in Kit, not GA4.
 */

/** The slot's view event in GA4. Conversions live in Kit. */
export const JOURNAL_SIGNUP_VIEW_EVENT = "journal_signup_view";

/** Which Journal slot was shown, so a second slot later stays separable. */
const JOURNAL_ID = "journal-index";

/** The slot's heading, in our voice, above Kit's embed. */
const JOURNAL_HEADING = "The Journal by Email";

/** The one line under the heading: what actually arrives. */
const JOURNAL_LINE =
  "New Journal posts, and the finds behind them, arrive in your inbox.";

/** Kit's JavaScript embed, exactly as supplied: form 10311856. */
const KIT_SCRIPT_UID = "a34852abe4";
const KIT_SCRIPT_SRC = "https://crystal-costa.kit.com/a34852abe4/index.js";

/** Kit's share URL - the fallback when the embed cannot load. */
const KIT_SHARE_URL = "https://crystal-costa.kit.com/a34852abe4";

export function JournalSignup() {
  const embedRef = useRef<HTMLDivElement | null>(null);

  // One view event per page view of the slot (StrictMode and remounts deduped).
  useEffect(() => {
    if (!claimOnce(`journal-signup-view|${JOURNAL_ID}`, 1500)) return;
    pushEvent(JOURNAL_SIGNUP_VIEW_EVENT, { journal_id: JOURNAL_ID });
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
    <section id="journal-signup" className="bg-beige/15 py-8 sm:py-10">
      <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
        <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
          {JOURNAL_HEADING}
        </h2>
        <p className="mt-2.5 text-sm text-warm-gray sm:text-base">
          {JOURNAL_LINE}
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
