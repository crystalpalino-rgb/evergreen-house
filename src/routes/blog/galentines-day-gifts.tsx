import { createFileRoute } from "@tanstack/react-router";

import {
  ListCompanionPost,
  listCompanionHead,
  type CompanionManifestItem,
  type CompanionPost,
} from "~/components/ListCompanionPost";
import { GALENTINES_DAY_GIFTS_LIST } from "~/lib/storefront-lists";
import postData from "~/data/valentine-posts/galentines-day-gifts.json";
import listManifest from "~/data/galentines-day-gifts/list-manifest.json";

/**
 * Blog post: "Galentine's Day Gifts: Twelve Pieces for a Table of Friends",
 * the companion post to /galentines-day-gifts. The body is the approved draft in
 * /home/team/shared/curation/valentine-2026-11-27/galentines-day-gifts-post-draft.md,
 * parsed verbatim into src/data/valentine-posts/galentines-day-gifts.json.
 */

const post = postData as unknown as CompanionPost;

export const Route = createFileRoute("/blog/galentines-day-gifts")({
  head: () => listCompanionHead(post),
  component: GalentinesDayPost,
});

function GalentinesDayPost() {
  return (
    <ListCompanionPost
      post={post}
      manifest={listManifest as unknown as { items: CompanionManifestItem[] }}
      list={GALENTINES_DAY_GIFTS_LIST}
      guideLabel="the Galentine's edit"
    />
  );
}
