import { createFileRoute } from "@tanstack/react-router";

import {
  EditCompanionPost,
  editPostHead,
  type EditPost,
} from "~/components/EditCompanionPost";
import postData from "~/data/edit-posts/kitchen-organization-ideas.json";

/**
 * Blog post: "Kitchen Organization Ideas: Eleven Pieces That Give Every Cabinet a System",
 * the owner's companion post to the live Kitchen Organization edit.
 *
 * The body is her draft in /home/team/shared/uploads/kitchen-organization-companion-post-DRAFT.md,
 * parsed verbatim into src/data/edit-posts/kitchen-organization-ideas.json. Figures she
 * printed are printed as she wrote them; the ones she deferred to the edit page
 * are read from the edit's own card data.
 */

const post = postData as unknown as EditPost;

export const Route = createFileRoute("/blog/kitchen-organization-ideas")({
  head: () => editPostHead(post),
  component: KitchenOrganizationPost,
});

function KitchenOrganizationPost() {
  return <EditCompanionPost post={post} />;
}
