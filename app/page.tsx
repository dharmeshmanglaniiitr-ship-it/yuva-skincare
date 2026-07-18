import Image from "next/image";
import Link from "next/link";
import { ProductCatalogue } from "@/components/product-catalogue";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Born in Sikkim · Rooted in nature</p>
          <h1>Care that feels close to nature.</h1>
          <p>A thoughtful everyday moisturizer in three generous sizes. Simple care, free India-wide delivery.</p>
          <Link className="button" href="#shop">Shop moisturizer</Link>
        </div>
        <div className="hero-image">
          <Image
            src="/images/yuva-collection.jpg"
            alt="Yuva moisturizer collection in 250, 500 and 750 ml bottles"
            fill
            priority
            sizes="(max-width: 850px) 100vw, 55vw"
          />
        </div>
      </section>

      <div className="trust-row" aria-label="Store promises">
        <div>Nature-led care</div>
        <div>Made for daily use</div>
        <div>Free India delivery</div>
        <div>Cash on delivery</div>
      </div>

      <section className="section" id="shop">
        <div className="section-heading">
          <p className="eyebrow">Choose your size</p>
          <h2>One moisturizer. Three sizes.</h2>
          <p>Prices include GST. Add up to five of each size.</p>
        </div>
        <ProductCatalogue />
      </section>

      <section className="story" id="story">
        <div className="story-image" role="img" aria-label="Layered green Himalayan mountains inspired by Sikkim" />
        <div className="story-copy">
          <p className="eyebrow">Our Sikkim origin</p>
          <h2>Born among the mountains.</h2>
          <p>Yuva takes its point of view from Sikkim: fewer distractions, respect for nature and care in every choice.</p>
          <p>We are building the brand transparently. Certification, clinical and formula claims will only appear after their evidence is verified.</p>
        </div>
      </section>

      <section className="section ingredients" id="ingredients">
        <div className="section-heading">
          <p className="eyebrow">Formula transparency</p>
          <h2>Know what touches your skin.</h2>
          <p>Our complete manufacturer-approved ingredient list will be published here before commercial fulfilment begins.</p>
        </div>
        <div className="ingredient-grid">
          <article className="ingredient"><h3>Clear labels</h3><p>No hidden ingredient story.</p></article>
          <article className="ingredient"><h3>Evidence first</h3><p>Claims follow documentation.</p></article>
          <article className="ingredient"><h3>Mindful choices</h3><p>Every input has a purpose.</p></article>
          <article className="ingredient"><h3>Full INCI</h3><p>Published after final verification.</p></article>
        </div>
      </section>

      <section className="section" id="reviews">
        <div className="section-heading">
          <p className="eyebrow">Customer stories</p>
          <h2>Reviews should be real.</h2>
          <p>Yuva is new, so there are no customer reviews yet. Verified purchase feedback will appear here after launch.</p>
        </div>
        <p className="disclosure">We do not publish invented testimonials.</p>
      </section>

      <section className="section ingredients" id="faq">
        <div className="section-heading">
          <p className="eyebrow">Questions</p>
          <h2>Good to know.</h2>
        </div>
        <div className="faq-list">
          <details><summary>Where does Yuva deliver?</summary><p>Across serviceable PIN codes in India. Delivery is free.</p></details>
          <details><summary>Which payment methods are available?</summary><p>Cash on delivery is available for this first release.</p></details>
          <details><summary>How many bottles can I order?</summary><p>Up to five bottles of each size in one order.</p></details>
          <details><summary>How can I track an order?</summary><p>Use your order number with the email or phone used at checkout.</p></details>
        </div>
      </section>
    </>
  );
}
