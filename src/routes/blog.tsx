import {
  createFileRoute,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { RelatedPosts } from "~/components/RelatedPosts";

export const Route = createFileRoute("/blog")({
  component: BlogLayout,
});

/**
 * The Journal shell. The related row belongs to the post pages only, so it is
 * decided from the address here rather than added to every post by hand: every
 * post route, hand-authored or from the database, gets it once.
 */
function BlogLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isIndex = pathname === "/blog" || pathname === "/blog/";

  return (
    <>
      <Header />
      <Outlet />
      {!isIndex && <RelatedPosts pathname={pathname} />}
      <Footer />
    </>
  );
}
