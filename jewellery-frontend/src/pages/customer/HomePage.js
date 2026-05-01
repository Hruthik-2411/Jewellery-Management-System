import React, { useState, useEffect } from 'react';
import { Link }                        from 'react-router-dom';
import { FaShieldAlt, FaStar, FaHeart, FaWhatsapp, FaArrowRight } from 'react-icons/fa';
import { useLanguage }                 from '../../context/LanguageContext';
import API                             from '../../utils/api';
import { buildWhatsAppLink }           from '../../utils/whatsapp';

// Sample product images from Unsplash (free to use)
const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80',
  'https://images.unsplash.com/photo-1601121141461-9d6647bef0a1?w=400&q=80',
  'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&q=80',
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80',
  'https://images.unsplash.com/photo-1573408301185-9519f94816a5?w=400&q=80',
  'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80',
];

export default function HomePage() {
  const { t }                     = useLanguage();
  const [products, setProducts]   = useState([]);
  const [schemes,  setSchemes]    = useState([]);
  const [loading,  setLoading]    = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, sRes] = await Promise.all([
          API.get('/products?limit=6&inStock=true'),
          API.get('/schemes'),
        ]);
        setProducts(pRes.data.data || []);
        setSchemes(sRes.data.data  || []);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div style={{ paddingTop: '72px' }}>

      {/* ── HERO SECTION ────────────────────────────── */}
      <section style={{
        minHeight:  '92vh',
        background: 'linear-gradient(135deg, #1A1208 0%, #2D2010 50%, #3D2E14 100%)',
        display:    'flex',
        alignItems: 'center',
        position:   'relative',
        overflow:   'hidden',
      }}>
        {/* Background pattern */}
        <div style={{
          position:   'absolute',
          inset:      0,
          background: 'radial-gradient(circle at 30% 50%, rgba(201,168,76,0.15) 0%, transparent 60%), radial-gradient(circle at 70% 20%, rgba(201,168,76,0.1) 0%, transparent 50%)',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display:             'grid',
            gridTemplateColumns: '1fr 1fr',
            gap:                 '60px',
            alignItems:          'center',
          }}>

            {/* Left: Text */}
            <div>
              <div style={{
                display:      'inline-flex',
                alignItems:   'center',
                gap:          '8px',
                background:   'rgba(201,168,76,0.15)',
                border:       '1px solid rgba(201,168,76,0.4)',
                borderRadius: '20px',
                padding:      '6px 16px',
                marginBottom: '24px',
                color:        '#E8C97A',
                fontSize:     '13px',
                fontWeight:   '500',
              }}>
                <FaStar size={12} /> BIS Hallmarked Jewellery
              </div>

              <h1 style={{
                fontSize:    'clamp(32px, 5vw, 56px)',
                fontWeight:  '700',
                color:       '#FFFFFF',
                lineHeight:  '1.15',
                marginBottom:'20px',
              }}>
                {t('heroTitle')}
                <span style={{
                  display:    'block',
                  color:      '#C9A84C',
                  fontSize:   'clamp(24px, 4vw, 42px)',
                }}>
                  {t('heroSubtitle')}
                </span>
              </h1>

              <p style={{
                color:        '#B89A5E',
                fontSize:     '17px',
                lineHeight:   '1.7',
                marginBottom: '36px',
                maxWidth:     '480px',
              }}>
                Discover our exclusive collection of handcrafted gold and silver jewellery. Every piece tells a story of tradition and craftsmanship.
              </p>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <Link to="/products" className="btn-gold">
                  {t('heroBtn')} <FaArrowRight size={14} />
                </Link>
                <Link to="/schemes" className="btn-outline">
                  {t('schemeBtn')}
                </Link>
              </div>

              {/* Stats */}
              <div style={{
                display:   'flex',
                gap:       '40px',
                marginTop: '48px',
              }}>
                {[
                  { value: '500+', label: 'Products' },
                  { value: '1000+', label: 'Happy Customers' },
                  { value: '15+', label: 'Years Trust' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div style={{
                      fontSize:   '28px',
                      fontWeight: '700',
                      color:      '#C9A84C',
                      fontFamily: 'Playfair Display, serif',
                    }}>
                      {stat.value}
                    </div>
                    <div style={{ color: '#8A7050', fontSize: '13px' }}>
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Image Grid */}
            <div style={{
              display:             'grid',
              gridTemplateColumns: '1fr 1fr',
              gap:                 '16px',
            }}>
              {SAMPLE_IMAGES.slice(0, 4).map((img, i) => (
                <div key={i} style={{
                  borderRadius: '16px',
                  overflow:     'hidden',
                  aspectRatio:  '1',
                  transform:    i === 1 || i === 2 ? 'translateY(24px)' : 'none',
                  boxShadow:    '0 8px 32px rgba(0,0,0,0.4)',
                }}>
                  <img
                    src={img}
                    alt="jewellery"
                    style={{
                      width:      '100%',
                      height:     '100%',
                      objectFit:  'cover',
                      transition: 'transform 0.4s ease',
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .hero-grid { grid-template-columns: 1fr !important; }
            .hero-images { display: none !important; }
          }
        `}</style>
      </section>

      {/* ── WHY US SECTION ──────────────────────────── */}
      <section className="section" style={{ background: '#FDF8F0' }}>
        <div className="container">
          <h2 className="section-title">{t('whyUs')}</h2>
          <div className="gold-divider" />
          <p className="section-sub">We stand for quality, trust, and tradition</p>

          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap:                 '28px',
            marginTop:           '20px',
          }}>
            {[
              {
                icon:  <FaShieldAlt size={32} color="#C9A84C" />,
                title: t('pureGold'),
                desc:  t('pureGoldDesc'),
              },
              {
                icon:  <FaStar size={32} color="#C9A84C" />,
                title: t('bestPrice'),
                desc:  t('bestPriceDesc'),
              },
              {
                icon:  <FaHeart size={32} color="#C9A84C" />,
                title: t('trusted'),
                desc:  t('trustedDesc'),
              },
            ].map((item, i) => (
              <div key={i} style={{
                background:    '#FFFFFF',
                borderRadius:  '20px',
                padding:       '36px 28px',
                textAlign:     'center',
                boxShadow:     '0 4px 24px rgba(0,0,0,0.07)',
                border:        '1px solid rgba(201,168,76,0.15)',
                transition:    'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform   = 'translateY(-6px)';
                e.currentTarget.style.borderColor = '#C9A84C';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform   = 'translateY(0)';
                e.currentTarget.style.borderColor = 'rgba(201,168,76,0.15)';
              }}
              >
                <div style={{
                  width:          '72px',
                  height:         '72px',
                  borderRadius:   '50%',
                  background:     'linear-gradient(135deg, #FDF8F0, #F5EDD8)',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  margin:         '0 auto 20px',
                  boxShadow:      '0 4px 16px rgba(201,168,76,0.2)',
                }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: '18px', marginBottom: '12px' }}>{item.title}</h3>
                <p style={{ color: '#6B5B3E', fontSize: '14px', lineHeight: '1.6' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ───────────────────────── */}
      <section className="section" style={{ background: '#F5EDD8' }}>
        <div className="container">
          <h2 className="section-title">{t('featuredTitle')}</h2>
          <div className="gold-divider" />
          <p className="section-sub">Handpicked from our finest collection</p>

          {loading ? (
            <div className="loading-spinner"><div className="spinner" /></div>
          ) : (
            <>
              <div style={{
                display:             'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap:                 '24px',
              }}>
                {(products.length > 0 ? products : getDemoProducts()).map((product, index) => (
                  <ProductCard
                    key={product._id || index}
                    product={product}
                    imageUrl={SAMPLE_IMAGES[index % SAMPLE_IMAGES.length]}
                    t={t}
                  />
                ))}
              </div>

              <div style={{ textAlign: 'center', marginTop: '48px' }}>
                <Link to="/products" className="btn-gold">
                  {t('viewAll')} <FaArrowRight size={14} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── SCHEMES SECTION ─────────────────────────── */}
      <section className="section" style={{
        background: 'linear-gradient(135deg, #1A1208, #2D2010)',
      }}>
        <div className="container">
          <h2 className="section-title" style={{ color: '#C9A84C' }}>
            {t('ourSchemes')}
          </h2>
          <div className="gold-divider" />
          <p style={{
            color:        '#B89A5E',
            textAlign:    'center',
            marginBottom: '48px',
            fontSize:     '16px',
          }}>
            {t('schemeDesc')}
          </p>

          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap:                 '24px',
          }}>
            {(schemes.length > 0 ? schemes : getDemoSchemes()).map((scheme, i) => (
              <SchemeCard key={scheme._id || i} scheme={scheme} t={t} />
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

// ── Product Card Component ─────────────────────────
function ProductCard({ product, imageUrl, t }) {
  const waLink = buildWhatsAppLink(
    product.name,
    product.purity,
    product.metalType
  );

  return (
    <div className="card">
      <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: '1' }}>
        <img
          src={product.images?.[0]?.url || imageUrl}
          alt={product.name}
          style={{
            width:      '100%',
            height:     '100%',
            objectFit:  'cover',
            transition: 'transform 0.4s ease',
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          onError={(e) => { e.target.src = imageUrl; }}
        />
        {/* Metal type badge */}
        <div style={{
          position:   'absolute',
          top:        '12px',
          left:       '12px',
          background: product.metalType === 'gold'
            ? 'linear-gradient(135deg, #C9A84C, #E8C97A)'
            : 'linear-gradient(135deg, #9E9E9E, #E0E0E0)',
          color:        product.metalType === 'gold' ? '#1A1208' : '#333',
          padding:      '4px 12px',
          borderRadius: '12px',
          fontSize:     '12px',
          fontWeight:   '600',
          textTransform:'uppercase',
        }}>
          {product.metalType}
        </div>
        {/* Purity badge */}
        <div style={{
          position:     'absolute',
          top:          '12px',
          right:        '12px',
          background:   'rgba(26,18,8,0.8)',
          color:        '#E8C97A',
          padding:      '4px 10px',
          borderRadius: '12px',
          fontSize:     '11px',
          fontWeight:   '600',
        }}>
          {getPurityLabel(product.purity)}
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        <h3 style={{
          fontSize:     '17px',
          fontWeight:   '600',
          marginBottom: '8px',
          color:        '#1A1208',
        }}>
          {product.name}
        </h3>

        <div style={{
          display:      'flex',
          gap:          '16px',
          marginBottom: '16px',
        }}>
          <span style={{ color: '#6B5B3E', fontSize: '13px' }}>
            {t('weight')}: {product.weightFrom}–{product.weightTo}g
          </span>
          <span style={{
            color:        product.stockCount > 0 ? '#27AE60' : '#E74C3C',
            fontSize:     '12px',
            fontWeight:   '600',
          }}>
            {product.stockCount > 0 ? t('inStock') : t('outOfStock')}
          </span>
        </div>

        <p style={{
          color:        '#8A7050',
          fontSize:     '13px',
          lineHeight:   '1.5',
          marginBottom: '16px',
          display:      '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient:'vertical',
          overflow:     'hidden',
        }}>
          {product.description || 'Beautiful handcrafted jewellery piece'}
        </p>

        <a href={waLink} target="_blank" rel="noreferrer" className="btn-whatsapp">
          <FaWhatsapp size={16} /> {t('enquireWhatsApp')}
        </a>
      </div>
    </div>
  );
}

// ── Scheme Card Component ──────────────────────────
function SchemeCard({ scheme, t }) {
  return (
    <div style={{
      background:   'rgba(201,168,76,0.08)',
      border:       '1px solid rgba(201,168,76,0.3)',
      borderRadius: '20px',
      padding:      '28px',
      transition:   'all 0.3s ease',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.background   = 'rgba(201,168,76,0.15)';
      e.currentTarget.style.borderColor  = '#C9A84C';
      e.currentTarget.style.transform    = 'translateY(-4px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background  = 'rgba(201,168,76,0.08)';
      e.currentTarget.style.borderColor = 'rgba(201,168,76,0.3)';
      e.currentTarget.style.transform   = 'translateY(0)';
    }}
    >
      <div style={{
        display:        'inline-block',
        background:     'linear-gradient(135deg, #C9A84C, #E8C97A)',
        color:          '#1A1208',
        padding:        '6px 16px',
        borderRadius:   '20px',
        fontSize:       '12px',
        fontWeight:     '700',
        marginBottom:   '16px',
        textTransform:  'uppercase',
        letterSpacing:  '1px',
      }}>
        {t('schemeBenefit')}
      </div>

      <h3 style={{
        color:        '#E8C97A',
        fontSize:     '20px',
        marginBottom: '16px',
        fontFamily:   'Playfair Display, serif',
      }}>
        {scheme.name}
      </h3>

      <div style={{
        display:      'grid',
        gridTemplateColumns: '1fr 1fr',
        gap:          '12px',
        marginBottom: '16px',
      }}>
        <div style={{
          background:   'rgba(0,0,0,0.3)',
          borderRadius: '10px',
          padding:      '12px',
        }}>
          <div style={{ color: '#8A7050', fontSize: '11px', marginBottom: '4px' }}>
            {t('monthlyAmount')}
          </div>
          <div style={{ color: '#C9A84C', fontSize: '22px', fontWeight: '700' }}>
            ₹{scheme.monthlyAmount?.toLocaleString()}
          </div>
        </div>
        <div style={{
          background:   'rgba(0,0,0,0.3)',
          borderRadius: '10px',
          padding:      '12px',
        }}>
          <div style={{ color: '#8A7050', fontSize: '11px', marginBottom: '4px' }}>
            {t('duration')}
          </div>
          <div style={{ color: '#C9A84C', fontSize: '22px', fontWeight: '700' }}>
            {scheme.durationMonths}
            <span style={{ fontSize: '13px' }}> {t('months')}</span>
          </div>
        </div>
      </div>

      <p style={{
        color:        '#A07830',
        fontSize:     '13px',
        marginBottom: '20px',
        lineHeight:   '1.5',
      }}>
        {scheme.benefitDescription}
      </p>

      <Link to="/schemes" style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            '8px',
        background:     'linear-gradient(135deg, #C9A84C, #E8C97A)',
        color:          '#1A1208',
        padding:        '11px 20px',
        borderRadius:   '10px',
        fontWeight:     '600',
        fontSize:       '14px',
        transition:     'all 0.3s ease',
      }}>
        {t('joinScheme')}
      </Link>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────
function getPurityLabel(purity) {
  const map = { '916': '22KT', '750': '18KT', '585': '14KT', '999': '999', '925': '925' };
  return map[purity] || purity;
}

function getDemoProducts() {
  return [
    { _id: '1', name: 'Gold Chain Box Design',  metalType: 'gold',   purity: '916', weightFrom: 6,  weightTo: 10, stockCount: 5, description: 'Traditional box design gold chain' },
    { _id: '2', name: 'Gold Ring Classic',       metalType: 'gold',   purity: '750', weightFrom: 3,  weightTo: 5,  stockCount: 8, description: 'Classic gold ring for daily wear' },
    { _id: '3', name: 'Silver Anklet Pair',      metalType: 'silver', purity: '925', weightFrom: 15, weightTo: 25, stockCount: 6, description: 'Traditional silver anklet with bells' },
    { _id: '4', name: 'Gold Necklace Antique',   metalType: 'gold',   purity: '916', weightFrom: 20, weightTo: 35, stockCount: 3, description: 'Antique design gold necklace' },
    { _id: '5', name: 'Gold Earrings Jhumka',    metalType: 'gold',   purity: '916', weightFrom: 4,  weightTo: 7,  stockCount: 10, description: 'Traditional jhumka earrings' },
    { _id: '6', name: 'Silver Bracelet',         metalType: 'silver', purity: '925', weightFrom: 10, weightTo: 18, stockCount: 7, description: 'Elegant silver bracelet' },
  ];
}

function getDemoSchemes() {
  return [
    { _id: '1', name: 'Gold Savings Plan',   monthlyAmount: 2000, durationMonths: 11, benefitDescription: 'Pay 11 months and get 12th month free. Shop for ₹24,000 total.' },
    { _id: '2', name: 'Silver Savings Plan', monthlyAmount: 1000, durationMonths: 11, benefitDescription: 'Pay 11 months and get 12th month free. Shop for ₹12,000 total.' },
    { _id: '3', name: 'Premium Gold Plan',   monthlyAmount: 5000, durationMonths: 11, benefitDescription: 'Pay 11 months and get 12th month free. Shop for ₹60,000 total.' },
  ];
}