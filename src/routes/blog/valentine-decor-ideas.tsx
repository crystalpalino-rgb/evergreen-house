import { createFileRoute } from "@tanstack/react-router";

import {
  ListCompanionPost,
  listCompanionHead,
  type CompanionManifestItem,
  type CompanionPost,
} from "~/components/ListCompanionPost";
import { VALENTINE_DECOR_LIST } from "~/lib/storefront-lists";
import postData from "~/data/valentine-posts/valentine-decor-ideas.json";
import listManifest from "~/data/valentine-decor/list-manifest.json";

/**
 * Blog post: "Valentine Decor: Eleven Pieces for a Blush and Cream Mantel",
 * the companion post to /valentine-decor. The body is the approved draft in
 * /home/team/shared/curation/valentine-2026-11-27/valentine-decor-post-draft.md,
 * parsed verbatim into src/data/valentine-posts/valentine-decor-ideas.json.
 * Every product fact is read from the list manifest, never retyped here.
 */

const post = postData as unknown as CompanionPost;

export const Route = createFileRoute("/blog/valentine-decor-ideas")({
  head: () => listCompanionHead(post),
  component: ValentineDecorPost,
});

function ValentineDecorPost() {
  return (
    <ListCompanionPost
      post={post}
      manifest={listManifest as unknown as { items: CompanionManifestItem[] }}
      list={VALENTINE_DECOR_LIST}
      guideLabel="the Valentine decor edit"
    />
  );
}
