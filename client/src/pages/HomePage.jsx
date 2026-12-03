import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog, useToast } from '../hooks/useContexts';
import { getCategoryId, slugify } from '../utils/formatters';
import ProductCard from '../components/store/ProductCard';
import { ErrorState, ProductCardSkeleton } from '../components/ui/States';
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  TruckIcon,
} from '../components/ui/Icons';
import './HomePage.css';

const TRUST_ITEMS = [
  {
    icon: TruckIcon,
    title: 'Free Express Shipping',
    text: 'Complimentary tracked delivery on orders above ₹999.',
  },
  {
    icon: ShieldIcon,
    title: 'Verified Quality',
    text: 'Every SKU is catalog-checked before leaving dispatch.',
  },
  {
    icon: CheckIcon,
    title: 'Cash on Delivery',
    text: 'Pay comfortably at your doorstep anywhere in India.',
  },
  {
    icon: SparklesIcon,
    title: 'Transparent Support',
    text: 'Easy order tracking and instant status updates.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How do I pay for my EasyMart order?',
    a: 'Cash on Delivery (COD) is active across all supported delivery zones. You can review your complete order breakdown in INR at checkout before confirming.',
  },
  {
    q: 'How fast are orders dispatched?',
    a: 'Confirmed orders enter dispatch promptly. You can track live status updates (Placed, Confirmed, Shipped, Delivered) directly from your Orders dashboard.',
  },
  {
    q: 'Can I cancel an order if my plans change?',
    a: 'Yes. Orders in "Placed" or "Confirmed" status can be cancelled directly from your Order Details page, automatically restoring product inventory.',
  },
  {
    q: 'How are shipping fees calculated?',
    a: 'Orders of ₹999 or above qualify for complimentary express delivery.',
  },
];

const CATEGORY_BACKDROPS = [
  'linear-gradient(135deg, #1b3628 0%, #2d543f 100%)',
  'linear-gradient(135deg, #27343d 0%, #445a68 100%)',
  'linear-gradient(135deg, #3b2d26 0%, #664d42 100%)',
  'linear-gradient(135deg, #2b3822 0%, #4e6340 100%)',
];

