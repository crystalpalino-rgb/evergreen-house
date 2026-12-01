import { createFileRoute } from "@tanstack/react-router";

import {
  EditCompanionPost,
  editPostHead,
  type EditPost,
} from "~/components/EditCompanionPost";
import postData from "~/data/edit-posts/cozy-bedroom-ideas.json";

/**
 * Blog post: "Cozy Bedroom Ideas: Ten Pieces for a Bed You Want to Fall Into",
 * the owner's companion post to the live Cozy Bedroom edit.
 *
 * The body is her draft in /home/team/shared/uploads/cozy-bedroom-companion-post-DRAFT.md,
 * parsed verbatim into src/data/edit-posts/cozy-bedroom-ideas.json. Figures she
 * printed are printed as she wrote them; the two she deferred to the edit page
 * are read from the edit's own card data.
 */

const post = postData as unknown as EditPost;

export const Route = createFileRoute("/blog/cozy-bedroom-ideas")({
  head: () => editPostHead(post),
  component: CozyBedroomPost,
});

function CozyBedroomPost() {
  return <EditCompanionPost post={post} />;
}
