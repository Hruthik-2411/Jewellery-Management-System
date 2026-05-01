import React, { useState, useEffect } from 'react';
import { FaFileInvoiceDollar, FaRobot, FaPrint } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../utils/api';

export default function BillingPage() {
  const { lang } = useLanguage();

  const [form, setForm] = useState({
    customerName: '', customerPhone: '',
    itemName: '', category: 'chain',
    metalType: 'gold', purity: '916',
    weight: '', ratePerGram: '',
    makingCharges: '', stoneCharges: '',
    actualSoldPrice: '', paymentMode: 'cash',
    transactionRef: '', notes: '',
    oldGoldExchange: { weight: '', purity: '916', ratePerGram: '' },
    oldSilverExchange: { weight: '', purity: '925', ratePerGram: '' },
  });

  const [aiText,    setAiText]    = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [calculated, setCalculated] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success,    setSuccess]   = useState(null);
  const [error,      setError]     = useState('');
  const [todayRate,  setTodayRate] = useState(null);

  // Fetch today's rate on load
  useEffect(() => {
    API.get('/daily-rates/today')
      .then((res) => {
        setTodayRate(res.data.data);
        const rate = form.metalType === 'gold'
          ? res.data.data.goldRate
          : res.data.data.silverRate;
        setForm((prev) => ({ ...prev, ratePerGram: rate }));
      })
      .catch(() => {});
  }, []);

  // Auto-calculate whenever relevant fields change
  useEffect(() => {
    const w    = parseFloat(form.weight)          || 0;
    const rate = parseFloat(form.ratePerGram)     || 0;
    const mc   = parseFloat(form.makingCharges)   || 0;
    const sc   = parseFloat(form.stoneCharges)    || 0;

    if (w && rate) {
      const base     = w * rate;
      const gross    = base + mc + sc;
      const gst      = Math.round((mc * 3) / 100);
      const ogDeduct = (parseFloat(form.oldGoldExchange.weight)   || 0) *
                       (parseFloat(form.oldGoldExchange.ratePerGram) || 0);
      const osDeduct = (parseFloat(form.oldSilverExchange.weight)   || 0) *
                       (parseFloat(form.oldSilverExchange.ratePerGram) || 0);
      const original = Math.round(gross + gst);
      const total    = Math.round(original - ogDeduct - osDeduct);

      setCalculated({ base: Math.round(base), gross: Math.round(gross), gst, original, ogDeduct: Math.round(ogDeduct), osDeduct: Math.round(osDeduct), total });

      // Auto-fill actualSoldPrice with original price
      if (!form.actualSoldPrice) {
        setForm((prev) => ({ ...prev, actualSoldPrice: original }));
      }
    }
  }, [form.weight, form.ratePerGram, form.makingCharges, form.stoneCharges,
      form.oldGoldExchange, form.oldSilverExchange]);

  // AI bill parser
  const handleAIParse = async () => {
    if (!aiText.trim()) return;
    setAiLoading(true);
    try {
      const res = await API.post('/ai/parse-bill', { text: aiText });
      const p   = res.data.parsed;
      setForm((prev) => ({
        ...prev,
        itemName:      p.itemName      || prev.itemName,
        metalType:     p.metalType     || prev.metalType,
        purity:        p.purity        || prev.purity,
        weight:        p.weight        || prev.weight,
        makingCharges: p.makingCharges || prev.makingCharges,
        stoneCharges:  p.stoneCharges  || prev.stoneCharges,
        category:      p.category      || prev.category,
      }));
    } catch (err) {
      console.error('AI parse error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('og.')) {
      const field = name.replace('og.', '');
      setForm((prev) => ({
        ...prev,
        oldGoldExchange: { ...prev.oldGoldExchange, [field]: value },
      }));
    } else if (name.startsWith('os.')) {
      const field = name.replace('os.', '');
      setForm((prev) => ({
        ...prev,
        oldSilverExchange: { ...prev.oldSilverExchange, [field]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
      // Update rate when metal type changes
      if (name === 'metalType' && todayRate) {
        const rate = value === 'gold' ? todayRate.goldRate : todayRate.silverRate;
        setForm((prev) => ({ ...prev, metalType: value, ratePerGram: rate }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        weight:          parseFloat(form.weight),
        ratePerGram:     parseFloat(form.ratePerGram),
        makingCharges:   parseFloat(form.makingCharges)   || 0,
        stoneCharges:    parseFloat(form.stoneCharges)    || 0,
        actualSoldPrice: parseFloat(form.actualSoldPrice),
        oldGoldExchange: form.oldGoldExchange.weight ? {
          weight:      parseFloat(form.oldGoldExchange.weight),
          purity:      form.oldGoldExchange.purity,
          ratePerGram: parseFloat(form.oldGoldExchange.ratePerGram),
        } : undefined,
        oldSilverExchange: form.oldSilverExchange.weight ? {
          weight:      parseFloat(form.oldSilverExchange.weight),
          purity:      form.oldSilverExchange.purity,
          ratePerGram: parseFloat(form.oldSilverExchange.ratePerGram),
        } : undefined,
      };
      const res = await API.post('/sales', payload);
      setSuccess(res.data);
      setForm({
        customerName: '', customerPhone: '',
        itemName: '', category: 'chain',
        metalType: 'gold', purity: '916',
        weight: '', ratePerGram: todayRate?.goldRate || '',
        makingCharges: '', stoneCharges: '',
        actualSoldPrice: '', paymentMode: 'cash',
        transactionRef: '', notes: '',
        oldGoldExchange:   { weight: '', purity: '916', ratePerGram: '' },
        oldSilverExchange: { weight: '', purity: '925', ratePerGram: '' },
      });
      setCalculated(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create bill');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width:        '100%',
    padding:      '10px 14px',
    border:       '1.5px solid #E8E0D0',
    borderRadius: '10px',
    fontSize:     '14px',
    outline:      'none',
    color:        '#2D2010',
    background:   '#FFFFFF',
    boxSizing:    'border-box',
  };

  const labelStyle = {
    display:      'block',
    fontSize:     '12px',
    fontWeight:   '600',
    color:        '#6B5B3E',
    marginBottom: '6px',
    textTransform:'uppercase',
    letterSpacing:'0.5px',
  };

  return (
    <div>
      <div style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '12px',
        marginBottom: '28px',
      }}>
        <FaFileInvoiceDollar color="#C9A84C" size={22} />
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1A1208' }}>
          {lang === 'te' ? 'నూతన బిల్ రూపొందించండి' : 'Create New Bill'}
        </h1>
      </div>

      {/* Success message */}
      {success && (
        <div style={{
          background:   '#F0FFF4',
          border:       '1px solid #C8E6C9',
          borderRadius: '12px',
          padding:      '16px 20px',
          marginBottom: '20px',
          display:      'flex',
          justifyContent:'space-between',
          alignItems:   'center',
        }}>
          <div>
            <div style={{ fontWeight: '700', color: '#1A1208', fontSize: '15px' }}>
              ✓ {success.message}
            </div>
            <div style={{ color: '#6B5B3E', fontSize: '13px', marginTop: '4px' }}>
              Total: ₹{success.data?.totalAmount?.toLocaleString()} | Mode: {success.data?.paymentMode}
            </div>
          </div>
          <button onClick={() => setSuccess(null)} style={{
            background: 'transparent', color: '#8A7050', fontSize: '18px',
          }}>×</button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div style={{
          background:   '#FFF3F3',
          border:       '1px solid #FFCDD2',
          borderRadius: '12px',
          padding:      '14px 20px',
          marginBottom: '20px',
          color:        '#C62828',
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px', alignItems: 'start' }}>

        {/* Main form */}
        <form onSubmit={handleSubmit}>

          {/* AI Parser */}
          <div style={{
            background:   '#EEEDFE',
            border:       '1px solid #C5C0F5',
            borderRadius: '14px',
            padding:      '20px',
            marginBottom: '20px',
          }}>
            <div style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '8px',
              marginBottom: '12px',
            }}>
              <FaRobot color="#3C3489" size={18} />
              <span style={{ fontWeight: '600', color: '#3C3489', fontSize: '14px' }}>
                AI Bill Parser — Type freely, AI fills the form
              </span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                value={aiText}
                onChange={(e) => setAiText(e.target.value)}
                placeholder='e.g. "22kt gold chain 8g making 2400"'
                style={{ ...inputStyle, flex: 1 }}
              />
              <button
                type="button"
                onClick={handleAIParse}
                disabled={aiLoading}
                style={{
                  background:   '#3C3489',
                  color:        '#FFFFFF',
                  padding:      '10px 20px',
                  borderRadius: '10px',
                  fontWeight:   '600',
                  fontSize:     '14px',
                  opacity:      aiLoading ? 0.7 : 1,
                }}
              >
                {aiLoading ? '...' : 'Parse'}
              </button>
            </div>
          </div>

          {/* Form sections */}
          <div style={{
            background:   '#FFFFFF',
            borderRadius: '16px',
            padding:      '24px',
            marginBottom: '20px',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '18px', color: '#1A1208' }}>
              Customer Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Customer Name *</label>
                <input name="customerName" value={form.customerName} onChange={handleChange}
                  placeholder="Full name" required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Phone Number</label>
                <input name="customerPhone" value={form.customerPhone} onChange={handleChange}
                  placeholder="Mobile number" style={inputStyle} />
              </div>
            </div>
          </div>

          <div style={{
            background:   '#FFFFFF',
            borderRadius: '16px',
            padding:      '24px',
            marginBottom: '20px',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '18px', color: '#1A1208' }}>
              Item Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Item Name *</label>
                <input name="itemName" value={form.itemName} onChange={handleChange}
                  placeholder="e.g. Gold Chain Box Design" required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Category</label>
                <select name="category" value={form.category} onChange={handleChange} style={inputStyle}>
                  {['ring','chain','necklace','earring','bracelet','bangle','pendant','anklet','coin','other'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Metal Type *</label>
                <select name="metalType" value={form.metalType} onChange={handleChange} style={inputStyle}>
                  <option value="gold">Gold</option>
                  <option value="silver">Silver</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Purity *</label>
                <select name="purity" value={form.purity} onChange={handleChange} style={inputStyle}>
                  <option value="916">916 — 22KT Gold</option>
                  <option value="750">750 — 18KT Gold</option>
                  <option value="585">585 — 14KT Gold</option>
                  <option value="999">999 — Pure Silver</option>
                  <option value="925">925 — Sterling Silver</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Weight (grams) *</label>
                <input name="weight" value={form.weight} onChange={handleChange}
                  type="number" step="0.01" placeholder="0.00" required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Rate per gram *</label>
                <input name="ratePerGram" value={form.ratePerGram} onChange={handleChange}
                  type="number" placeholder="Today's rate" required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Making Charges (₹)</label>
                <input name="makingCharges" value={form.makingCharges} onChange={handleChange}
                  type="number" placeholder="0" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Stone Charges (₹)</label>
                <input name="stoneCharges" value={form.stoneCharges} onChange={handleChange}
                  type="number" placeholder="0" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Old Gold Exchange */}
          <div style={{
            background:   '#FFFFFF',
            borderRadius: '16px',
            padding:      '24px',
            marginBottom: '20px',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '18px', color: '#1A1208' }}>
              Old Gold Exchange (optional)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Weight (g)</label>
                <input name="og.weight" value={form.oldGoldExchange.weight} onChange={handleChange}
                  type="number" step="0.01" placeholder="0" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Purity</label>
                <select name="og.purity" value={form.oldGoldExchange.purity} onChange={handleChange} style={inputStyle}>
                  <option value="916">22KT</option>
                  <option value="750">18KT</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Rate per gram</label>
                <input name="og.ratePerGram" value={form.oldGoldExchange.ratePerGram} onChange={handleChange}
                  type="number" placeholder="Rate" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Old Silver Exchange */}
          <div style={{
            background:   '#FFFFFF',
            borderRadius: '16px',
            padding:      '24px',
            marginBottom: '20px',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '18px', color: '#1A1208' }}>
              Old Silver Exchange (optional)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Weight (g)</label>
                <input name="os.weight" value={form.oldSilverExchange.weight} onChange={handleChange}
                  type="number" step="0.01" placeholder="0" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Purity</label>
                <select name="os.purity" value={form.oldSilverExchange.purity} onChange={handleChange} style={inputStyle}>
                  <option value="925">925</option>
                  <option value="999">999</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Rate per gram</label>
                <input name="os.ratePerGram" value={form.oldSilverExchange.ratePerGram} onChange={handleChange}
                  type="number" placeholder="Rate" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div style={{
            background:   '#FFFFFF',
            borderRadius: '16px',
            padding:      '24px',
            marginBottom: '20px',
            boxShadow:    '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '18px', color: '#1A1208' }}>
              Payment Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Actual Sold Price (₹) *</label>
                <input name="actualSoldPrice" value={form.actualSoldPrice} onChange={handleChange}
                  type="number" placeholder="Final price after bargain" required
                  style={{ ...inputStyle, borderColor: '#C9A84C', background: '#FFFBF0' }} />
              </div>
              <div>
                <label style={labelStyle}>Payment Mode *</label>
                <select name="paymentMode" value={form.paymentMode} onChange={handleChange} style={inputStyle}>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="credit">Credit</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
              {form.paymentMode !== 'cash' && (
                <div>
                  <label style={labelStyle}>Transaction Reference</label>
                  <input name="transactionRef" value={form.transactionRef} onChange={handleChange}
                    placeholder="UPI/Card reference number" style={inputStyle} />
                </div>
              )}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Notes</label>
                <input name="notes" value={form.notes} onChange={handleChange}
                  placeholder="Any additional notes" style={inputStyle} />
              </div>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-gold"
            style={{ padding: '14px 32px', fontSize: '16px', width: '100%', justifyContent: 'center' }}>
            {submitting ? 'Creating Bill...' : '✓ Create Bill'}
          </button>
        </form>

        {/* Calculation panel */}
        <div style={{ position: 'sticky', top: '80px' }}>
          <div style={{
            background:   '#1A1208',
            borderRadius: '16px',
            padding:      '24px',
            color:        '#E8C97A',
          }}>
            <h3 style={{
              color:        '#C9A84C',
              fontSize:     '16px',
              fontWeight:   '600',
              marginBottom: '20px',
            }}>
              Bill Calculation
            </h3>

            {calculated ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Base Amount', value: `₹${calculated.base.toLocaleString()}`, sub: `${form.weight}g × ₹${form.ratePerGram}` },
                  { label: 'Making Charges', value: `₹${(parseFloat(form.makingCharges)||0).toLocaleString()}` },
                  { label: 'Stone Charges',  value: `₹${(parseFloat(form.stoneCharges)||0).toLocaleString()}` },
                  { label: 'GST (3%)',       value: `₹${calculated.gst.toLocaleString()}` },
                  ...(calculated.ogDeduct > 0 ? [{ label: 'Old Gold Deduction', value: `-₹${calculated.ogDeduct.toLocaleString()}`, negative: true }] : []),
                  ...(calculated.osDeduct > 0 ? [{ label: 'Old Silver Deduction', value: `-₹${calculated.osDeduct.toLocaleString()}`, negative: true }] : []),
                ].map((row, i) => (
                  <div key={i} style={{
                    display:        'flex',
                    justifyContent: 'space-between',
                    fontSize:       '13px',
                    padding:        '6px 0',
                    borderBottom:   '1px solid rgba(201,168,76,0.1)',
                  }}>
                    <div>
                      <div style={{ color: '#8A7050' }}>{row.label}</div>
                      {row.sub && <div style={{ color: '#5C4A2A', fontSize: '11px' }}>{row.sub}</div>}
                    </div>
                    <span style={{ color: row.negative ? '#E74C3C' : '#E8C97A', fontWeight: '600' }}>
                      {row.value}
                    </span>
                  </div>
                ))}

                <div style={{
                  background:   'rgba(201,168,76,0.15)',
                  borderRadius: '10px',
                  padding:      '14px',
                  marginTop:    '8px',
                }}>
                  <div style={{ color: '#8A7050', fontSize: '12px', marginBottom: '4px' }}>
                    Original Price
                  </div>
                  <div style={{ color: '#C9A84C', fontSize: '24px', fontWeight: '700' }}>
                    ₹{calculated.original.toLocaleString()}
                  </div>
                </div>

                {form.actualSoldPrice && parseFloat(form.actualSoldPrice) !== calculated.original && (
                  <div style={{
                    background:   'rgba(231,76,60,0.1)',
                    borderRadius: '10px',
                    padding:      '12px',
                    border:       '1px solid rgba(231,76,60,0.3)',
                  }}>
                    <div style={{ color: '#8A7050', fontSize: '12px' }}>Bargain Discount</div>
                    <div style={{ color: '#E74C3C', fontSize: '18px', fontWeight: '700' }}>
                      -₹{(calculated.original - parseFloat(form.actualSoldPrice)).toLocaleString()}
                    </div>
                  </div>
                )}

                <div style={{
                  background:   'linear-gradient(135deg, #C9A84C, #E8C97A)',
                  borderRadius: '12px',
                  padding:      '16px',
                  textAlign:    'center',
                }}>
                  <div style={{ color: '#1A1208', fontSize: '12px', fontWeight: '600' }}>
                    FINAL AMOUNT
                  </div>
                  <div style={{ color: '#1A1208', fontSize: '32px', fontWeight: '700' }}>
                    ₹{form.actualSoldPrice
                      ? (parseFloat(form.actualSoldPrice) - calculated.ogDeduct - calculated.osDeduct).toLocaleString()
                      : calculated.total.toLocaleString()}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                color:     '#5C4A2A',
                padding:   '40px 20px',
                fontSize:  '14px',
              }}>
                Enter weight and rate to see calculation
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}