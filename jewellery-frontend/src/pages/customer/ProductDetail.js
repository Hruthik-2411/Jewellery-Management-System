import React, { useState, useEffect } from 'react';
import { useParams, Link }             from 'react-router-dom';
import { FaWhatsapp, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import { useLanguage }                 from '../../context/LanguageContext';
import API                             from '../../utils/api';
import { buildWhatsAppLink }           from '../../utils/whatsapp';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80';

export default function ProductDetail() {
  const { id }                  = useParams();
  const { t, lang }             = useLanguage();
  const [product, setProduct]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [selImg,  setSelImg]    = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await API.get(`/products/${id}`);
        setProduct(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return (
    <div style={{ paddingTop: '72px' }}>
      <div className="loading-spinner"><div className="spinner" /></div>
    </div>
  );

  if (!product) return (
    <div style={{ paddingTop: '120px', textAlign: 'center', color: '#8A7050' }}>
      <p>Product not found</p>
      <Link to="/products" className="btn-gold" style={{ marginTop: '20px', display:'inline-flex' }}>
        Back to Collection
      </Link>
    </div>
  );

  const waLink     = buildWhatsAppLink(product.name, product.purity, product.metalType);
  const images     = product.images?.length > 0
    ? product.images.map((i) => i.url)
    : [FALLBACK_IMAGE];

  const purityLabels = { '916': '22KT Gold', '750': '18KT Gold', '585': '14KT Gold', '999': '99.9% Pure', '925': 'Sterling Silver' };

  return (
    <div style={{ paddingTop: '72px', minHeight: '100vh', background: '#FDF8F0' }}>
      <div className="container" style={{ padding: '40px 20px 60px' }}>

        {/* Back Button */}
        <Link to="/products" style={{
          display:      'inline-flex',
          alignItems:   'center',
          gap:          '8px',
          color:        '#6B5B3E',
          fontSize:     '14px',
          marginBottom: '28px',
          fontWeight:   '500',
        }}>
          <FaArrowLeft size={14} /> {t('backToShop')}
        </Link>

        <div style={{
          display:             'grid',
          gridTemplateColumns: '1fr 1fr',
          gap:                 '48px',
          alignItems:          'start',
        }}>

          {/* Images */}
          <div>
            <div style={{
              borderRadius: '20px',
              overflow:     'hidden',
              aspectRatio:  '1',
              boxShadow:    '0 8px 40px rgba(0,0,0,0.12)',
              marginBottom: '16px',
            }}>
              <img
                src={images[selImg]}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
              />
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '10px' }}>
                {images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setSelImg(i)}
                    style={{
                      width:        '70px',
                      height:       '70px',
                      borderRadius: '10px',
                      overflow:     'hidden',
                      cursor:       'pointer',
                      border:       selImg === i
                        ? '2px solid #C9A84C'
                        : '2px solid transparent',
                      opacity: selImg === i ? 1 : 0.7,
                    }}
                  >
                    <img src={img} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div style={{
              display:      'flex',
              gap:          '10px',
              marginBottom: '16px',
              flexWrap:     'wrap',
            }}>
              <span style={{
                background:   product.metalType === 'gold'
                  ? 'linear-gradient(135deg,#C9A84C,#E8C97A)'
                  : 'linear-gradient(135deg,#9E9E9E,#E0E0E0)',
                color:        product.metalType === 'gold' ? '#1A1208' : '#333',
                padding:      '4px 14px',
                borderRadius: '12px',
                fontSize:     '12px',
                fontWeight:   '700',
                textTransform:'uppercase',
              }}>
                {product.metalType}
              </span>
              <span style={{
                background:   '#FDF8F0',
                border:       '1px solid #C9A84C',
                color:        '#A07830',
                padding:      '4px 14px',
                borderRadius: '12px',
                fontSize:     '12px',
                fontWeight:   '600',
              }}>
                {purityLabels[product.purity] || product.purity}
              </span>
            </div>

            <h1 style={{
              fontSize:     '30px',
              fontWeight:   '700',
              color:        '#1A1208',
              marginBottom: '12px',
              lineHeight:   '1.2',
            }}>
              {product.name}
            </h1>

            <p style={{
              color:        '#6B5B3E',
              fontSize:     '16px',
              lineHeight:   '1.7',
              marginBottom: '28px',
            }}>
              {(lang === 'te' && product.descriptionTelugu)
                ? product.descriptionTelugu
                : product.description || 'Beautiful handcrafted jewellery piece made with finest quality materials.'}
            </p>

            {/* Specs */}
            <div style={{
              background:   '#FFFFFF',
              borderRadius: '16px',
              padding:      '24px',
              marginBottom: '28px',
              border:       '1px solid rgba(201,168,76,0.2)',
            }}>
              <h3 style={{
                fontSize:     '16px',
                fontWeight:   '600',
                marginBottom: '16px',
                color:        '#A07830',
              }}>
                Product Specifications
              </h3>
              {[
                { label: t('category'),  value: product.category },
                { label: t('metal'),     value: product.metalType === 'gold' ? 'Gold' : 'Silver' },
                { label: t('purity'),    value: purityLabels[product.purity] || product.purity },
                { label: t('weight'),    value: `${product.weightFrom}g – ${product.weightTo}g` },
              ].map((spec) => (
                <div key={spec.label} style={{
                  display:        'flex',
                  justifyContent: 'space-between',
                  padding:        '10px 0',
                  borderBottom:   '1px solid rgba(201,168,76,0.1)',
                  fontSize:       '14px',
                }}>
                  <span style={{ color: '#8A7050' }}>{spec.label}</span>
                  <span style={{ color: '#1A1208', fontWeight: '500', textTransform: 'capitalize' }}>
                    {spec.value}
                  </span>
                </div>
              ))}
              <div style={{
                display:        'flex',
                justifyContent: 'space-between',
                padding:        '10px 0',
                fontSize:       '14px',
              }}>
                <span style={{ color: '#8A7050' }}>Availability</span>
                <span style={{
                  color:      product.stockCount > 0 ? '#27AE60' : '#E74C3C',
                  fontWeight: '600',
                  display:    'flex',
                  alignItems: 'center',
                  gap:        '6px',
                }}>
                  {product.stockCount > 0 && <FaCheckCircle size={13} />}
                  {product.stockCount > 0 ? t('inStock') : t('outOfStock')}
                </span>
              </div>
            </div>

            {/* WhatsApp CTA */}
            <div style={{
              background:   'rgba(37,211,102,0.08)',
              border:       '1px solid rgba(37,211,102,0.3)',
              borderRadius: '16px',
              padding:      '20px',
            }}>
              <p style={{
                color:        '#2D2010',
                fontSize:     '14px',
                marginBottom: '14px',
                lineHeight:   '1.5',
              }}>
                💬 Interested in this piece? Chat with us on WhatsApp to know the current price and place your order.
              </p>
              <a href={waLink} target="_blank" rel="noreferrer" className="btn-whatsapp">
                <FaWhatsapp size={18} /> {t('whatsappMsg')}
              </a>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}