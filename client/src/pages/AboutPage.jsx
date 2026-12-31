import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import StorefrontLayout from '../components/StorefrontLayout';

export default function AboutPage() {
  return (
    <StorefrontLayout>
      <section className="bg-charcoal text-white py-5">
        <div className="stryde-container py-4">
          <div className="section-eyebrow text-lime">STRYDE Manifesto</div>
          <h1 className="hero-headline mb-3" style={{ maxWidth: 900 }}>
            DESIGNED TO MOVE <span className="text-lime">BEYOND ORDINARY.</span>
          </h1>
          <p className="lead text-white-50" style={{ maxWidth: 620 }}>
            We architect modern footwear combining carbon-grade athletic science with gallery-level minimalist restraint.
          </p>
        </div>
      </section>

      <section className="stryde-section">
        <div className="stryde-container">
          <div className="row g-5 align-items-center mb-5">
            <div className="col-lg-6">
              <img src="/images/editorial-campaign.jpg" alt="STRYDE Studio" className="w-100" />
            </div>
            <div className="col-lg-6">
              <div className="section-eyebrow">01 / Craft &amp; Form</div>
              <h2 className="section-title mb-3">Obsessive Silhouette Engineering</h2>
              <p className="text-graphite" style={{ lineHeight: 1.75 }}>
                From sculpted EVA recovery slides to carbon-plated marathon racers and Blake-stitched leather oxfords, every STRYDE release shares a singular design DNA: monochrome confidence punctuated by selective electric lime utility accents.
              </p>
              <Link to="/shop" className="btn-stryde btn-dark mt-2">
                Explore The Archive <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="row g-4">
            {[
              ['96+', 'Unique silhouettes spanning 11 specialized footwear categories.'],
              ['UK 1–11', 'Real-time size-specific inventory verified at checkout.'],
              ['0.0%', 'Compromise between visual restraint and all-day cushioning.'],
            ].map(([stat, desc]) => (
              <div key={stat} className="col-md-4">
                <div className="p-4 bg-white border h-100">
                  <div className="font-display fw-bold" style={{ fontSize: '2.6rem' }}>{stat}</div>
                  <p className="text-graphite mb-0 mt-2">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
