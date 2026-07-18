import Image from "next/image";
import Link from "next/link";
import { ProductCatalogue } from "@/components/product-catalogue";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Skincare, born in Sikkim</p>
          <h1>Mountain-born moisture for every day.</h1>
          <p className="hero-lede">One considered formula. Three sizes for the way you live.</p>
          <div className="hero-actions">
            <Link className="button" href="#shop">Shop the collection</Link>
            <Link className="text-link" href="#story">Discover our origin <span aria-hidden="true">↗</span></Link>
          </div>
          <p className="hero-price">From ₹500 <span>· GST included</span></p>
        </div>
        <div className="hero-image">
          <Image
            src="/images/yuva-collection.jpg"
            alt="Yuva moisturizer collection in 250, 500 and 750 ml bottles"
            fill
            priority
            sizes="(max-width: 850px) 100vw, 55vw"
          />
          <div className="hero-image-note"><span>01</span><p>Organic Moisturizer<br /><small>250 · 500 · 750 ml</small></p></div>
        </div>
      </section>

      <div className="trust-row" aria-label="Store promises">
        <div><span aria-hidden="true">✦</span><p><strong>Sikkim rooted</strong><small>A Himalayan point of view</small></p></div>
        <div><span aria-hidden="true">○</span><p><strong>Considered care</strong><small>Made for the everyday</small></p></div>
        <div><span aria-hidden="true">↗</span><p><strong>Free delivery</strong><small>Across serviceable India</small></p></div>
        <div><span aria-hidden="true">₹</span><p><strong>Pay on arrival</strong><small>Cash on delivery</small></p></div>
      </div>

      <section className="section collection-section" id="shop">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2>Your ritual,<br />your size.</h2>
          </div>
          <p>A daily moisturizer in three generous formats. Choose one, or build a ritual for home and away.</p>
        </div>
        <ProductCatalogue />
        <p className="collection-note"><span aria-hidden="true">↳</span> Complimentary delivery · Cash on delivery · Maximum five of each size</p>
      </section>

      <section className="story" id="story" aria-labelledby="story-title">
        <Image className="story-image" src="/images/sikkim-himalayas.webp" alt="Misty forested Himalayan mountains in Sikkim at sunrise" fill sizes="100vw" />
        <div className="story-shade" />
        <div className="story-copy">
          <p className="eyebrow">27.3° N · Sikkim, India</p>
          <h2 id="story-title">A quieter way<br />to care.</h2>
          <p>Yuva begins in Sikkim—where mist, mountains and forests shape a slower rhythm. We bring that restraint to skincare: fewer distractions, more intention.</p>
          <Link className="story-link" href="#principles">Our principles <span aria-hidden="true">→</span></Link>
        </div>
        <p className="story-caption">Eastern Himalayas<br />First light</p>
      </section>

      <section className="section principles" id="principles">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">The Yuva standard</p>
            <h2>Nothing hidden.<br />Nothing hurried.</h2>
          </div>
          <p>Premium skincare should earn trust. We share what is ready and keep every claim behind evidence.</p>
        </div>
        <div className="principle-grid">
          <article className="principle"><span>01</span><h3>Clear labels</h3><p>A complete, manufacturer-approved ingredient list before commercial fulfilment.</p></article>
          <article className="principle"><span>02</span><h3>Evidence first</h3><p>Certification and clinical claims appear only when their documentation is verified.</p></article>
          <article className="principle"><span>03</span><h3>Purposeful care</h3><p>One focused moisturizer, designed to make the daily ritual feel uncomplicated.</p></article>
        </div>
      </section>

      <section className="ritual-section" aria-labelledby="ritual-title">
        <div className="ritual-visual">
          <Image src="/images/yuva-250ml.jpg" alt="Yuva 250 ml organic moisturizer with aloe" fill sizes="(max-width: 850px) 100vw, 50vw" />
        </div>
        <div className="ritual-copy">
          <p className="eyebrow">Your daily ritual</p>
          <h2 id="ritual-title">Simple by design.</h2>
          <ol>
            <li><span>01</span><p><strong>Start clean</strong><small>Use on freshly cleansed skin.</small></p></li>
            <li><span>02</span><p><strong>Take what you need</strong><small>Massage gently across face and neck.</small></p></li>
            <li><span>03</span><p><strong>Return daily</strong><small>Make consistency the ritual.</small></p></li>
          </ol>
          <p className="formula-note">Final usage directions will follow the manufacturer-approved label.</p>
        </div>
      </section>

      <section className="section launch-note" id="reviews">
        <p className="eyebrow">A new beginning</p>
        <blockquote>“The first chapter of Yuva should be written by the people who use it.”</blockquote>
        <p>We are newly launched. Verified-purchase stories will live here as they arrive—never invented, never edited into perfection.</p>
      </section>

      <section className="section faq-section" id="faq">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">Need to know</p>
            <h2>Considered answers.</h2>
          </div>
          <p>Still curious? <a href="mailto:dharmesh.manglani.iitr@gmail.com">Write to us</a> and we’ll help.</p>
        </div>
        <div className="faq-list">
          <details><summary><span>Where does Yuva deliver?</span><span aria-hidden="true">+</span></summary><p>Across serviceable PIN codes in India, with complimentary delivery on every order.</p></details>
          <details><summary><span>How can I pay?</span><span aria-hidden="true">+</span></summary><p>Cash on delivery is available in this first release.</p></details>
          <details><summary><span>How many bottles can I order?</span><span aria-hidden="true">+</span></summary><p>Up to five bottles of each size in one order.</p></details>
          <details><summary><span>How do I track my order?</span><span aria-hidden="true">+</span></summary><p>Use your order number with the email or phone entered at checkout.</p></details>
        </div>
      </section>
    </>
  );
}
