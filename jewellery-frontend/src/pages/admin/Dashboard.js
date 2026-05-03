import React, { useState, useEffect } from 'react';
import {
  FaRupeeSign, FaFileInvoiceDollar, FaExclamationTriangle,
  FaBoxOpen, FaLayerGroup, FaHandHoldingUsd, FaClipboardList,
  FaArrowUp, FaTachometerAlt, FaTimes
} from 'react-icons/fa';
import { Link }        from 'react-router-dom';
import { useAuth }     from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import API             from '../../utils/api';

export default function Dashboard() {
  const { user }           = useAuth();
  const { lang }           = useLanguage();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Rate Modal State ──────────────────────────────────────────────────────
  const [showRateModal, setShowRateModal] = useState(false);
  const [rateForm,      setRateForm]      = useState({ goldRate: '', silverRate: '' });
  const [rateSaving,    setRateSaving]    = useState(false);
  const [rateError,     setRateError]     = useState('');

  const fetchDashboard = async () => {
    try {
      const res = await API.get(`/reports/dashboard?lang=${lang}`);
      setData(res.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [lang]);

  const handleSaveRates = async () => {
    if (!rateForm.goldRate || !rateForm.silverRate) return;
    setRateSaving(true);
    setRateError('');
    try {
      await API.post('/daily-rates', {
        goldRate:   parseFloat(rateForm.goldRate),
        silverRate: parseFloat(rateForm.silverRate),
      });
      setShowRateModal(false);
      setRateForm({ goldRate: '', silverRate: '' });
      // Refresh dashboard to show new rates
      await fetchDashboard();
    } catch (err) {
      setRateError(err.response?.data?.message || 'Failed to save rates. Try again.');
    } finally {
      setRateSaving(false);
    }
  };

  if (loading) return (
    <div className="loading-spinner"><div className="spinner" /></div>
  );

  const today     = data?.today     || {};
  const thisMonth = data?.thisMonth || {};
  const alerts    = data?.alerts    || {};
  const rates     = data?.rates     || {};

  return (
    <div>
      {/* Page title */}
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '12px',
        marginBottom: '28px',
      }}>
        <FaTachometerAlt color="#C9A84C" size={22} />
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1A1208' }}>
            {lang === 'te' ? 'నేటి సారాంశం' : "Today's Dashboard"}
          </h1>
          <p style={{ color: '#8A7050', fontSize: '13px' }}>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Today's Rate Banner */}
      <div style={{
        background:    rates.rateSetBy === 'Set'
          ? 'linear-gradient(135deg, #1A1208, #2D2010)'
          : 'linear-gradient(135deg, #7F0000, #B71C1C)',
        borderRadius:  '16px',
        padding:       '20px 28px',
        marginBottom:  '24px',
        display:       'flex',
        alignItems:    'center',
        justifyContent:'space-between',
        flexWrap:      'wrap',
        gap:           '16px',
      }}>
        <div>
          <div style={{ color: '#8A7050', fontSize: '12px', marginBottom: '4px' }}>
            {lang === 'te' ? 'నేటి రేట్లు (గ్రాము కు)' : "Today's Rates (per gram)"}
          </div>
          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
            <div>
              <span style={{ color: '#C9A84C', fontSize: '13px' }}>
                {lang === 'te' ? 'బంగారు' : 'Gold (22KT)'}
              </span>
              <div style={{ color: '#FFFFFF', fontSize: '26px', fontWeight: '700' }}>
                {rates.goldRate?.value !== 'Not set'
                  ? `₹${rates.goldRate?.value?.toLocaleString()}`
                  : 'Not Set'}
              </div>
            </div>
            <div>
              <span style={{ color: '#E0E0E0', fontSize: '13px' }}>
                {lang === 'te' ? 'వెండి' : 'Silver'}
              </span>
              <div style={{ color: '#FFFFFF', fontSize: '26px', fontWeight: '700' }}>
                {rates.silverRate?.value !== 'Not set'
                  ? `₹${rates.silverRate?.value?.toLocaleString()}`
                  : 'Not Set'}
              </div>
            </div>
          </div>
        </div>

        {/* ── FIXED: Opens modal instead of navigating to billing ── */}
        <button
          onClick={() => setShowRateModal(true)}
          style={{
            background:   '#C9A84C',
            color:        '#1A1208',
            padding:      '10px 20px',
            borderRadius: '10px',
            fontWeight:   '700',
            fontSize:     '14px',
            border:       'none',
            cursor:       'pointer',
          }}
        >
          ⚠️ {rates.rateSetBy === 'Set' ? 'Update Today\'s Rate' : 'Set Today\'s Rate'}
        </button>
      </div>

      {/* Today's Stats */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap:                 '16px',
        marginBottom:        '24px',
      }}>
        {[
          {
            icon:  <FaFileInvoiceDollar size={22} color="#C9A84C" />,
            label: lang === 'te' ? 'నేటి బిల్లులు' : "Today's Bills",
            value: today.totalBills?.value || 0,
            sub:   'bills created',
            color: '#FDF8F0',
          },
          {
            icon:  <FaRupeeSign size={22} color="#27AE60" />,
            label: lang === 'te' ? 'నేటి ఆదాయం' : "Today's Revenue",
            value: `₹${(today.totalRevenue?.value || 0).toLocaleString()}`,
            sub:   'total collected',
            color: '#F0FFF4',
          },
          ...(user?.role === 'owner' ? [{
            icon:  <FaArrowUp size={22} color="#3498DB" />,
            label: lang === 'te' ? 'నేటి లాభం' : "Today's Profit",
            value: `₹${(today.totalProfit?.value || 0).toLocaleString()}`,
            sub:   'net profit',
            color: '#EBF5FB',
          }] : []),
          {
            icon:  <FaBoxOpen size={22} color="#E67E22" />,
            label: lang === 'te' ? 'తక్కువ స్టాక్' : 'Low Stock',
            value: alerts.lowStock?.count || 0,
            sub:   'items need restock',
            color: '#FFF8F0',
          },
        ].map((stat, i) => (
          <div key={i} style={{
            background:   stat.color,
            borderRadius: '16px',
            padding:      '20px',
            border:       '1px solid rgba(201,168,76,0.15)',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <div style={{
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'space-between',
              marginBottom:   '12px',
            }}>
              <span style={{ color: '#8A7050', fontSize: '13px', fontWeight: '500' }}>
                {stat.label}
              </span>
              {stat.icon}
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1A1208' }}>
              {stat.value}
            </div>
            <div style={{ color: '#8A7050', fontSize: '12px', marginTop: '4px' }}>
              {stat.sub}
            </div>
          </div>
        ))}
      </div>

      {/* This Month Stats (Owner only) */}
      {user?.role === 'owner' && (
        <div style={{
          background:   '#FFFFFF',
          borderRadius: '16px',
          padding:      '24px',
          marginBottom: '24px',
          boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          border:       '1px solid rgba(201,168,76,0.15)',
        }}>
          <h3 style={{
            fontSize:     '16px',
            fontWeight:   '600',
            marginBottom: '20px',
            color:        '#1A1208',
          }}>
            {lang === 'te' ? 'ఈ నెల సారాంశం' : 'This Month Summary'}
          </h3>
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap:                 '16px',
          }}>
            {[
              { label: thisMonth.totalRevenue?.label,  value: `₹${(thisMonth.totalRevenue?.value  || 0).toLocaleString()}` },
              { label: thisMonth.totalProfit?.label,   value: `₹${(thisMonth.totalProfit?.value   || 0).toLocaleString()}` },
              { label: thisMonth.totalBills?.label,    value:     thisMonth.totalBills?.value      || 0 },
              { label: thisMonth.totalExpenses?.label, value: `₹${(thisMonth.totalExpenses?.value || 0).toLocaleString()}` },
              { label: thisMonth.netProfit?.label,     value: `₹${(thisMonth.netProfit?.value     || 0).toLocaleString()}`, highlight: true },
            ].map((item, i) => (
              <div key={i} style={{
                padding:    '14px',
                background: item.highlight ? 'linear-gradient(135deg,#1A1208,#2D2010)' : '#FDF8F0',
                borderRadius:'12px',
                textAlign:  'center',
              }}>
                <div style={{
                  color:        item.highlight ? '#C9A84C' : '#8A7050',
                  fontSize:     '12px',
                  marginBottom: '6px',
                }}>
                  {item.label}
                </div>
                <div style={{
                  color:      item.highlight ? '#FFFFFF' : '#1A1208',
                  fontSize:   '20px',
                  fontWeight: '700',
                }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alerts */}
      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap:                 '20px',
        marginBottom:        '24px',
      }}>
        {alerts.overdueLoans?.count > 0 && (
          <AlertCard
            icon={<FaHandHoldingUsd />}
            title={lang === 'te' ? 'గడువు దాటిన రుణాలు' : 'Overdue Loans'}
            count={alerts.overdueLoans.count}
            color="#FFF3F3" borderColor="#FFCDD2" iconColor="#E74C3C"
            link="/admin/loans"
            items={alerts.overdueLoans.items?.slice(0, 3).map(l =>
              `${l.customerName} — ₹${l.outstanding?.toLocaleString()}`
            )}
          />
        )}
        {alerts.overdueSchemes?.count > 0 && (
          <AlertCard
            icon={<FaLayerGroup />}
            title={lang === 'te' ? 'బకాయి పథక చెల్లింపులు' : 'Overdue Scheme Payments'}
            count={alerts.overdueSchemes.count}
            color="#FFFBF0" borderColor="#FFE082" iconColor="#F39C12"
            link="/admin/schemes"
            items={alerts.overdueSchemes.items?.slice(0, 3).map(s =>
              `${s.customerName} — ${s.schemeName}`
            )}
          />
        )}
        {alerts.lowStock?.count > 0 && (
          <AlertCard
            icon={<FaBoxOpen />}
            title={lang === 'te' ? 'తక్కువ స్టాక్ వస్తువులు' : 'Low Stock Items'}
            count={alerts.lowStock.count}
            color="#F0FFF4" borderColor="#C8E6C9" iconColor="#27AE60"
            link="/admin/inventory"
            items={alerts.lowStock.items?.slice(0, 3).map(p =>
              `${p.name} — ${p.stockCount} left`
            )}
          />
        )}
        {alerts.pendingOrders?.count > 0 && (
          <AlertCard
            icon={<FaClipboardList />}
            title={lang === 'te' ? 'పెండింగ్ ఆర్డర్లు' : 'Pending Orders'}
            count={alerts.pendingOrders.count}
            color="#EBF5FB" borderColor="#BBDEFB" iconColor="#3498DB"
            link="/admin/orders"
            items={[]}
          />
        )}
      </div>

      {/* Quick Actions */}
      <div style={{
        background:   '#FFFFFF',
        borderRadius: '16px',
        padding:      '24px',
        boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
        border:       '1px solid rgba(201,168,76,0.15)',
      }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#1A1208' }}>
          {lang === 'te' ? 'త్వరిత చర్యలు' : 'Quick Actions'}
        </h3>
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap:                 '12px',
        }}>
          {[
            { to: '/admin/billing',   label: '+ New Bill',      labelTe: '+ నూతన బిల్',    color: '#C9A84C' },
            { to: '/admin/loans',     label: '+ New Loan',      labelTe: '+ నూతన రుణం',    color: '#3498DB' },
            { to: '/admin/schemes',   label: '+ Enroll Scheme', labelTe: '+ పథకం నమోదు',   color: '#27AE60' },
            { to: '/admin/orders',    label: '+ New Order',     labelTe: '+ నూతన ఆర్డర్',  color: '#E67E22' },
            { to: '/admin/inventory', label: 'Update Stock',    labelTe: 'స్టాక్ నవీకరణ',  color: '#9B59B6' },
          ].map((action) => (
            <Link key={action.to} to={action.to} style={{
              background:     action.color,
              color:          '#FFFFFF',
              padding:        '14px',
              borderRadius:   '12px',
              textAlign:      'center',
              fontWeight:     '600',
              fontSize:       '14px',
              transition:     'all 0.2s',
              display:        'block',
              textDecoration: 'none',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              {lang === 'te' ? action.labelTe : action.label}
            </Link>
          ))}
        </div>
      </div>

      {/* ── Set Today's Rate Modal ─────────────────────────────────────────── */}
      {showRateModal && (
        <div
          style={{
            position:       'fixed',
            inset:          0,
            background:     'rgba(0,0,0,0.65)',
            zIndex:         1000,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            padding:        '20px',
          }}
          onClick={() => { setShowRateModal(false); setRateError(''); }}
        >
          <div
            style={{
              background:   '#FFFFFF',
              borderRadius: '20px',
              padding:      '32px',
              width:        '100%',
              maxWidth:     '440px',
              boxShadow:    '0 24px 64px rgba(0,0,0,0.35)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'6px' }}>
              <h2 style={{ fontSize: '19px', fontWeight: '700', color: '#1A1208' }}>
                📊 Set Today's Rates
              </h2>
              <button
                onClick={() => { setShowRateModal(false); setRateError(''); }}
                style={{
                  background: '#F5F5F5', border: 'none',
                  width: '32px', height: '32px', borderRadius: '50%',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#6B5B3E',
                }}
              >
                <FaTimes size={13} />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#8A7050', marginBottom: '28px' }}>
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>

            {/* Error */}
            {rateError && (
              <div style={{
                background: '#FFF3F3', border: '1px solid #FFCDD2',
                borderRadius: '10px', padding: '12px 14px',
                marginBottom: '16px', color: '#C62828', fontSize: '13px',
              }}>
                {rateError}
              </div>
            )}

            {/* Gold Rate Input */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{
                display: 'block', fontSize: '12px', fontWeight: '600',
                color: '#6B5B3E', marginBottom: '8px',
                textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>
                🥇 Gold Rate (22KT) — ₹ per gram
              </label>
              <input
                type="number"
                value={rateForm.goldRate}
                onChange={e => setRateForm(p => ({ ...p, goldRate: e.target.value }))}
                placeholder="e.g. 7200"
                style={{
                  width: '100%', padding: '13px 16px',
                  border: '2px solid #C9A84C', borderRadius: '12px',
                  fontSize: '18px', fontWeight: '600',
                  outline: 'none', boxSizing: 'border-box',
                  color: '#1A1208', background: '#FFFBF0',
                }}
              />
            </div>

            {/* Silver Rate Input */}
            <div style={{ marginBottom: '28px' }}>
              <label style={{
                display: 'block', fontSize: '12px', fontWeight: '600',
                color: '#6B5B3E', marginBottom: '8px',
                textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>
                🥈 Silver Rate — ₹ per gram
              </label>
              <input
                type="number"
                value={rateForm.silverRate}
                onChange={e => setRateForm(p => ({ ...p, silverRate: e.target.value }))}
                placeholder="e.g. 90"
                style={{
                  width: '100%', padding: '13px 16px',
                  border: '2px solid #9E9E9E', borderRadius: '12px',
                  fontSize: '18px', fontWeight: '600',
                  outline: 'none', boxSizing: 'border-box',
                  color: '#1A1208', background: '#FAFAFA',
                }}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => { setShowRateModal(false); setRateError(''); }}
                style={{
                  flex: 1, padding: '13px',
                  borderRadius: '10px',
                  border: '1.5px solid #E8E0D0',
                  background: '#FFFFFF', color: '#6B5B3E',
                  fontWeight: '600', fontSize: '14px', cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRates}
                disabled={rateSaving || !rateForm.goldRate || !rateForm.silverRate}
                style={{
                  flex: 1, padding: '13px',
                  borderRadius: '10px', border: 'none',
                  background: (!rateForm.goldRate || !rateForm.silverRate)
                    ? '#E0E0E0' : '#C9A84C',
                  color: (!rateForm.goldRate || !rateForm.silverRate)
                    ? '#9E9E9E' : '#1A1208',
                  fontWeight: '700', fontSize: '15px',
                  cursor: (!rateForm.goldRate || !rateForm.silverRate)
                    ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {rateSaving ? 'Saving...' : '✓ Save Rates'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Alert Card Component ───────────────────────────────────────────────────
function AlertCard({ icon, title, count, color, borderColor, iconColor, link, items }) {
  return (
    <div style={{
      background:   color,
      border:       `1px solid ${borderColor}`,
      borderRadius: '14px',
      padding:      '18px',
    }}>
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '10px',
        marginBottom: '12px',
      }}>
        <span style={{ color: iconColor, fontSize: '18px' }}>{icon}</span>
        <span style={{ fontWeight: '600', fontSize: '14px', color: '#1A1208' }}>{title}</span>
        <span style={{
          marginLeft:     'auto',
          background:     iconColor,
          color:          '#FFFFFF',
          width:          '26px',
          height:         '26px',
          borderRadius:   '50%',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          fontSize:       '13px',
          fontWeight:     '700',
        }}>
          {count}
        </span>
      </div>
      {items.map((item, i) => (
        <div key={i} style={{
          fontSize:     '12px',
          color:        '#6B5B3E',
          padding:      '4px 0',
          borderBottom: i < items.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
        }}>
          {item}
        </div>
      ))}
      <Link to={link} style={{
        display:    'block',
        marginTop:  '12px',
        color:      iconColor,
        fontSize:   '13px',
        fontWeight: '600',
      }}>
        View all →
      </Link>
    </div>
  );
}