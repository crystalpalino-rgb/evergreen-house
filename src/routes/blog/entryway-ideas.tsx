import { createFileRoute } from "@tanstack/react-router";

import {
  EditCompanionPost,
  editPostHead,
  type EditPost,
} from "~/components/EditCompanionPost";
import postData from "~/data/edit-posts/entryway-ideas.json";

/**
 * Blog post: "Entryway Ideas: Ten Pieces That Turn a Drop Zone Into a System",
 * the owner's companion post to the live Entryway Edit.
 *
 * The body is her draft in /home/team/shared/uploads/entryway-companion-post-DRAFT.md,
 * parsed verbatim into src/data/edit-posts/entryway-ideas.json. Figures she
 * printed are printed as she wrote them; the two she deferred to the edit page
 * are read from the edit's own card data.
 */

const post = postData as unknown as EditPost;

export const Route = createFileRoute("/blog/entryway-ideas")({
  head: () => editPostHead(post),
  component: EntrywayPost,
});

function EntrywayPost() {
  return <EditCompanionPost post={post} />;
}
