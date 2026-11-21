import { FeatureIcon } from "./FeatureIcon";
import { FEATURE_GROUPS, TOTAL_CARDS_COUNT } from "../data";
import { OpsPressable } from "@simplishelf/opscards";

interface IntroductionProps {
  onExploreProducts: () => void;
}

export function Introduction({ onExploreProducts }: IntroductionProps): JSX.Element {
  return (
    <section className="introduction-page" aria-labelledby="introduction-title">
      <div className="introduction-hero">
        <div className="introduction-copy">
          <div className="introduction-eyebrow">
            <span className="introduction-eyebrow-dot" aria-hidden="true" />
            OPSCARDS / GETTING STARTED
          </div>
          <h1 id="introduction-title">
            Your data.
            <span>Ready-made UI.</span>
          </h1>
          <p>
            Explore typed React components for real operational workflows. Pass in your data;
            OpsCards brings the layout, responsive behavior, and interaction points.
          </p>
          <OpsPressable type="button" className="introduction-cta" onClick={onExploreProducts}>
            <FeatureIcon name="tag" size={17} />
            <span>Explore Product &amp; Packaging</span>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </OpsPressable>
          <div className="introduction-meta">
            <span>{TOTAL_CARDS_COUNT} components</span>
            <span className="introduction-meta-divider" aria-hidden="true">/</span>
            <span>{FEATURE_GROUPS.length} feature modules</span>
          </div>
        </div>

        <aside className="introduction-spotlight" aria-label="Product and Packaging module preview">
          <div className="introduction-spotlight-header">
            <span className="introduction-spotlight-icon">
              <FeatureIcon name="tag" size={17} />
            </span>
            <div>
              <span className="introduction-spotlight-label">START HERE</span>
              <strong>Product &amp; Packaging</strong>
            </div>
            <span className="introduction-spotlight-count">14 CARDS</span>
          </div>

          <div className="introduction-product-image">
            <img src="/products/quilted-jacket.jpg" alt="Thermal shell jacket product preview" />
            <span className="introduction-discount-pill">15% OFF</span>
          </div>

          <div className="introduction-product-details">
            <span className="introduction-product-brand">ARC-OPS APPAREL</span>
            <strong>Thermal Shell Heavyweight Parka</strong>
            <div className="introduction-product-meta">
              <span>$245.00</span>
              <span>SKU ARC-TS-089-BLK</span>
            </div>
          </div>

          <div className="introduction-capability-chips" aria-label="Product module examples">
            <span>Image galleries</span>
            <span>SKU variants</span>
            <span>Product cards</span>
          </div>
        </aside>
      </div>

      <div className="introduction-steps" aria-label="How to use the component catalog">
        <article className="introduction-step">
          <span className="introduction-step-number">01</span>
          <div>
            <h2>Bring your data</h2>
            <p>Each component documents the fields it needs and the props it accepts.</p>
          </div>
        </article>
        <article className="introduction-step">
          <span className="introduction-step-number">02</span>
          <div>
            <h2>Preview the workflow</h2>
            <p>Switch between live previews, React examples, APIs, and device sizes.</p>
          </div>
        </article>
        <article className="introduction-step">
          <span className="introduction-step-number">03</span>
          <div>
            <h2>Keep your logic</h2>
            <p>Callbacks connect the ready-made UI to your existing app behavior.</p>
          </div>
        </article>
      </div>
    </section>
  );
}
