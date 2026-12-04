import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { getNewArrivals } from "@/db/queries/catalog";
import {
  campaign,
  collections,
  craftFeature,
  hero,
  menFeature,
  services,
  type Image as ImageData,
} from "@/lib/catalog";

export default function Home() {
  return (
    <>
      <Hero />
      <Collections />
      <NewArrivals />
      <Campaign />
      <Feature {...menFeature} />
      <Feature {...craftFeature} reverse />
      <Services />
      <Newsletter />
    </>
  );
}

/* ---------------------------------------------------------------------------
   Hero: full-bleed campaign imagery, one frame on mobile, a diptych from md.
   ------------------------------------------------------------------------ */
function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative grid h-[calc(100svh-var(--spacing-header)-2rem)] max-h-[60rem] min-h-[34rem] overflow-hidden bg-ink text-paper md:grid-cols-2 lg:h-[calc(100svh-var(--spacing-header-lg)-var(--spacing-header-nav)-2rem)]"
    >
      {hero.images.map((image, i) => (
        <div key={image.src} className={`relative ${i > 0 ? "hidden md:block" : ""}`}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            preload={i === 0}
            loading={i === 0 ? undefined : "eager"}
            quality={75}
            className="object-cover object-[50%_30%]"
          />
        </div>
      ))}
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 container-site flex flex-col items-center pb-block text-center md:pb-section">
        <p className="eyebrow">{hero.kicker}</p>
        <h1 id="hero-title" className="heading-display mt-4 max-w-4xl">
          {hero.title}
        </h1>
        <p className="mt-4 max-w-md text-body text-paper/85 md:text-lead">{hero.body}</p>
        <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <Link href={hero.primary.href} className="btn btn-inverse w-full sm:w-auto">
            {hero.primary.label}
          </Link>
          <Link
            href={hero.secondary.href}
            className="btn w-full border-paper text-paper hover:bg-paper hover:text-ink sm:w-auto"
          >
            {hero.secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Collections: four tall editorial tiles, 2-up on mobile, 4-up on desktop.
   ------------------------------------------------------------------------ */
function Collections() {
  return (
    <section aria-labelledby="collections-title" className="section container-site">
      <SectionHeading kicker="Explore" title="The collections" id="collections-title" />
      <ul className="mt-block grid grid-cols-2 gap-x-1 gap-y-8 md:gap-x-2 lg:grid-cols-4">
        {collections.map((collection) => (
          <li key={collection.slug}>
            <Link href={collection.href} className="group block">
              <div className="relative aspect-editorial overflow-hidden bg-surface">
                <Image
                  src={collection.image.src}
                  alt={collection.image.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-4 text-caption uppercase text-muted">{collection.kicker}</p>
              <p className="mt-1 flex items-center gap-2 font-display text-title">
                {collection.title}
                <span
                  aria-hidden
                  className="font-sans text-body transition-transform duration-300 ease-luxe group-hover:translate-x-1"
                >
                  →
                </span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   New arrivals: the design system's product grid.
   ------------------------------------------------------------------------ */
async function NewArrivals() {
  const newArrivals = await getNewArrivals();

  return (
    <section aria-labelledby="new-arrivals-title" className="section container-site hairline-t">
      <div className="flex items-end justify-between gap-4">
        <SectionHeading kicker="Just in" title="New arrivals" id="new-arrivals-title" ui />
        <Link href="/new-in" className="link eyebrow shrink-0">
          View all
        </Link>
      </div>
      <ul className="product-grid mt-block">
        {newArrivals.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Campaign: a single full-bleed image with centred copy.
   ------------------------------------------------------------------------ */
function Campaign() {
  return (
    <section
      aria-labelledby="campaign-title"
      className="relative flex h-[80svh] max-h-[56rem] min-h-[30rem] items-center justify-center overflow-hidden bg-ink text-paper"
    >
      <Image
        src={campaign.image.src}
        alt={campaign.image.alt}
        fill
        sizes="100vw"
        className="object-cover object-[50%_55%]"
      />
      <div aria-hidden className="absolute inset-0 bg-black/35" />
      <div className="relative container-site flex flex-col items-center text-center">
        <p className="eyebrow">{campaign.kicker}</p>
        <h2 id="campaign-title" className="heading-display mt-4 max-w-3xl">
          {campaign.title}
        </h2>
        <Link href={campaign.cta.href} className="btn btn-inverse mt-8">
          {campaign.cta.label}
        </Link>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Feature: editorial split (image + story). `reverse` puts the image right.
   ------------------------------------------------------------------------ */
function Feature({
  kicker,
  title,
  body,
  cta,
  image,
  reverse = false,
}: {
  kicker: string;
  title: string;
  body: string;
  cta: { label: string; href: string };
  image: ImageData;
  reverse?: boolean;
}) {
  return (
    <section className={`split ${reverse ? "" : "hairline-b"}`}>
      <div className={`media-editorial ${reverse ? "md:order-2" : ""}`}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="stack justify-center px-gutter pb-section md:py-section md:px-section">
        <p className="eyebrow text-muted">{kicker}</p>
        <h2 className="heading-section max-w-md">{title}</h2>
        <p className="max-w-md text-lead text-muted">{body}</p>
        <div>
          <Link href={cta.href} className="btn btn-secondary">
            {cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Services: client-service promises above the footer.
   ------------------------------------------------------------------------ */
function Services() {
  return (
    <section aria-labelledby="services-title" className="section container-site hairline-t">
      <h2 id="services-title" className="sr-only">
        Atelier services
      </h2>
      <ul className="grid gap-block sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <li key={service.title} className="stack gap-2 text-center sm:text-left">
            <p className="eyebrow">{service.title}</p>
            <p className="text-body-sm text-muted">{service.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------------------
   Newsletter
   ------------------------------------------------------------------------ */
function Newsletter() {
  return (
    <section aria-labelledby="newsletter-title" className="section hairline-t">
      <div className="container-reading flex flex-col items-center text-center">
        <p className="eyebrow text-muted">Newsletter</p>
        <h2 id="newsletter-title" className="heading-section mt-4">
          Letters from the Atelier
        </h2>
        <p className="mt-4 text-body text-muted">
          New collections, private appointments and stories from the workshop, a few
          times a season.
        </p>
        <div className="mt-8 w-full max-w-lg text-left">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}

function SectionHeading({
  kicker,
  title,
  id,
  ui = false,
}: {
  kicker: string;
  title: string;
  id: string;
  ui?: boolean;
}) {
  return (
    <div className="stack gap-2">
      <p className="eyebrow text-muted">{kicker}</p>
      <h2 id={id} className={ui ? "heading-ui" : "heading-section"}>
        {title}
      </h2>
    </div>
  );
}
