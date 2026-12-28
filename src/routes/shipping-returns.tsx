import { createFileRoute } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { generateStaticMetadata } from "~/lib/seo";

export const Route = createFileRoute("/shipping-returns")({
  head: () => {
    const seo = generateStaticMetadata(
      "Purchases, Shipping and Returns",
      "Evergreen House sells nothing directly. Every purchase is completed on Amazon.com, and Amazon handles prices, shipping, delivery, tracking, returns, exchanges and refunds.",
      "/shipping-returns",
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: ShippingReturnsPage,
});

const linkClass = "text-sage underline hover:text-sage-dark";

function ShippingReturnsPage() {
  return (
    <>
      <Header />
      <main>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Purchases, Shipping and Returns" },
          ]}
        />
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-cream-dark" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, #3d322c 1px, transparent 1px), radial-gradient(circle at 80% 70%, #3d322c 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
                The Fine Print
              </p>
              <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
                Purchases, Shipping and Returns
              </h1>
            </div>
          </div>
        </section>

        <section className="bg-cream py-12 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-8 leading-relaxed text-warm-dark">
              <section>
                <h2 className="font-serif text-xl font-semibold">
                  Where purchases are completed
                </h2>
                <p className="mt-3">
                  Evergreen House sells nothing directly. Every purchase is
                  completed on Amazon.com, through the product links on this
                  site.
                </p>
              </section>

              <section>
                <h2 className="font-serif text-xl font-semibold">
                  Prices, shipping and delivery
                </h2>
                <p className="mt-3">
                  Prices, shipping, delivery and order tracking are set and
                  handled by Amazon, under Amazon's own policies.
                </p>
              </section>

              <section>
                <h2 className="font-serif text-xl font-semibold">
                  Returns, exchanges and refunds
                </h2>
                <p className="mt-3">
                  Returns, exchanges and refunds follow Amazon's return policy
                  for the order.
                </p>
              </section>

              <section>
                <h2 className="font-serif text-xl font-semibold">Questions</h2>
                <p className="mt-3">
                  Questions about a purchase or this site:{" "}
                  <a href="mailto:hello@evergreenhouse.co" className={linkClass}>
                    hello@evergreenhouse.co
                  </a>
                  .
                </p>
              </section>
            </div>

            <div className="mt-12 border-t border-beige/30 pt-6">
              <AmazonDisclosure variant="inline" checked={null} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
