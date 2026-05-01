import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaMapMarkerAlt, FaPhone } from 'react-icons/fa';
import { useLanguage }                 from '../../context/LanguageContext';
import API                             from '../../utils/api';

export default function SchemesPage() {
  const { t }                       = useLanguage();
  const [schemes,  setSchemes]      = useState([]);
  const [loading,  setLoading]      = useState(true);

  useEffect(() => {
    const fetchSchemes = async () => {
      try {
        const res = await API.get('/schemes');
        setSchemes(res.data.data || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchSchemes();
  }, []);

  return (
    <div style={{ paddingTop: '72px', minHeight: '100vh', background: '#FDF8F0' }}>

      {/* Header */}
      <div style={{
        background:  'linear-gradient(135deg, #1A1208, #2D2010)',
        padding:     '60px 0 40px',
        textAlign:   'center',
      }}>
        <h1 style={{ color: '#C9A84C', fontSize: '42px', marginBottom: '12px' }}>
          {t('schemePageTitle')}
        </h1>
        <div className="gold-divider" />
        <p style={{ color: '#B89A5E', marginTop: '12px', fontSize: '16px' }}>
          {t('schemePageSub')}
        </p>
      </div>

      <div className="container" style={{ padding: '60px 20px' }}>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap:                 '28px',
            marginBottom:        '60px',
          }}>
            {schemes.map((scheme) => (
              <SchemeDetailCard key={scheme._id} scheme={scheme} t={t} />
            ))}
          </div>
        )}

        {/* How it works */}
        <div style={{
          background:   '#FFFFFF',
          borderRadius: '24px',
          padding:      '40px',
          boxShadow:    '0 4px 24px rgba(0,0,0,0.08)',
          marginBottom: '40px',
          border:       '1px solid rgba(201,168,76,0.2)',
        }}>
          <h2 style={{
            textAlign:    'center',
            fontSize:     '28px',
            marginBottom: '8px',
          }}>
            How It Works
          </h2>
          <div className="gold-divider" />
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap:                 '28px',
            marginTop:           '32px',
          }}>
            {[
              { step: '1', title: 'Visit Our Shop',   desc: 'Come to our shop and choose your scheme plan' },
              { step: '2', title: 'Enroll',           desc: 'Our staff will register you in the scheme' },
              { step: '3', title: 'Pay Monthly',      desc: 'Pay your monthly installment at our shop' },
              { step: '4', title: 'Get Bonus',        desc: 'Complete all months and get the 12th month free' },
            ].map((s) => (
              <div key={s.step} style={{ textAlign: 'center' }}>
                <div style={{
                  width:          '52px',
                  height:         '52px',
                  borderRadius:   '50%',
                  background:     'linear-gradient(135deg, #C9A84C, #E8C97A)',
                  color:          '#1A1208',
                  fontSize:       '22px',
                  fontWeight:     '700',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  margin:         '0 auto 14px',
                  fontFamily:     'Playfair Display, serif',
                }}>
                  {s.step}
                </div>
                <h4 style={{ marginBottom: '8px', fontSize: '16px' }}>{s.title}</h4>
                <p style={{ color: '#6B5B3E', fontSize: '13px' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Visit shop banner */}
        <div style={{
          background:   'linear-gradient(135deg, #1A1208, #2D2010)',
          borderRadius: '24px',
          padding:      '40px',
          textAlign:    'center',
          border:       '1px solid rgba(201,168,76,0.3)',
        }}>
          <h2 style={{ color: '#C9A84C', fontSize: '26px', marginBottom: '12px' }}>
            {t('visitShop')}
          </h2>
          <p style={{ color: '#B89A5E', marginBottom: '28px' }}>
            Enrollment is done at our shop. Visit us during business hours.
          </p>
          <div style={{
            display:        'flex',
            justifyContent: 'center',
            gap:            '32px',
            flexWrap:       'wrap',
          }}>
            <div style={{
              display:    'flex',
              alignItems: 'center',
              gap:        '10px',
              color:      '#E8C97A',
            }}>
              <FaMapMarkerAlt color="#C9A84C" />
              <span style={{ fontSize: '15px' }}>123 Gold Market Street, Vijayawada</span>
            </div>
            <div style={{
              display:    'flex',
              alignItems: 'center',
              gap:        '10px',
              color:      '#E8C97A',
            }}>
              <FaPhone color="#C9A84C" />
              <span style={{ fontSize: '15px' }}>+91 98765 43210</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function SchemeDetailCard({ scheme, t }) {
  const totalAmount  = scheme.monthlyAmount * scheme.durationMonths;
  const bonusAmount  = scheme.bonusAmount || scheme.monthlyAmount;
  const shopValue    = totalAmount + bonusAmount;

  return (
    <div style={{
      background:   '#FFFFFF',
      borderRadius: '20px',
      overflow:     'hidden',
      boxShadow:    '0 4px 24px rgba(0,0,0,0.08)',
      border:       '1px solid rgba(201,168,76,0.15)',
      transition:   'all 0.3s ease',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform   = 'translateY(-6px)';
      e.currentTarget.style.boxShadow   = '0 12px 40px rgba(0,0,0,0.15)';
      e.currentTarget.style.borderColor = '#C9A84C';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform   = 'translateY(0)';
      e.currentTarget.style.boxShadow   = '0 4px 24px rgba(0,0,0,0.08)';
      e.currentTarget.style.borderColor = 'rgba(201,168,76,0.15)';
    }}
    >
      {/* Card header */}
      <div style={{
        background:  'linear-gradient(135deg, #1A1208, #2D2010)',
        padding:     '24px',
        textAlign:   'center',
      }}>
        <div style={{
          display:        'inline-block',
          background:     'linear-gradient(135deg, #C9A84C, #E8C97A)',
          color:          '#1A1208',
          padding:        '4px 14px',
          borderRadius:   '12px',
          fontSize:       '11px',
          fontWeight:     '700',
          marginBottom:   '10px',
          letterSpacing:  '1px',
        }}>
          {t('schemeBenefit')}
        </div>
        <h3 style={{
          color:      '#C9A84C',
          fontSize:   '22px',
          fontFamily: 'Playfair Display, serif',
        }}>
          {scheme.name}
        </h3>
      </div>

      {/* Card body */}
      <div style={{ padding: '24px' }}>
        {/* Monthly amount — big display */}
        <div style={{
          textAlign:    'center',
          marginBottom: '24px',
          padding:      '20px',
          background:   '#FDF8F0',
          borderRadius: '14px',
        }}>
          <div style={{ color: '#8A7050', fontSize: '13px', marginBottom: '4px' }}>
            {t('monthlyAmount')}
          </div>
          <div style={{
            fontSize:   '42px',
            fontWeight: '700',
            color:      '#C9A84C',
            fontFamily: 'Playfair Display, serif',
          }}>
            ₹{scheme.monthlyAmount?.toLocaleString()}
          </div>
          <div style={{ color: '#8A7050', fontSize: '13px' }}>
            × {scheme.durationMonths} {t('months')}
          </div>
        </div>

        {/* Benefits list */}
        {[
          `You pay: ₹${totalAmount.toLocaleString()} (${scheme.durationMonths} months)`,
          `You get: ₹${shopValue.toLocaleString()} worth of jewellery`,
          `Bonus: ₹${bonusAmount.toLocaleString()} extra benefit`,
        ].map((item, i) => (
          <div key={i} style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '10px',
            padding:      '10px 0',
            borderBottom: i < 2 ? '1px solid #F5EDD8' : 'none',
            fontSize:     '14px',
            color:        '#2D2010',
          }}>
            <FaCheckCircle color="#C9A84C" size={14} />
            {item}
          </div>
        ))}

        <p style={{
          color:      '#6B5B3E',
          fontSize:   '13px',
          lineHeight: '1.5',
          margin:     '16px 0',
        }}>
          {scheme.benefitDescription}
        </p>

        {/* Visit shop button */}
        <div style={{
          background:   '#FDF8F0',
          border:       '2px dashed rgba(201,168,76,0.4)',
          borderRadius: '12px',
          padding:      '14px',
          textAlign:    'center',
          color:        '#A07830',
          fontSize:     '14px',
          fontWeight:   '500',
        }}>
          🏪 {t('visitShop')}
        </div>
      </div>
    </div>
  );
}