export default function HomePage() {
  const { products, categories, loading, error, refreshCatalog } = useCatalog();
  const { showToast } = useToast();
  const [openFaq, setOpenFaq] = useState(0);
  const [emailInput, setEmailInput] = useState('');

  const featuredProducts = useMemo(() => products.slice(0, 6), [products]);
  const newestProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 6);
  }, [products]);

  const marqueeWords = useMemo(() => {
    const names = categories.map((c) => c.name);
    const list = names.length > 0 ? names : ['Electronics', 'Kitchen', 'Clothing', 'Living', 'Essentials'];
    return [...list, ...list, ...list, ...list];
  }, [categories]);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    showToast(
      'Newsletter API is not yet configured on the backend server (logged in API gaps).',
      'info',
      'Newsletter notice'
    );
    setEmailInput('');
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="em-hero">
        <div className="em-hero-grid-lines" />
        <div className="em-hero-inner">
          <div className="em-hero-copy">
            <span className="em-eyebrow em-eyebrow-light">Curated Multi-Category Store</span>
            <h1 className="em-hero-h1">Everyday Objects, Elevated.</h1>
            <p className="em-hero-sub">
              From smart electronics and kitchen essentials to timeless apparel—thoughtfully
              curated products priced transparently in INR.
            </p>
            <div className="em-hero-ctas">
              <Link to="/shop" className="em-btn em-btn-cream">
                Shop collection
              </Link>
              <Link
                to="/shop?sort=newest"
                className="em-link-underline"
                style={{ color: '#faf9f1', borderBottomColor: 'rgba(250, 249, 241, 0.4)' }}
              >
                <span>Browse new arrivals</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>

          <div className="em-hero-issue">
            <div className="em-hero-issue-num">N&ordm; 04</div>
            <div
              style={{
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.18em',
                color: '#d0dcc6',
                marginTop: '6px',
              }}
            >
              EasyMart Catalog
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Marquee */}
      <div className="em-marquee-band" aria-hidden="true">
        <div className="em-marquee-track">
          {marqueeWords.map((word, idx) => (
            <span key={`${word}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '44px' }}>
              <span>{word}</span>
              <span style={{ fontSize: '10px', opacity: 0.45 }}>•</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. Trust Highlights Strip */}
      <section className="em-section-cream">
        <div className="em-trust-grid">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="em-trust-cell">
                <span className="em-trust-icon">
                  <Icon size={18} />
                </span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px' }}>{item.title}</h3>
                <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Promotional Editorial Banners */}
      <section className="em-section em-section-ground">
        <div className="em-container em-promo-grid">
          <div
            className="em-promo-card"
            style={{ background: 'linear-gradient(155deg, #16281f 0%, #2b4c3b 100%)' }}
          >
            <span className="em-eyebrow em-eyebrow-light" style={{ marginBottom: '10px' }}>
              Flagship Tech
            </span>
            <h3>Devices built for daily momentum.</h3>
            <p style={{ color: '#d0dcc6', fontSize: '14px', marginBottom: '20px', maxWidth: '340px' }}>
              Explore laptops, audio, and smartphones stocked directly in our live inventory.
            </p>
            <Link to="/shop" className="em-btn em-btn-cream em-btn-sm" style={{ alignSelf: 'flex-start' }}>
              Explore catalog
            </Link>
          </div>

          <div
            className="em-promo-card"
            style={{ background: 'linear-gradient(155deg, #27322c 0%, #44594e 100%)' }}
          >
            <span className="em-eyebrow em-eyebrow-light" style={{ marginBottom: '10px' }}>
              Home & Kitchen
            </span>
            <h3>Form meets daily kitchen utility.</h3>
            <p style={{ color: '#d0dcc6', fontSize: '14px', marginBottom: '20px', maxWidth: '340px' }}>
              Cookware, living goods, and wardrobe essentials curated for calm spaces.
            </p>
            <Link to="/shop?inStock=true" className="em-btn em-btn-cream em-btn-sm" style={{ alignSelf: 'flex-start' }}>
              View in stock
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Brand Philosophy & Metrics */}
      <section className="em-section">
        <div className="em-container">
          <div className="em-split-2">
            <div>
              <span className="em-eyebrow">Why EasyMart</span>
              <h2 className="em-section-h2">Thoughtful curation over cluttered aisles.</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '16px', lineHeight: 1.7 }}>
                EasyMart brings together dependable consumer electronics, kitchenware, and daily
                fashion under one straightforward storefront. No inflated discount gimmicks—just
                clear INR pricing, real stock counts, and dependable Cash on Delivery fulfillment.
              </p>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                EasyMart Catalog Standard · India
              </p>
            </div>
          </div>

          <div className="em-numbers-grid">
            <div className="em-number-card">
              <div className="em-number-val tabular">{products.length || '—'}</div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Active Store Products</div>
            </div>
            <div className="em-number-card">
              <div className="em-number-val tabular">{categories.length || '—'}</div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Curated Categories</div>
            </div>
            <div className="em-number-card">
              <div className="em-number-val tabular">₹999</div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Free Express Shipping Above</div>
            </div>
            <div className="em-number-card">
              <div className="em-number-val tabular">COD</div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Nationwide Pay at Doorstep</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Products Grid */}
      <section className="em-section em-section-cream">
        <div className="em-container">
          <div className="em-section-header">
            <div>
              <span className="em-eyebrow">Live Catalog</span>
              <h2 className="em-section-h2">Featured Essentials</h2>
            </div>
            <Link to="/shop" className="em-link-underline">
              <span>View all products</span>
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={refreshCatalog} />
          ) : loading ? (
            <div className="em-product-grid-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="em-product-grid-3">
              {featuredProducts.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  badgeLabel={index === 0 ? 'Featured' : ''}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. 3-Step Promise Section */}
      <section className="em-section em-section-dark">
        <div className="em-container em-split-2">
          <div>
            <span className="em-eyebrow em-eyebrow-light">Our Promise</span>
            <h2 className="em-section-h2" style={{ color: '#faf9f1', maxWidth: '420px' }}>
              Built for clarity from browse to doorstep.
            </h2>
            <p style={{ marginTop: '16px', color: '#d0dcc6', maxWidth: '400px', fontSize: '15px' }}>
              Real-time database stock protection ensures items in your bag are reserved cleanly when
              you place your order.
            </p>
          </div>

          <div>
            <div className="em-promise-row">
              <div className="em-promise-num">01</div>
              <div>
                <h3 style={{ fontSize: '22px', marginBottom: '6px' }}>Verified Inventory</h3>
                <p style={{ color: '#d0dcc6', fontSize: '14px' }}>
                  Product availability and quantities are validated directly against live store stock.
                </p>
              </div>
            </div>
            <div className="em-promise-row">
              <div className="em-promise-num">02</div>
              <div>
                <h3 style={{ fontSize: '22px', marginBottom: '6px' }}>Transactional Order Integrity</h3>
                <p style={{ color: '#d0dcc6', fontSize: '14px' }}>
                  Orders deduct stock and snapshot item pricing cleanly at checkout confirmation.
                </p>
              </div>
            </div>
            <div className="em-promise-row">
              <div className="em-promise-num">03</div>
              <div>
                <h3 style={{ fontSize: '22px', marginBottom: '6px' }}>End-to-End Order Tracking</h3>
                <p style={{ color: '#d0dcc6', fontSize: '14px' }}>
                  Inspect full order breakdowns, manage shipping addresses, or cancel early from My Orders.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Just Landed Horizontal Showcase */}
      {newestProducts.length > 0 && (
        <section className="em-section">
          <div className="em-container">
            <div className="em-section-header">
              <div>
                <span className="em-eyebrow">New Arrivals</span>
                <h2 className="em-section-h2">Just Landed</h2>
              </div>
              <Link to="/shop?sort=newest" className="em-link-underline">
                <span>Sort by newest</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>

            <div className="em-scroll-row">
              {newestProducts.map((product) => (
                <ProductCard key={product._id} product={product} badgeLabel="New" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Quote Spotlight */}
      <section className="em-section em-section-cream" style={{ textAlign: 'center' }}>
        <div className="em-container" style={{ maxWidth: '760px' }}>
          <div style={{ display: 'inline-flex', gap: '4px', color: 'var(--accent)', marginBottom: '20px' }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} size={14} />
            ))}
          </div>
          <blockquote
            style={{
              margin: 0,
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontSize: 'clamp(24px, 3vw, 32px)',
              lineHeight: 1.32,
              color: 'var(--text-primary)',
            }}
          >
            &ldquo;Clean interface, honest pricing in rupees, and my kitchen appliance order arrived
            exactly as tracked with Cash on Delivery.&rdquo;
          </blockquote>
          <p style={{ marginTop: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            EasyMart Customer Experience
          </p>
        </div>
      </section>

      {/* 10. Shop by Category Bento Grid */}
      {categories.length > 0 && (
        <section className="em-section">
          <div className="em-container">
            <div className="em-section-header">
              <div>
                <span className="em-eyebrow">Departments</span>
                <h2 className="em-section-h2">Shop by Category</h2>
              </div>
              <Link to="/shop" className="em-link-underline">
                <span>All products</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>

            <div className="em-bento-grid">
              {categories.map((cat, idx) => {
                const count = products.filter((p) => getCategoryId(p) === cat._id).length;
                return (
                  <Link
                    key={cat._id}
                    to={`/category/${slugify(cat.name) || cat._id}`}
                    className={`em-bento-tile ${idx === 0 && categories.length > 1 ? 'em-bento-tile-wide' : ''}`}
                    style={{ background: CATEGORY_BACKDROPS[idx % CATEGORY_BACKDROPS.length] }}
                  >
                    <div className="em-bento-pill">
                      <span style={{ fontFamily: 'var(--font-serif)', fontSize: '20px' }}>
                        {cat.name}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }} className="tabular">
                        {count} {count === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 11. FAQ Section */}
      <section className="em-section em-section-cream">
        <div className="em-container em-split-2">
          <div>
            <span className="em-eyebrow">Support & FAQ</span>
            <h2 className="em-section-h2">Questions answered clearly.</h2>
            <p style={{ marginTop: '14px', color: 'var(--text-secondary)', maxWidth: '380px' }}>
              Everything you need to know about Cash on Delivery, shipping thresholds, and returns.
            </p>
            <div style={{ marginTop: '20px' }}>
              <span className="em-pill em-pill-success">Support active · Mon–Sat IST</span>
            </div>
          </div>

          <div>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="em-faq-item">
                  <button
                    type="button"
                    className="em-faq-btn"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <span
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                      }}
                    >
                      <ChevronDownIcon size={18} />
                    </span>
                  </button>
                  {isOpen && (
                    <p style={{ paddingBottom: '20px', color: 'var(--text-secondary)', fontSize: '14.5px' }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. Newsletter Card */}
      <section className="em-section">
        <div className="em-container">
          <div className="em-newsletter-card">
            <span className="em-eyebrow em-eyebrow-light">Stay Updated</span>
            <h2
              style={{
                fontSize: 'clamp(32px, 4vw, 50px)',
                color: '#faf9f1',
                marginTop: '12px',
                lineHeight: 1.08,
              }}
            >
              Notes on new arrivals.
            </h2>
            <p style={{ color: '#d0dcc6', maxWidth: '460px', margin: '12px auto 0', fontSize: '14px' }}>
              Get curated updates when fresh electronics, homewares, and seasonal apparel drop.
            </p>
            <form onSubmit={handleNewsletter} className="em-newsletter-form">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email for newsletter"
              />
              <button
                type="submit"
                className="em-btn em-btn-sm"
                style={{ background: '#d0dcc6', color: '#16281f' }}
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
