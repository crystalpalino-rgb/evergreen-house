import { createFileRoute } from "@tanstack/react-router";

import {
  EditCompanionPost,
  editPostHead,
  type EditPost,
} from "~/components/EditCompanionPost";
import postData from "~/data/edit-posts/pantry-reset.json";

/**
 * Blog post: "The Pantry Reset: One Shelf at a Time", by Crystal Costa.
 *
 * Her draft in /home/team/shared/uploads/pantry-reset-draft-2026-12-29.md runs
 * verbatim into src/data/edit-posts/pantry-reset.json, except the shortlist
 * section, which is filled from the merchandiser's live reads in
 * /home/team/shared/content/pantry-reset-shortlist-2026-12-29.json (10 pieces,
 * four groups, read on Amazon on December 29, 2026). The hero is the existing
 * pantry page art.
 *
 * The page is live at its URL now and joins the Journal index on its own day,
 * Wednesday January 13, 2027, through src/lib/blog-schedule.ts.
 */

const post = postData as unknown as EditPost;

export const Route = createFileRoute("/blog/pantry-reset")({
  head: () => editPostHead(post),
  component: PantryResetPost,
});

function PantryResetPost() {
  return <EditCompanionPost post={post} />;
}
