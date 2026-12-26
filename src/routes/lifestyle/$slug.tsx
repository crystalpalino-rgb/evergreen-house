import { createFileRoute } from "@tanstack/react-router";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { generateStaticMetadata } from "~/lib/seo";
import { sql } from "~/db";

const lifestyleMappings: Record<string, { label: string; rooms: string[] }> = {
  "small-spaces": { label: "Small Space Living", rooms: ["living-room", "bedroom", "kitchen", "bathroom", "entryway"] },
  organization: { label: "Organization", rooms: ["storage", "kitchen", "laundry", "office"] },
  hosting: { label: "Hosting", rooms: ["kitchen", "dining-room", "living-room", "patio"] },
  "work-from-home": { label: "Work From Home", rooms: ["office", "living-room", "bedroom"] },
};

interface ProductItem { id: number; name: string; displayTitle: string | null; cardHook: string | null; seoSlug: string | null; fullName: string; room: string; style: string[]; amazonUrl: string; price: number | null; rating: number | null; editorNote: string | null; imageUrl: string | null; pinterestTitle: string | null; blogCategory: string | null; collection: string | null; isTrending: boolean; }

function mapRow(row: any): ProductItem {
  return { id: row.id, name: row.name, displayTitle: row.display_title ?? null, cardHook: row.card_hook ?? null, seoSlug: row.seo_slug, fullName: row.full_name || row.name, room: row.room, style: typeof row.style === "string" ? JSON.parse(row.style) : row.style || [], amazonUrl: row.amazon_url, price: row.price, rating: row.rating, editorNote: row.editor_note, imageUrl: row.image_url, pinterestTitle: row.pinterest_title, blogCategory: row.blog_category, collection: row.collection, isTrending: row.is_trending ?? false };
}

export const Route = createFileRoute("/lifestyle/$slug")({
  loader: async ({ params }) => {
    const mapping = lifestyleMappings[params.slug];
    if (!mapping) return { products: [] as ProductItem[], label: params.slug, slug: params.slug };
    try {
      const allRows = await Promise.all(mapping.rooms.map((room) => { const db = sql(); return db`SELECT * FROM products WHERE room = ${room} AND is_active = true ORDER BY rating DESC NULLS LAST`; }));
      const seen = new Set<number>();
      const products: ProductItem[] = [];
      for (const rows of allRows) { for (const row of rows as any[]) { if (!seen.has(row.id)) { seen.add(row.id); products.push(mapRow(row)); } } }
      return { products, label: mapping.label, slug: params.slug };
    } catch (err) { console.error("Lifestyle loader error:", err); return { products: [] as ProductItem[], label: mapping.label, slug: params.slug }; }
  },
  head: ({ loaderData }) => {
    const label = loaderData?.label || "Lifestyle";
    const seo = generateStaticMetadata(label, `Curated home finds for ${label.toLowerCase()} - editor-approved picks that work the way you do.`, `/lifestyle/${loaderData?.slug || ""}`);
    /* Retired path (owner decision 2026-12-10): the URL stays live, the page
       carries noindex, follow and it is out of the nav and the footer. */
    return {
      meta: [...seo.meta, { name: "robots", content: "noindex, follow" }],
      links: seo.links,
    };
  },
  component: LifestyleSlugPage,
});

function LifestyleSlugPage() {
  const { products, label, slug } = Route.useLoaderData();
  const themes = [{ href: "/lifestyle/small-spaces", label: "Small Space Living", slug: "small-spaces" }, { href: "/lifestyle/organization", label: "Organization", slug: "organization" }, { href: "/lifestyle/hosting", label: "Hosting", slug: "hosting" }, { href: "/lifestyle/work-from-home", label: "Work From Home", slug: "work-from-home" }];
  const breadcrumbItems = [{ label: "Home", href: "/" }, { label: "Lifestyle", href: "/lifestyle" }, { label }];

  return (
    <>
      <main>
        <Breadcrumbs items={breadcrumbItems} />
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-cream-dark" />
          <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #3d322c 1px, transparent 1px), radial-gradient(circle at 80% 70%, #3d322c 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
            <a href="/lifestyle" className="inline-flex items-center gap-1.5 text-sm text-taupe transition-colors hover:text-terracotta mb-6"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>All Lifestyles</a>
            <h1 className="font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-5xl lg:text-[42px]">{label}</h1>
            <p className="mt-4 text-lg text-warm-gray">{products.length} {products.length === 1 ? "product" : "products"} curated for {label.toLowerCase()}</p>
            <div className="mt-6 flex flex-wrap gap-3">{themes.map((t) => (<a key={t.slug} href={t.href} className={`inline-block rounded-full border px-4 py-2 text-sm font-medium transition-colors ${t.slug === slug ? "bg-terracotta text-white border-terracotta" : "border-beige/50 bg-white/60 text-warm-dark hover:bg-white hover:text-terracotta"}`}>{t.label}</a>))}</div>
          </div>
        </section>
        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {products.length > 0 ? (<><AnalyticsList id={`lifestyle-${slug}`} name={`${label} lifestyle`} items={products}><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => (<ProductCard key={product.id} product={{ ...product, display_title: product.displayTitle, card_hook: product.cardHook } as any} />))}</div></AnalyticsList><div className="mt-8"><AmazonDisclosure /></div></>) : (<div className="py-16 text-center"><p className="text-lg text-warm-gray">No products found for this lifestyle yet.</p><a href="/lifestyle" className="mt-4 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark">Browse all lifestyles →</a></div>)}
          </div>
        </section>
      </main>
    </>
  );
}
