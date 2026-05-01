import React, { useState, useEffect, useCallback } from 'react';
import {
  FaHandHoldingUsd, FaSearch, FaPlus, FaTimes,
  FaCheckCircle, FaExclamationTriangle, FaClock
} from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth }     from '../../context/AuthContext';
import API             from '../../utils/api';

export default function LoansPage() {
  const { lang }   = useLanguage();
  const { user }   = useAuth();

  const [loans,     setLoans]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [status,    setStatus]    = useState('');
  const [showAdd,   setShowAdd]   = useState(false);
  const [selected,  setSelected]  = useState(null); // loan detail view
  const [showRepay, setShowRepay] = useState(null); // repayment modal

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...(search && { search }),
        ...(status && { status }),
        limit: 50,
      });
      const res = await API.get(`/loans?${params}`);
      setLoans(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => { fetchLoans(); }, [fetchLoans]);

  const statusColor = (s, isOverdue) => {
    if (isOverdue) return { bg: '#FFF3F3', color: '#E74C3C', label: 'Overdue' };
    if (s === 'active') return { bg: '#F0FFF4', color: '#27AE60', label: 'Active' };
    if (s === 'closed') return { bg: '#F5F5F5', color: '#888',    label: 'Closed' };
    return { bg: '#FFF8E1', color: '#F39C12', label: s };
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaHandHoldingUsd color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'బంగారు రుణాలు' : 'Gold Loans'}
          </h1>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-gold" style={{ padding:'10px 20px' }}>
          <FaPlus size={13}/> {lang==='te' ? 'నూతన రుణం' : 'New Loan'}
        </button>
      </div>

      {/* Search & Filter */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:'220px', display:'flex', alignItems:'center', background:'#FFFFFF', border:'1.5px solid #E8E0D0', borderRadius:'10px', padding:'0 14px', gap:'10px' }}>
          <FaSearch color="#C9A84C" size={14}/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={lang==='te' ? 'పేరు లేదా రుణ నంబర్ వెతకండి' : 'Search by name, phone or loan number'}
            style={{ border:'none', outline:'none', flex:1, padding:'10px 0', fontSize:'14px', color:'#2D2010', background:'transparent' }}
          />
          {search && <button onClick={() => setSearch('')} style={{ background:'none', color:'#8A7050' }}><FaTimes size={13}/></button>}
        </div>
        {['', 'active', 'closed', 'overdue'].map(s => (
          <button key={s} onClick={() => setStatus(s)} style={{
            padding:'9px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer', transition:'all 0.2s',
            background: status===s ? '#1A1208' : '#FFFFFF',
            color:      status===s ? '#C9A84C' : '#6B5B3E',
            border:     `1.5px solid ${status===s ? '#C9A84C' : '#E8E0D0'}`,
          }}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Loans List */}
      {loading ? (
        <div className="loading-spinner"><div className="spinner"/></div>
      ) : loans.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px 0', color:'#8A7050' }}>
          <FaHandHoldingUsd size={48} style={{ marginBottom:'16px', opacity:0.3 }}/>
          <p style={{ fontSize:'16px' }}>No loans found</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
          {loans.map(loan => {
            const sc = statusColor(loan.status, loan.isOverdue);
            return (
              <div key={loan._id} style={{
                background:'#FFFFFF', borderRadius:'14px', padding:'20px',
                boxShadow:'0 2px 12px rgba(0,0,0,0.05)',
                border:`1px solid ${loan.isOverdue ? '#FFCDD2' : 'rgba(201,168,76,0.15)'}`,
                cursor:'pointer', transition:'all 0.2s',
              }}
              onClick={() => setSelected(loan)}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'}
              >
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'6px' }}>
                      <span style={{ fontSize:'16px', fontWeight:'700', color:'#1A1208' }}>{loan.customerName}</span>
                      <span style={{ background:sc.bg, color:sc.color, padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>
                        {loan.isOverdue ? '⚠ Overdue' : sc.label}
                      </span>
                    </div>
                    <div style={{ display:'flex', gap:'20px', flexWrap:'wrap', fontSize:'13px', color:'#6B5B3E' }}>
                      <span>📞 {loan.customerPhone}</span>
                      <span>🔖 {loan.loanNumber}</span>
                      <span>📅 Due: {new Date(loan.dueDate).toLocaleDateString('en-IN')}</span>
                    </div>
                    {/* Pledged items */}
                    <div style={{ marginTop:'8px', fontSize:'12px', color:'#8A7050' }}>
                      Items: {loan.pledgedItems?.map(i => `${i.description} (${i.weight}g)`).join(', ')}
                    </div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'2px' }}>Outstanding</div>
                    <div style={{ fontSize:'22px', fontWeight:'700', color: loan.isOverdue ? '#E74C3C' : '#C9A84C' }}>
                      ₹{(loan.totalOutstanding || loan.loanAmount)?.toLocaleString()}
                    </div>
                    {loan.accruedInterest > 0 && (
                      <div style={{ fontSize:'11px', color:'#F39C12' }}>
                        incl. ₹{loan.accruedInterest?.toLocaleString()} interest
                      </div>
                    )}
                    {user?.role === 'owner' || user?.role === 'staff' ? (
                      <button
                        onClick={e => { e.stopPropagation(); setShowRepay(loan); }}
                        style={{ marginTop:'8px', background:'#1A1208', color:'#C9A84C', border:'1px solid #C9A84C', padding:'6px 16px', borderRadius:'8px', fontSize:'13px', fontWeight:'600', cursor:'pointer' }}
                      >
                        Record Repayment
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Loan Modal */}
      {showAdd && <AddLoanModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); fetchLoans(); }}/>}

      {/* Loan Detail Modal */}
      {selected && <LoanDetailModal loan={selected} onClose={() => setSelected(null)} onRepay={() => { setShowRepay(selected); setSelected(null); }}/>}

      {/* Repayment Modal */}
      {showRepay && <RepaymentModal loan={showRepay} onClose={() => setShowRepay(null)} onSuccess={() => { setShowRepay(null); fetchLoans(); }}/>}
    </div>
  );
}

// ── Add Loan Modal ─────────────────────────────────────────────────────────
function AddLoanModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    customerName:'', customerPhone:'', customerAddress:'',
    loanAmount:'', interestRate:'2', dueDate:'',
    totalWeight:'', notes:'',
    pledgedItems:[{ description:'', weight:'', purity:'916' }],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleItemChange = (i, field, value) => {
    setForm(prev => {
      const items = [...prev.pledgedItems];
      items[i] = { ...items[i], [field]: value };
      // Auto-calculate total weight
      const total = items.reduce((sum, it) => sum + (parseFloat(it.weight)||0), 0);
      return { ...prev, pledgedItems: items, totalWeight: total.toFixed(2) };
    });
  };

  const addItem = () => setForm(prev => ({
    ...prev,
    pledgedItems: [...prev.pledgedItems, { description:'', weight:'', purity:'916' }]
  }));

  const removeItem = i => setForm(prev => ({
    ...prev,
    pledgedItems: prev.pledgedItems.filter((_, idx) => idx !== i)
  }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await API.post('/loans', {
        ...form,
        loanAmount:   parseFloat(form.loanAmount),
        interestRate: parseFloat(form.interestRate),
        totalWeight:  parseFloat(form.totalWeight),
        pledgedItems: form.pledgedItems.map(it => ({
          ...it, weight: parseFloat(it.weight)
        })),
      });
      onSuccess();
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to create loan');
    } finally {
      setSubmitting(false);
    }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' };

  return (
    <Modal title="New Gold Loan" onClose={onClose} wide>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'16px' }}>
          <div><label style={lbl}>Customer Name *</label><input name="customerName" value={form.customerName} onChange={handleChange} required style={inp} placeholder="Full name"/></div>
          <div><label style={lbl}>Phone *</label><input name="customerPhone" value={form.customerPhone} onChange={handleChange} required style={inp} placeholder="Mobile number"/></div>
          <div style={{ gridColumn:'1/-1' }}><label style={lbl}>Address</label><input name="customerAddress" value={form.customerAddress} onChange={handleChange} style={inp} placeholder="Full address"/></div>
        </div>

        {/* Pledged Items */}
        <div style={{ marginBottom:'16px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
            <label style={{ ...lbl, marginBottom:0 }}>Pledged Gold Items *</label>
            <button type="button" onClick={addItem} style={{ background:'#FDF8F0', color:'#A07830', border:'1px solid #C9A84C', padding:'5px 12px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer' }}>+ Add Item</button>
          </div>
          {form.pledgedItems.map((item, i) => (
            <div key={i} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr auto', gap:'10px', marginBottom:'10px', alignItems:'end' }}>
              <div><label style={{ ...lbl, fontSize:'11px' }}>Description</label><input value={item.description} onChange={e => handleItemChange(i,'description',e.target.value)} style={inp} placeholder="e.g. Gold chain, 2 bangles"/></div>
              <div><label style={{ ...lbl, fontSize:'11px' }}>Weight (g)</label><input type="number" step="0.01" value={item.weight} onChange={e => handleItemChange(i,'weight',e.target.value)} style={inp} placeholder="0"/></div>
              <div><label style={{ ...lbl, fontSize:'11px' }}>Purity</label>
                <select value={item.purity} onChange={e => handleItemChange(i,'purity',e.target.value)} style={inp}>
                  <option value="916">22KT</option>
                  <option value="750">18KT</option>
                  <option value="585">14KT</option>
                </select>
              </div>
              {form.pledgedItems.length > 1 && (
                <button type="button" onClick={() => removeItem(i)} style={{ background:'#FFF3F3', color:'#E74C3C', border:'none', padding:'10px', borderRadius:'8px', cursor:'pointer', marginBottom:'0' }}><FaTimes size={13}/></button>
              )}
            </div>
          ))}
          <div style={{ background:'#FDF8F0', padding:'10px 14px', borderRadius:'8px', fontSize:'13px', color:'#A07830', fontWeight:'600' }}>
            Total Weight: {form.totalWeight || 0} grams
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'16px', marginBottom:'20px' }}>
          <div><label style={lbl}>Loan Amount (₹) *</label><input name="loanAmount" value={form.loanAmount} onChange={handleChange} type="number" required style={inp} placeholder="Amount given"/></div>
          <div><label style={lbl}>Interest Rate (% per month) *</label><input name="interestRate" value={form.interestRate} onChange={handleChange} type="number" step="0.1" required style={inp}/></div>
          <div><label style={lbl}>Due Date *</label><input name="dueDate" value={form.dueDate} onChange={handleChange} type="date" required style={inp}/></div>
          <div style={{ gridColumn:'1/-1' }}><label style={lbl}>Notes</label><input name="notes" value={form.notes} onChange={handleChange} style={inp} placeholder="Optional notes"/></div>
        </div>

        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 28px' }}>
            {submitting ? 'Creating...' : 'Create Loan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Loan Detail Modal ──────────────────────────────────────────────────────
function LoanDetailModal({ loan, onClose, onRepay }) {
  return (
    <Modal title={`Loan: ${loan.loanNumber}`} onClose={onClose} wide>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'20px' }}>
        {[
          { label:'Customer',    value: loan.customerName },
          { label:'Phone',       value: loan.customerPhone },
          { label:'Address',     value: loan.customerAddress || '—' },
          { label:'Loan Amount', value: `₹${loan.loanAmount?.toLocaleString()}` },
          { label:'Interest Rate', value: `${loan.interestRate}% per month` },
          { label:'Start Date',  value: new Date(loan.startDate).toLocaleDateString('en-IN') },
          { label:'Due Date',    value: new Date(loan.dueDate).toLocaleDateString('en-IN') },
          { label:'Total Repaid', value: `₹${loan.totalRepaid?.toLocaleString()}` },
          { label:'Accrued Interest', value: `₹${loan.accruedInterest?.toLocaleString() || 0}`, highlight: true },
          { label:'Total Outstanding', value: `₹${loan.totalOutstanding?.toLocaleString() || loan.loanAmount?.toLocaleString()}`, highlight: true },
        ].map((item, i) => (
          <div key={i} style={{ background: item.highlight ? '#FDF8F0' : '#F9F9F9', borderRadius:'10px', padding:'12px 16px' }}>
            <div style={{ fontSize:'11px', color:'#8A7050', fontWeight:'600', textTransform:'uppercase', marginBottom:'4px' }}>{item.label}</div>
            <div style={{ fontSize:'16px', fontWeight:'600', color: item.highlight ? '#C9A84C' : '#1A1208' }}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* Pledged Items */}
      <div style={{ marginBottom:'20px' }}>
        <h4 style={{ fontSize:'14px', fontWeight:'600', color:'#1A1208', marginBottom:'10px' }}>Pledged Items</h4>
        {loan.pledgedItems?.map((item, i) => (
          <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'10px 14px', background:'#FDF8F0', borderRadius:'8px', marginBottom:'8px', fontSize:'14px' }}>
            <span style={{ color:'#2D2010', fontWeight:'500' }}>{item.description}</span>
            <span style={{ color:'#6B5B3E' }}>{item.weight}g — {item.purity}</span>
          </div>
        ))}
      </div>

      {/* Repayment History */}
      {loan.repayments?.length > 0 && (
        <div style={{ marginBottom:'20px' }}>
          <h4 style={{ fontSize:'14px', fontWeight:'600', color:'#1A1208', marginBottom:'10px' }}>Repayment History</h4>
          {loan.repayments.map((rep, i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'10px 14px', background:'#F0FFF4', borderRadius:'8px', marginBottom:'6px', fontSize:'13px' }}>
              <span style={{ color:'#27AE60', fontWeight:'600' }}>₹{rep.amount?.toLocaleString()}</span>
              <span style={{ color:'#6B5B3E' }}>{rep.paymentMode}</span>
              <span style={{ color:'#8A7050' }}>{new Date(rep.date).toLocaleDateString('en-IN')}</span>
              <span style={{ color:'#8A7050' }}>Balance: ₹{rep.balanceAfter?.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
        <button onClick={onClose} className="btn-outline">Close</button>
        {loan.status === 'active' && (
          <button onClick={onRepay} className="btn-gold" style={{ padding:'11px 24px' }}>
            Record Repayment
          </button>
        )}
      </div>
    </Modal>
  );
}

// ── Repayment Modal ────────────────────────────────────────────────────────
function RepaymentModal({ loan, onClose, onSuccess }) {
  const [amount, setAmount]       = useState('');
  const [mode,   setMode]         = useState('cash');
  const [notes,  setNotes]        = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,  setError]        = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await API.post(`/loans/${loan._id}/repay`, {
        amount: parseFloat(amount), paymentMode: mode, notes,
      });
      onSuccess();
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to record repayment');
    } finally {
      setSubmitting(false);
    }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box' };

  return (
    <Modal title={`Record Repayment — ${loan.customerName}`} onClose={onClose}>
      {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'16px', color:'#C62828', fontSize:'13px' }}>{error}</div>}
      <div style={{ background:'#FDF8F0', borderRadius:'12px', padding:'14px', marginBottom:'20px' }}>
        <div style={{ fontSize:'13px', color:'#8A7050', marginBottom:'4px' }}>Total Outstanding</div>
        <div style={{ fontSize:'28px', fontWeight:'700', color:'#C9A84C' }}>
          ₹{(loan.totalOutstanding || loan.loanAmount)?.toLocaleString()}
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom:'16px' }}>
          <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' }}>Repayment Amount (₹) *</label>
          <input value={amount} onChange={e => setAmount(e.target.value)} type="number" required style={inp} placeholder="Amount paid"/>
        </div>
        <div style={{ marginBottom:'16px' }}>
          <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' }}>Payment Mode *</label>
          <select value={mode} onChange={e => setMode(e.target.value)} style={inp}>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
          </select>
        </div>
        <div style={{ marginBottom:'20px' }}>
          <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase' }}>Notes</label>
          <input value={notes} onChange={e => setNotes(e.target.value)} style={inp} placeholder="Optional notes"/>
        </div>
        <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'11px 24px' }}>
            {submitting ? 'Saving...' : 'Record Payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Reusable Modal ─────────────────────────────────────────────────────────
function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div style={{ background:'#FFFFFF', borderRadius:'20px', padding:'28px', width:'100%', maxWidth: wide ? '700px' : '480px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
          <h2 style={{ fontSize:'18px', fontWeight:'700', color:'#1A1208' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'#F5F5F5', border:'none', width:'32px', height:'32px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#6B5B3E' }}><FaTimes size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}