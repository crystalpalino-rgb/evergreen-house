import { createFileRoute } from "@tanstack/react-router";

import {
  ListCompanionPost,
  listCompanionHead,
  type CompanionManifestItem,
  type CompanionPost,
} from "~/components/ListCompanionPost";
import { SELF_CARE_GIFTS_LIST } from "~/lib/storefront-lists";
import postData from "~/data/valentine-posts/self-care-gifts-for-her.json";
import listManifest from "~/data/self-care-gifts/list-manifest.json";

/**
 * Blog post: "Self-Care Gifts for Her: Eleven Pieces for an Evening Bath",
 * the companion post to /self-care-gifts. The body is the approved draft in
 * /home/team/shared/curation/valentine-2026-11-27/self-care-gifts-post-draft.md,
 * parsed verbatim into src/data/valentine-posts/self-care-gifts-for-her.json.
 */

const post = postData as unknown as CompanionPost;

export const Route = createFileRoute("/blog/self-care-gifts-for-her")({
  head: () => listCompanionHead(post),
  component: SelfCareGiftsPost,
});

function SelfCareGiftsPost() {
  return (
    <ListCompanionPost
      post={post}
      manifest={listManifest as unknown as { items: CompanionManifestItem[] }}
      list={SELF_CARE_GIFTS_LIST}
      guideLabel="the self-care edit"
    />
  );
}
