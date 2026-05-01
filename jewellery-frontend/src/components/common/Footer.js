import React from 'react';
import { Link } from 'react-router-dom';
import { FaGem, FaWhatsapp, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer
      style={{
        background: '#1A1208',
        color: '#E8C97A',
        paddingTop: '60px',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '40px',
            paddingBottom: '40px',
            borderBottom: '1px solid rgba(201,168,76,0.3)',
          }}
        >
          {/* Brand */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
                color: '#C9A84C',
              }}
            >
              <FaGem size={24} />
              <span
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontSize: '22px',
                  fontWeight: '700',
                }}
              >
                Sri Jewellery
              </span>
            </div>
            <p
              style={{
                color: '#A07830',
                fontSize: '14px',
                lineHeight: '1.7',
              }}
            >
              Crafting pure gold and silver jewellery with love and tradition for generations.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              style={{
                color: '#C9A84C',
                marginBottom: '16px',
                fontSize: '16px',
              }}
            >
              Quick Links
            </h4>
            {[
              { path: '/', label: t('home') },
              { path: '/products', label: t('products') },
              { path: '/schemes', label: t('schemes') },
            ].map((l) => (
              <Link
                key={l.path}
                to={l.path}
                style={{
                  display: 'block',
                  color: '#A07830',
                  fontSize: '14px',
                  marginBottom: '10px',
                  transition: 'color 0.2s',
                  textDecoration: 'none',
                }}
                onMouseEnter={(e) => (e.target.style.color = '#C9A84C')}
                onMouseLeave={(e) => (e.target.style.color = '#A07830')}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4
              style={{
                color: '#C9A84C',
                marginBottom: '16px',
                fontSize: '16px',
              }}
            >
              {t('contactUs')}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              {/* FIXED WhatsApp Link */}
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#25D366',
                  fontSize: '14px',
                  textDecoration: 'none',
                }}
              >
                <FaWhatsapp size={16} /> +91 98765 43210
              </a>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#A07830',
                  fontSize: '14px',
                }}
              >
                <FaPhone size={14} /> +91 98765 43210
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  color: '#A07830',
                  fontSize: '14px',
                }}
              >
                <FaMapMarkerAlt size={14} style={{ marginTop: '3px' }} />
                <span>
                  123 Gold Market Street,<br />
                  Vijayawada, AP 520001
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            textAlign: 'center',
            padding: '20px 0',
            color: '#5C4A2A',
            fontSize: '13px',
          }}
        >
          © {new Date().getFullYear()} Sri Jewellery. {t('rights')}.
        </div>
      </div>
    </footer>
  );
}