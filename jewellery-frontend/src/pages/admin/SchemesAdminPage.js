import React, { useState, useEffect, useCallback } from 'react';
import { FaLayerGroup, FaPlus, FaTimes, FaSearch } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../utils/api';

export default function SchemesAdminPage() {
  const { lang }  = useLanguage();
  const [tab,     setTab]     = useState('applications'); // 'applications' | 'plans'
  const [apps,    setApps]    = useState([]);
  const [plans,   setPlans]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [status,  setStatus]  = useState('active');
  const [showEnroll, setShowEnroll] = useState(false);
  const [showPay,    setShowPay]    = useState(null);
  const [showPlan,   setShowPlan]   = useState(false);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status, limit:50, ...(search && { search }) });
      const res = await API.get(`/scheme-applications?${params}`);
      setApps(res.data.data || []);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  }, [status, search]);

  const fetchPlans = useCallback(async () => {
    try {
      const res = await API.get('/schemes');
      setPlans(res.data.data || []);
    } catch(err) { console.error(err); }
  }, []);

  useEffect(() => { fetchApps(); fetchPlans(); }, [fetchApps, fetchPlans]);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaLayerGroup color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'పథక నిర్వహణ' : 'Scheme Management'}
          </h1>
        </div>
        <div style={{ display:'flex', gap:'10px' }}>
          <button onClick={() => setShowPlan(true)} className="btn-outline" style={{ padding:'9px 16px', fontSize:'13px' }}>
            + New Plan
          </button>
          <button onClick={() => setShowEnroll(true)} className="btn-gold" style={{ padding:'10px 20px' }}>
            <FaPlus size={13}/> Enroll Customer
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'4px', background:'#F5F5F5', borderRadius:'12px', padding:'4px', marginBottom:'20px', width:'fit-content' }}>
        {[
          { key:'applications', label:'Enrollments' },
          { key:'plans',        label:'Scheme Plans' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding:'8px 20px', borderRadius:'10px', fontSize:'14px', fontWeight:'600', cursor:'pointer', transition:'all 0.2s', border:'none',
            background: tab===t.key ? '#FFFFFF' : 'transparent',
            color:      tab===t.key ? '#1A1208'  : '#8A7050',
            boxShadow:  tab===t.key ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
          }}>{t.label}</button>
        ))}
      </div>

      {/* Enrollments Tab */}
      {tab === 'applications' && (
        <>
          <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
            <div style={{ flex:1, minWidth:'220px', display:'flex', alignItems:'center', background:'#FFFFFF', border:'1.5px solid #E8E0D0', borderRadius:'10px', padding:'0 14px', gap:'10px' }}>
              <FaSearch color="#C9A84C" size={14}/>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by customer name or phone"
                style={{ border:'none', outline:'none', flex:1, padding:'10px 0', fontSize:'14px', color:'#2D2010', background:'transparent' }}/>
            </div>
            {['active','completed','cancelled'].map(s => (
              <button key={s} onClick={() => setStatus(s)} style={{
                padding:'9px 16px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer',
                background: status===s ? '#1A1208' : '#FFFFFF',
                color:      status===s ? '#C9A84C' : '#6B5B3E',
                border:     `1.5px solid ${status===s ? '#C9A84C' : '#E8E0D0'}`,
              }}>{s.charAt(0).toUpperCase()+s.slice(1)}</button>
            ))}
          </div>

          {loading ? (
            <div className="loading-spinner"><div className="spinner"/></div>
          ) : apps.length === 0 ? (
            <div style={{ textAlign:'center', padding:'60px', color:'#8A7050' }}>No enrollments found</div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              {apps.map(app => {
                const now       = new Date();
                const overdue   = app.payments?.filter(p => p.status !== 'paid' && new Date(p.dueDate) < now);
                const nextDue   = app.payments?.find(p => p.status === 'due');
                const progress  = Math.round((app.monthsCompleted / (app.scheme?.durationMonths || 11)) * 100);

                return (
                  <div key={app._id} style={{ background:'#FFFFFF', borderRadius:'14px', padding:'20px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', border:`1px solid ${overdue?.length > 0 ? '#FFCDD2' : 'rgba(201,168,76,0.15)'}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px', marginBottom:'14px' }}>
                      <div>
                        <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'4px' }}>
                          <span style={{ fontSize:'16px', fontWeight:'700', color:'#1A1208' }}>{app.customer?.name}</span>
                          {overdue?.length > 0 && <span style={{ background:'#FFF3F3', color:'#E74C3C', padding:'2px 9px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>⚠ {overdue.length} overdue</span>}
                        </div>
                        <div style={{ fontSize:'13px', color:'#6B5B3E' }}>
                          📞 {app.customer?.phone} &nbsp;|&nbsp; 📋 {app.scheme?.name}
                        </div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontSize:'12px', color:'#8A7050' }}>Total Paid</div>
                        <div style={{ fontSize:'20px', fontWeight:'700', color:'#27AE60' }}>₹{app.totalPaid?.toLocaleString()}</div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginBottom:'12px' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px', color:'#8A7050', marginBottom:'4px' }}>
                        <span>{app.monthsCompleted} / {app.scheme?.durationMonths} months completed</span>
                        <span>{progress}%</span>
                      </div>
                      <div style={{ background:'#F5EDD8', borderRadius:'4px', height:'8px', overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${progress}%`, background:'linear-gradient(90deg, #C9A84C, #E8C97A)', borderRadius:'4px', transition:'width 0.3s' }}/>
                      </div>
                    </div>

                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'10px' }}>
                      <div style={{ fontSize:'13px', color:'#6B5B3E' }}>
                        {nextDue ? `Next due: ₹${nextDue.amount?.toLocaleString()} on ${new Date(nextDue.dueDate).toLocaleDateString('en-IN')}` : app.status === 'completed' ? '🎉 Scheme completed!' : 'No upcoming payments'}
                      </div>
                      {app.status === 'active' && (
                        <button onClick={() => setShowPay(app)} style={{ background:'#1A1208', color:'#C9A84C', border:'1px solid #C9A84C', padding:'7px 18px', borderRadius:'8px', fontSize:'13px', fontWeight:'600', cursor:'pointer' }}>
                          Record Payment
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Plans Tab */}
      {tab === 'plans' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:'20px' }}>
          {plans.map(plan => (
            <div key={plan._id} style={{ background:'#FFFFFF', borderRadius:'16px', padding:'24px', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', border:'1px solid rgba(201,168,76,0.15)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
                <h3 style={{ fontSize:'17px', fontWeight:'700', color:'#1A1208' }}>{plan.name}</h3>
                <span style={{ background: plan.isActive ? '#F0FFF4' : '#F5F5F5', color: plan.isActive ? '#27AE60' : '#888', padding:'3px 10px', borderRadius:'8px', fontSize:'12px', fontWeight:'600' }}>
                  {plan.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'14px' }}>
                <div style={{ background:'#FDF8F0', padding:'12px', borderRadius:'10px', textAlign:'center' }}>
                  <div style={{ fontSize:'11px', color:'#8A7050', marginBottom:'3px' }}>Monthly</div>
                  <div style={{ fontSize:'22px', fontWeight:'700', color:'#C9A84C' }}>₹{plan.monthlyAmount?.toLocaleString()}</div>
                </div>
                <div style={{ background:'#FDF8F0', padding:'12px', borderRadius:'10px', textAlign:'center' }}>
                  <div style={{ fontSize:'11px', color:'#8A7050', marginBottom:'3px' }}>Duration</div>
                  <div style={{ fontSize:'22px', fontWeight:'700', color:'#C9A84C' }}>{plan.durationMonths}m</div>
                </div>
              </div>
              <p style={{ fontSize:'13px', color:'#6B5B3E', lineHeight:'1.5' }}>{plan.benefitDescription}</p>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showEnroll && <EnrollModal plans={plans} onClose={() => setShowEnroll(false)} onSuccess={() => { setShowEnroll(false); fetchApps(); }}/>}
      {showPay    && <RecordPaymentModal app={showPay} onClose={() => setShowPay(null)} onSuccess={() => { setShowPay(null); fetchApps(); }}/>}
      {showPlan   && <CreatePlanModal onClose={() => setShowPlan(false)} onSuccess={() => { setShowPlan(false); fetchPlans(); }}/>}
    </div>
  );
}

// ── Enroll Customer Modal ──────────────────────────────────────────────────
function EnrollModal({ plans, onClose, onSuccess }) {
  const [customers, setCustomers] = useState([]);
  const [form, setForm]           = useState({ customerId:'', schemeId:'', startDate:'' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const [custSearch, setCustSearch] = useState('');

  useEffect(() => {
    API.get('/auth/users').then(res => setCustomers((res.data.data || []).filter(u => u.role === 'customer'))).catch(()=>{});
  }, []);

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(custSearch.toLowerCase()) ||
    c.phone?.includes(custSearch)
  );

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await API.post('/scheme-applications', form);
      onSuccess();
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to enroll');
    } finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' };

  return (
    <Modal title="Enroll Customer in Scheme" onClose={onClose}>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom:'16px' }}>
          <label style={lbl}>Search Customer</label>
          <input value={custSearch} onChange={e => setCustSearch(e.target.value)} style={inp} placeholder="Type name or phone"/>
          {custSearch && filtered.length > 0 && (
            <div style={{ border:'1px solid #E8E0D0', borderRadius:'8px', marginTop:'4px', maxHeight:'160px', overflowY:'auto', background:'#FFFFFF' }}>
              {filtered.map(c => (
                <div key={c._id} onClick={() => { setForm(prev => ({...prev, customerId: c._id})); setCustSearch(c.name + ' — ' + c.phone); }}
                  style={{ padding:'10px 14px', cursor:'pointer', fontSize:'14px', color:'#2D2010', borderBottom:'1px solid #F5F5F5' }}
                  onMouseEnter={e => e.currentTarget.style.background='#FDF8F0'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                >
                  {c.name} — {c.phone}
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ marginBottom:'16px' }}>
          <label style={lbl}>Select Scheme Plan *</label>
          <select value={form.schemeId} onChange={e => setForm(prev => ({...prev, schemeId:e.target.value}))} required style={inp}>
            <option value="">-- Choose a plan --</option>
            {plans.filter(p => p.isActive).map(p => (
              <option key={p._id} value={p._id}>{p.name} — ₹{p.monthlyAmount}/month × {p.durationMonths} months</option>
            ))}
          </select>
        </div>
        <div style={{ marginBottom:'20px' }}>
          <label style={lbl}>Start Date</label>
          <input type="date" value={form.startDate} onChange={e => setForm(prev => ({...prev, startDate: e.target.value}))} style={inp}/>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting || !form.customerId || !form.schemeId} className="btn-gold" style={{ padding:'11px 28px' }}>
            {submitting ? 'Enrolling...' : 'Enroll Customer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Record Payment Modal ───────────────────────────────────────────────────
function RecordPaymentModal({ app, onClose, onSuccess }) {
  const duePayments = app.payments?.filter(p => p.status !== 'paid') || [];
  const [monthNumber, setMonthNumber] = useState(duePayments[0]?.monthNumber || 1);
  const [amount,  setAmount]  = useState(app.scheme?.monthlyAmount || '');
  const [mode,    setMode]    = useState('cash');
  const [ref,     setRef]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,   setError]   = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await API.post(`/scheme-applications/${app._id}/pay`, {
        monthNumber: parseInt(monthNumber), amount: parseFloat(amount), paymentMode: mode, referenceNumber: ref,
      });
      onSuccess();
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    } finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' };

  return (
    <Modal title={`Record Payment — ${app.customer?.name}`} onClose={onClose}>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <div style={{ background:'#FDF8F0', borderRadius:'12px', padding:'14px', marginBottom:'20px', fontSize:'14px', color:'#2D2010' }}>
        <strong>{app.scheme?.name}</strong> — {app.monthsCompleted} of {app.scheme?.durationMonths} months paid
      </div>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom:'16px' }}>
          <label style={lbl}>Month Number *</label>
          <select value={monthNumber} onChange={e => setMonthNumber(e.target.value)} style={inp}>
            {duePayments.map(p => (
              <option key={p.monthNumber} value={p.monthNumber}>Month {p.monthNumber} — Due: {new Date(p.dueDate).toLocaleDateString('en-IN')}</option>
            ))}
          </select>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'16px' }}>
          <div><label style={lbl}>Amount (₹) *</label><input type="number" value={amount} onChange={e => setAmount(e.target.value)} required style={inp}/></div>
          <div><label style={lbl}>Payment Mode *</label>
            <select value={mode} onChange={e => setMode(e.target.value)} style={inp}>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
            </select>
          </div>
        </div>
        {mode !== 'cash' && (
          <div style={{ marginBottom:'16px' }}><label style={lbl}>Reference Number</label><input value={ref} onChange={e => setRef(e.target.value)} style={inp} placeholder="UPI/Card ref"/></div>
        )}
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 28px' }}>
            {submitting ? 'Saving...' : 'Record Payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Create Plan Modal ──────────────────────────────────────────────────────
function CreatePlanModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name:'', monthlyAmount:'', durationMonths:'11', benefitDescription:'', bonusAmount:'' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await API.post('/schemes', { ...form, monthlyAmount: parseFloat(form.monthlyAmount), durationMonths: parseInt(form.durationMonths), bonusAmount: parseFloat(form.bonusAmount)||0 });
      onSuccess();
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to create plan');
    } finally { setSubmitting(false); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' };

  return (
    <Modal title="Create New Scheme Plan" onClose={onClose}>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ display:'flex', flexDirection:'column', gap:'14px', marginBottom:'20px' }}>
          <div><label style={lbl}>Plan Name *</label><input name="name" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} required style={inp} placeholder="e.g. Gold Savings Plan"/></div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
            <div><label style={lbl}>Monthly Amount (₹) *</label><input type="number" value={form.monthlyAmount} onChange={e => setForm(p=>({...p,monthlyAmount:e.target.value}))} required style={inp}/></div>
            <div><label style={lbl}>Duration (months) *</label><input type="number" value={form.durationMonths} onChange={e => setForm(p=>({...p,durationMonths:e.target.value}))} required style={inp}/></div>
            <div><label style={lbl}>Bonus Amount (₹)</label><input type="number" value={form.bonusAmount} onChange={e => setForm(p=>({...p,bonusAmount:e.target.value}))} style={inp} placeholder="Free month value"/></div>
          </div>
          <div><label style={lbl}>Benefit Description *</label><input value={form.benefitDescription} onChange={e => setForm(p=>({...p,benefitDescription:e.target.value}))} required style={inp} placeholder="e.g. 12th month free"/></div>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 28px' }}>
            {submitting ? 'Creating...' : 'Create Plan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div style={{ background:'#FFFFFF', borderRadius:'20px', padding:'28px', width:'100%', maxWidth: wide ? '720px' : '500px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h2 style={{ fontSize:'18px', fontWeight:'700', color:'#1A1208' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'#F5F5F5', border:'none', width:'32px', height:'32px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#6B5B3E' }}><FaTimes size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}