import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  FaBoxOpen, FaPlus, FaTimes, FaEdit,
  FaTrash, FaEye, FaEyeSlash, FaUpload, FaSearch, FaImage
} from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth }     from '../../context/AuthContext';
import API             from '../../utils/api';

const CATEGORIES = ['ring','chain','necklace','earring','bracelet','bangle','pendant','anklet','coin','idol','other'];
const PURITIES   = [
  { value:'916', label:'916 — 22KT Gold' },
  { value:'750', label:'750 — 18KT Gold' },
  { value:'585', label:'585 — 14KT Gold' },
  { value:'999', label:'999 — Pure Silver' },
  { value:'925', label:'925 — Sterling Silver' },
  { value:'other', label:'Other' },
];
const EMPTY_FORM = {
  name:'', category:'chain', metalType:'gold', purity:'916',
  weightFrom:'', weightTo:'', stockCount:'1',
  description:'', descriptionTelugu:'', costPricePerGram:'',
  isVisible: true,
};

export default function InventoryPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();

  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState('all');      // metal filter
  const [visFilter,  setVisFilter]  = useState('all');      // visibility filter
  const [search,     setSearch]     = useState('');
  const [showForm,   setShowForm]   = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [summary,    setSummary]    = useState(null);
  const [allproducts, setAllProducts] = useState([]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: 100,
        ...(filter !== 'all'        && { metalType: filter }),
        ...(visFilter === 'visible' && { isVisible: 'true' }),
        ...(visFilter === 'hidden'  && { isVisible: 'false' }),
        ...(search                  && { search }),
      });

      const [prodRes, summRes, allRes] = await Promise.all([
           API.get(`/products?${params}`),
           API.get('/products/admin/summary'),
           API.get('/products?limit=1000&includeHidden=true'),
           ]);
     setProducts(prodRes.data.data || []);
     setAllProducts(allRes.data.data || []);
     setSummary(summRes.data.data);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  }, [filter, visFilter, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try { await API.delete(`/products/${id}`); fetchProducts(); }
    catch(err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const handleToggleVisibility = async (id, currentlyVisible) => {
    try {
      const res = await API.patch(`/products/${id}/toggle-visibility`);
      // Show a helpful message
      const msg = currentlyVisible
        ? '✓ Product hidden from customer website. It stays in your inventory.'
        : '✓ Product is now visible on customer website.';
      alert(msg);
      fetchProducts();
    } catch(err) { alert('Failed to update visibility'); }
  };

  const handleStockChange = async (id, action, qty = 1) => {
    try {
      await API.patch(`/products/${id}/stock`, { action, quantity: qty });
      // Update locally without full reload for better UX
      setProducts(prev => prev.map(p =>
        p._id === id
          ? { ...p, stockCount: action === 'add' ? p.stockCount + qty : Math.max(0, p.stockCount - qty) }
          : p
      ));
    } catch(err) { alert(err.response?.data?.message || 'Failed'); }
  };

  // Count hidden products
  const hiddenCount = products.filter(p => !p.isVisible).length;

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'20px', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <FaBoxOpen color="#C9A84C" size={22}/>
          <h1 style={{ fontSize:'24px', fontWeight:'700', color:'#1A1208' }}>
            {lang==='te' ? 'జాబితా నిర్వహణ' : 'Inventory Management'}
          </h1>
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }} className="btn-gold" style={{ padding:'10px 20px' }}>
          <FaPlus size={13}/> {lang==='te' ? 'నూతన వస్తువు' : 'Add New Item'}
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))', gap:'14px', marginBottom:'20px' }}>
          {(summary.byMetal || []).map((m, i) => (
            <div key={i} style={{ background: m._id==='gold' ? '#FDF8F0' : '#F5F5F5', borderRadius:'14px', padding:'16px', border:`1px solid ${m._id==='gold' ? 'rgba(201,168,76,0.3)' : '#E0E0E0'}` }}>
              <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'3px', textTransform:'uppercase', fontWeight:'600' }}>{m._id}</div>
              <div style={{ fontSize:'22px', fontWeight:'700', color: m._id==='gold' ? '#C9A84C' : '#888' }}>{m.totalStock} pcs</div>
              <div style={{ fontSize:'12px', color:'#8A7050' }}>{m.totalItems} types | {m.outOfStock} out of stock</div>
            </div>
          ))}
          <div style={{ background:'#FFF3F3', borderRadius:'14px', padding:'16px', border:'1px solid #FFCDD2' }}>
            <div style={{ fontSize:'12px', color:'#E74C3C', marginBottom:'3px', textTransform:'uppercase', fontWeight:'600' }}>Low Stock</div>
            <div style={{ fontSize:'22px', fontWeight:'700', color:'#E74C3C' }}>
              {(summary.byMetal||[]).reduce((s,m) => s+(m.lowStock||0), 0)} items
            </div>
            <div style={{ fontSize:'12px', color:'#8A7050' }}>3 or fewer pieces</div>
          </div>
        </div>
      )}

      {/* ── IMPORTANT: Visibility Filter Banner ── */}
      {/* This is the key feature — shows hidden products clearly */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'14px', background:'#FFFFFF', borderRadius:'14px', padding:'10px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', border:'1px solid rgba(201,168,76,0.15)', flexWrap:'wrap', alignItems:'center' }}>
        <span style={{ fontSize:'12px', color:'#8A7050', fontWeight:'600', marginRight:'4px' }}>
          {lang==='te' ? 'కనిపించే స్థితి:' : 'VISIBILITY:'}
        </span>

        {/* All button */}
        <button onClick={() => setVisFilter('all')} style={{
          padding:'7px 16px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer', border:'none', transition:'all 0.2s',
          background: visFilter==='all' ? '#1A1208' : '#F5F5F5',
          color:      visFilter==='all' ? '#C9A84C'  : '#6B5B3E',
        }}>
          All ({allproducts.length})
        </button>

        {/* Visible button */}
        <button onClick={() => setVisFilter('visible')} style={{
          padding:'7px 16px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer', border:'none', transition:'all 0.2s',
          background: visFilter==='visible' ? '#27AE60' : '#F0FFF4',
          color:      visFilter==='visible' ? '#FFFFFF'  : '#27AE60',
        }}>
          <FaEye size={12} style={{ marginRight:'5px' }}/>
          {lang==='te' ? 'కనిపిస్తున్నాయి' : 'Visible on Website'} ({allproducts.filter(p=>p.isVisible).length})
        </button>

        {/* Hidden button — with red badge if any hidden */}
        <button onClick={() => setVisFilter('hidden')} style={{
          padding:'7px 16px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer', border:'none', transition:'all 0.2s',
          background: visFilter==='hidden' ? '#E74C3C' : '#FFF3F3',
          color:      visFilter==='hidden' ? '#FFFFFF'  : '#E74C3C',
          display:'flex', alignItems:'center', gap:'6px',
        }}>
          <FaEyeSlash size={12}/>
          {lang==='te' ? 'దాచబడ్డాయి' : 'Hidden from Website'} ({allproducts.filter(p=>!p.isVisible).length})
        </button>

        {/* Helpful tip when hidden filter is selected */}
        {visFilter === 'hidden' && (
          <span style={{ fontSize:'12px', color:'#E74C3C', marginLeft:'4px', fontStyle:'italic' }}>
            ← Click "Show" on any card below to make it visible again
          </span>
        )}
      </div>

      {/* Metal + Search filters */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', background:'#FFFFFF', border:'1.5px solid #E8E0D0', borderRadius:'10px', padding:'0 14px', gap:'10px', flex:'1', minWidth:'200px', maxWidth:'360px' }}>
          <FaSearch color="#C9A84C" size={14}/>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name..."
            style={{ border:'none', outline:'none', flex:1, padding:'9px 0', fontSize:'14px', color:'#2D2010', background:'transparent' }}/>
          {search && <button onClick={() => setSearch('')} style={{ background:'none', color:'#8A7050', border:'none', cursor:'pointer' }}><FaTimes size={12}/></button>}
        </div>
        {['all','gold','silver'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding:'9px 18px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', cursor:'pointer',
            background: filter===f ? '#1A1208' : '#FFFFFF',
            color:      filter===f ? '#C9A84C' : '#6B5B3E',
            border:     `1.5px solid ${filter===f ? '#C9A84C' : '#E8E0D0'}`,
          }}>
            {f === 'all' ? 'All Metals' : f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="loading-spinner"><div className="spinner"/></div>
      ) : products.length === 0 ? (
        <div style={{ textAlign:'center', padding:'80px 0', color:'#8A7050' }}>
          <FaBoxOpen size={48} style={{ marginBottom:'16px', opacity:0.3 }}/>
          {visFilter === 'hidden' ? (
            <>
              <p style={{ fontSize:'16px', fontWeight:'600' }}>No hidden products</p>
              <p style={{ fontSize:'14px', marginTop:'8px' }}>All your products are currently visible on the customer website</p>
              <button onClick={() => setVisFilter('all')} className="btn-gold" style={{ marginTop:'16px', padding:'10px 24px' }}>View All Products</button>
            </>
          ) : (
            <>
              <p style={{ fontSize:'16px' }}>No products found</p>
              <button onClick={() => { setEditItem(null); setShowForm(true); }} className="btn-gold" style={{ marginTop:'16px', padding:'10px 24px' }}>Add First Product</button>
            </>
          )}
        </div>
      ) : (
        <>
          {/* Section header */}
          <div style={{ marginBottom:'14px', display:'flex', alignItems:'center', gap:'10px' }}>
            {visFilter === 'hidden' && (
              <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'10px 16px', fontSize:'13px', color:'#C62828', width:'100%' }}>
                <strong>⚠ These products are hidden from customers.</strong> Click the <strong>"Show"</strong> button on any card to make it visible on your website again.
              </div>
            )}
            {visFilter === 'visible' && (
              <div style={{ background:'#F0FFF4', border:'1px solid #C8E6C9', borderRadius:'10px', padding:'10px 16px', fontSize:'13px', color:'#1A5C2A', width:'100%' }}>
                <strong>✓ These products are visible to customers</strong> on your website. Click <strong>"Hide"</strong> to remove from website temporarily.
              </div>
            )}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:'18px' }}>
            {products.map(product => (
              <ProductCard
                key={product._id}
                product={product}
                user={user}
                onEdit={() => { setEditItem(product); setShowForm(true); }}
                onDelete={() => handleDelete(product._id, product.name)}
                onToggleVisibility={() => handleToggleVisibility(product._id, product.isVisible)}
                onStockChange={handleStockChange}
              />
            ))}
          </div>
        </>
      )}

      {showForm && (
        <ProductFormModal
          product={editItem}
          user={user}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          onSuccess={() => { setShowForm(false); setEditItem(null); fetchProducts(); }}
        />
      )}
    </div>
  );
}

// ── Product Card ───────────────────────────────────────────────────────────
function ProductCard({ product, user, onEdit, onDelete, onToggleVisibility, onStockChange }) {
  const [qty, setQty] = useState(1);
  const purityLabel = { '916':'22KT','750':'18KT','585':'14KT','999':'999','925':'925' }[product.purity] || product.purity;
  const imgUrl      = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=300&q=80';

  return (
    <div style={{
      background:'#FFFFFF', borderRadius:'16px', overflow:'hidden',
      boxShadow:'0 2px 14px rgba(0,0,0,0.07)',
      border: product.isVisible ? '1px solid rgba(201,168,76,0.15)' : '2px dashed #FFCDD2',
      transition:'all 0.2s',
      opacity: product.isVisible ? 1 : 0.85,
    }}
    onMouseEnter={e => e.currentTarget.style.boxShadow='0 6px 24px rgba(0,0,0,0.12)'}
    onMouseLeave={e => e.currentTarget.style.boxShadow='0 2px 14px rgba(0,0,0,0.07)'}
    >
      {/* Hidden banner at top */}
      {!product.isVisible && (
        <div style={{ background:'#E74C3C', color:'#FFFFFF', textAlign:'center', padding:'6px', fontSize:'12px', fontWeight:'700', letterSpacing:'1px' }}>
          🚫 HIDDEN FROM CUSTOMER WEBSITE
        </div>
      )}

      {/* Image */}
      <div style={{ position:'relative', height:'180px', overflow:'hidden', background:'#F5EDD8' }}>
        <img src={imgUrl} alt={product.name}
          style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.4s', filter: product.isVisible ? 'none' : 'grayscale(40%)' }}
          onMouseEnter={e => e.target.style.transform='scale(1.07)'}
          onMouseLeave={e => e.target.style.transform='scale(1)'}
          onError={e => { e.target.src='https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=300&q=80'; }}
        />
        <div style={{ position:'absolute', top:'10px', left:'10px', display:'flex', gap:'6px' }}>
          <span style={{ background: product.metalType==='gold' ? 'linear-gradient(135deg,#C9A84C,#E8C97A)' : 'linear-gradient(135deg,#9E9E9E,#E0E0E0)', color: product.metalType==='gold'?'#1A1208':'#333', padding:'3px 9px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>
            {product.metalType.toUpperCase()}
          </span>
          <span style={{ background:'rgba(26,18,8,0.8)', color:'#E8C97A', padding:'3px 9px', borderRadius:'8px', fontSize:'11px', fontWeight:'700' }}>
            {purityLabel}
          </span>
        </div>
        {product.images?.length > 1 && (
          <div style={{ position:'absolute', bottom:'10px', right:'10px', background:'rgba(0,0,0,0.6)', color:'#FFFFFF', padding:'3px 8px', borderRadius:'8px', fontSize:'11px', display:'flex', alignItems:'center', gap:'4px' }}>
            <FaImage size={10}/> {product.images.length}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding:'16px' }}>
        <h3 style={{ fontSize:'15px', fontWeight:'700', color:'#1A1208', marginBottom:'5px' }}>{product.name}</h3>
        <div style={{ display:'flex', gap:'12px', fontSize:'12px', color:'#6B5B3E', marginBottom:'10px', flexWrap:'wrap' }}>
          <span style={{ textTransform:'capitalize' }}>📦 {product.category}</span>
          <span>⚖ {product.weightFrom}–{product.weightTo}g</span>
        </div>

        {/* Stock control */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'#FDF8F0', borderRadius:'10px', padding:'8px 12px', marginBottom:'12px' }}>
          <span style={{ fontSize:'12px', color:'#8A7050', fontWeight:'600' }}>STOCK</span>
          <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
            <button onClick={() => onStockChange(product._id, 'subtract', qty)}
              style={{ width:'28px', height:'28px', borderRadius:'6px', background:'#FFF3F3', color:'#E74C3C', border:'none', fontWeight:'700', cursor:'pointer', fontSize:'16px', display:'flex', alignItems:'center', justifyContent:'center' }}>−</button>
            <span style={{ fontSize:'18px', fontWeight:'700', color: product.stockCount===0?'#E74C3C':product.stockCount<=3?'#F39C12':'#27AE60', minWidth:'28px', textAlign:'center' }}>
              {product.stockCount}
            </span>
            <button onClick={() => onStockChange(product._id, 'add', qty)}
              style={{ width:'28px', height:'28px', borderRadius:'6px', background:'#F0FFF4', color:'#27AE60', border:'none', fontWeight:'700', cursor:'pointer', fontSize:'16px', display:'flex', alignItems:'center', justifyContent:'center' }}>+</button>
          </div>
          <input type="number" value={qty} onChange={e => setQty(Math.max(1,parseInt(e.target.value)||1))} min="1"
            style={{ width:'44px', padding:'4px 6px', border:'1.5px solid #E8E0D0', borderRadius:'6px', fontSize:'12px', textAlign:'center', outline:'none' }}/>
        </div>

        {/* Owner cost price */}
        {user?.role === 'owner' && product.costPricePerGram > 0 && (
          <div style={{ background:'#EBF5FB', borderRadius:'8px', padding:'6px 10px', marginBottom:'10px', fontSize:'12px', color:'#0C447C' }}>
            🔒 Cost: ₹{product.costPricePerGram}/g
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display:'flex', gap:'8px' }}>
          <button onClick={onEdit} style={{ flex:1, background:'#FDF8F0', color:'#A07830', border:'1px solid rgba(201,168,76,0.4)', padding:'8px', borderRadius:'8px', fontSize:'13px', fontWeight:'600', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'5px' }}>
            <FaEdit size={12}/> Edit
          </button>

          {/* Show / Hide button — most important button */}
          <button onClick={onToggleVisibility} style={{
            flex:1, padding:'8px', borderRadius:'8px', fontSize:'13px', fontWeight:'700', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center', gap:'5px', border:'none',
            background: product.isVisible
              ? 'linear-gradient(135deg,#FFF8E1,#FFE082)'
              : 'linear-gradient(135deg,#E8F5E9,#C8E6C9)',
            color: product.isVisible ? '#E65100' : '#1B5E20',
          }}>
            {product.isVisible
              ? <><FaEyeSlash size={12}/> Hide</>
              : <><FaEye size={12}/> Show</>
            }
          </button>

          {user?.role === 'owner' && (
            <button onClick={onDelete} style={{ width:'36px', background:'#FFF3F3', color:'#E74C3C', border:'1px solid #FFCDD2', padding:'8px', borderRadius:'8px', fontSize:'13px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <FaTrash size={12}/>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Product Form Modal ─────────────────────────────────────────────────────
// (keep the same ProductFormModal from the previous step — no changes needed)
function ProductFormModal({ product, user, onClose, onSuccess }) {
  const isEdit = !!product;

  const [form, setForm] = useState(isEdit ? {
    name:              product.name,
    category:          product.category,
    metalType:         product.metalType,
    purity:            product.purity,
    weightFrom:        product.weightFrom,
    weightTo:          product.weightTo,
    stockCount:        product.stockCount,
    description:       product.description || '',
    descriptionTelugu: product.descriptionTelugu || '',
    costPricePerGram:  product.costPricePerGram || '',
    isVisible:         product.isVisible,
  } : { ...EMPTY_FORM });

  const [selectedFiles,   setSelectedFiles]   = useState([]);
  const [previewUrls,     setPreviewUrls]      = useState([]);
  const [existingImages,  setExistingImages]   = useState(product?.images || []);
  const [deleteImageIds,  setDeleteImageIds]   = useState([]);
  const [aiLoading,       setAiLoading]        = useState(false);
  const [submitting,      setSubmitting]       = useState(false);
  const [error,           setError]            = useState('');
  const [uploadProgress,  setUploadProgress]   = useState(0);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(f => {
      if (!f.type.startsWith('image/')) { alert(`${f.name} is not an image`); return false; }
      if (f.size > 5*1024*1024) { alert(`${f.name} exceeds 5MB`); return false; }
      return true;
    });
    setSelectedFiles(prev => [...prev, ...validFiles]);
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => setPreviewUrls(prev => [...prev, { url: ev.target.result, name: file.name }]);
      reader.readAsDataURL(file);
    });
  };

  const removeNewFile    = i => { setSelectedFiles(p=>p.filter((_,idx)=>idx!==i)); setPreviewUrls(p=>p.filter((_,idx)=>idx!==i)); };
  const markImageDelete  = id => { setDeleteImageIds(p=>[...p,id]); setExistingImages(p=>p.filter(img=>img.publicId!==id)); };

  const generateDescription = async () => {
    if (!form.name || !form.metalType || !form.category) { alert('Fill name, metal type, category first'); return; }
    setAiLoading(true);
    try {
      const [enRes, teRes] = await Promise.all([
        API.post('/ai/generate-description', { name:form.name, category:form.category, metalType:form.metalType, purity:form.purity, weightFrom:form.weightFrom, weightTo:form.weightTo, lang:'en' }),
        API.post('/ai/generate-description', { name:form.name, category:form.category, metalType:form.metalType, purity:form.purity, weightFrom:form.weightFrom, weightTo:form.weightTo, lang:'te' }),
      ]);
      setForm(p => ({ ...p, description: enRes.data.description, descriptionTelugu: teRes.data.description }));
    } catch { alert('AI generation failed. Please write manually.'); }
    finally { setAiLoading(false); }
  };

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => fd.append(k, v));
      selectedFiles.forEach(f => fd.append('images', f));
      deleteImageIds.forEach(id => fd.append('deleteImageIds', id));

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: pe => setUploadProgress(Math.round((pe.loaded*100)/pe.total)),
      };

      if (isEdit) { await API.put(`/products/${product._id}`, fd, config); }
      else        { await API.post('/products', fd, config); }
      onSuccess();
    } catch(err) { setError(err.response?.data?.message || 'Failed to save'); }
    finally { setSubmitting(false); setUploadProgress(0); }
  };

  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #E8E0D0', borderRadius:'10px', fontSize:'14px', outline:'none', color:'#2D2010', boxSizing:'border-box', background:'#FFFFFF' };
  const lbl = { display:'block', fontSize:'12px', fontWeight:'600', color:'#6B5B3E', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' };
  const ch  = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.65)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }} onClick={onClose}>
      <div style={{ background:'#FFFFFF', borderRadius:'20px', width:'100%', maxWidth:'780px', maxHeight:'92vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.35)' }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'22px 28px', borderBottom:'1px solid #F5EDD8', position:'sticky', top:0, background:'#FFFFFF', zIndex:10, borderRadius:'20px 20px 0 0' }}>
          <h2 style={{ fontSize:'19px', fontWeight:'700', color:'#1A1208' }}>
            {isEdit ? `✏️ Edit: ${product.name}` : '➕ Add New Product'}
          </h2>
          <button onClick={onClose} style={{ background:'#F5F5F5', border:'none', width:'34px', height:'34px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#6B5B3E' }}><FaTimes size={14}/></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding:'24px 28px' }}>
          {error && <div style={{ background:'#FFF3F3', border:'1px solid #FFCDD2', borderRadius:'10px', padding:'12px', marginBottom:'20px', color:'#C62828', fontSize:'13px' }}>{error}</div>}

          {/* Images section */}
          <div style={{ marginBottom:'24px' }}>
            <div style={{ fontSize:'14px', fontWeight:'700', color:'#1A1208', marginBottom:'14px', display:'flex', alignItems:'center', gap:'8px' }}>
              <FaImage color="#C9A84C"/> Product Photos
            </div>
            {existingImages.length > 0 && (
              <div style={{ marginBottom:'12px' }}>
                <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'8px', fontWeight:'600' }}>CURRENT PHOTOS (click × to remove)</div>
                <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                  {existingImages.map((img,i) => (
                    <div key={i} style={{ position:'relative', width:'90px', height:'90px', borderRadius:'10px', overflow:'hidden', border:'2px solid rgba(201,168,76,0.3)' }}>
                      <img src={img.url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e => { e.target.src='https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=200&q=60'; }}/>
                      <button type="button" onClick={() => markImageDelete(img.publicId)} style={{ position:'absolute', top:'4px', right:'4px', background:'rgba(231,76,60,0.9)', color:'#FFF', border:'none', width:'22px', height:'22px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><FaTimes size={9}/></button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {previewUrls.length > 0 && (
              <div style={{ marginBottom:'12px' }}>
                <div style={{ fontSize:'12px', color:'#C9A84C', marginBottom:'8px', fontWeight:'600' }}>NEW PHOTOS TO UPLOAD</div>
                <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                  {previewUrls.map((p,i) => (
                    <div key={i} style={{ position:'relative', width:'90px', height:'90px', borderRadius:'10px', overflow:'hidden', border:'2px solid #C9A84C' }}>
                      <img src={p.url} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                      <button type="button" onClick={() => removeNewFile(i)} style={{ position:'absolute', top:'4px', right:'4px', background:'rgba(231,76,60,0.9)', color:'#FFF', border:'none', width:'22px', height:'22px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><FaTimes size={9}/></button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div onClick={() => fileInputRef.current?.click()} style={{ border:'2px dashed rgba(201,168,76,0.5)', borderRadius:'12px', padding:'24px', textAlign:'center', cursor:'pointer', background:'#FDFAF5' }}
              onMouseEnter={e=>e.currentTarget.style.borderColor='#C9A84C'} onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(201,168,76,0.5)'}
              onDragOver={e=>{e.preventDefault();e.currentTarget.style.borderColor='#C9A84C';}}
              onDrop={e=>{e.preventDefault();e.currentTarget.style.borderColor='rgba(201,168,76,0.5)';handleFileSelect({target:{files:Array.from(e.dataTransfer.files)}});}}>
              <FaUpload color="#C9A84C" size={24} style={{ marginBottom:'8px' }}/>
              <div style={{ fontSize:'14px', fontWeight:'600', color:'#A07830', marginBottom:'4px' }}>Click or drag & drop photos here</div>
              <div style={{ fontSize:'12px', color:'#8A7050' }}>JPG, PNG, WebP — max 5MB each — up to 5 photos</div>
            </div>
            <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleFileSelect} style={{ display:'none' }}/>
          </div>

          {/* Basic Details */}
          <div style={{ background:'#FDFAF5', borderRadius:'14px', padding:'20px', marginBottom:'20px', border:'1px solid rgba(201,168,76,0.15)' }}>
            <div style={{ fontSize:'14px', fontWeight:'700', color:'#1A1208', marginBottom:'16px' }}>Basic Details</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
              <div style={{ gridColumn:'1/-1' }}><label style={lbl}>Product Name *</label><input name="name" value={form.name} onChange={ch} required style={inp} placeholder="e.g. Gold Chain Box Design"/></div>
              <div><label style={lbl}>Category *</label><select name="category" value={form.category} onChange={ch} style={inp}>{CATEGORIES.map(c=><option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}</select></div>
              <div><label style={lbl}>Metal Type *</label><select name="metalType" value={form.metalType} onChange={ch} style={inp}><option value="gold">Gold</option><option value="silver">Silver</option></select></div>
              <div><label style={lbl}>Purity *</label><select name="purity" value={form.purity} onChange={ch} style={inp}>{PURITIES.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}</select></div>
              <div><label style={lbl}>Stock Count</label><input name="stockCount" type="number" min="0" value={form.stockCount} onChange={ch} style={inp}/></div>
              <div><label style={lbl}>Weight From (g) *</label><input name="weightFrom" type="number" step="0.1" value={form.weightFrom} onChange={ch} required style={inp} placeholder="e.g. 6"/></div>
              <div><label style={lbl}>Weight To (g) *</label><input name="weightTo" type="number" step="0.1" value={form.weightTo} onChange={ch} required style={inp} placeholder="e.g. 10"/></div>
            </div>
          </div>

          {/* Cost Price (Owner only) */}
          {user?.role === 'owner' && (
            <div style={{ background:'#EBF5FB', borderRadius:'14px', padding:'18px', marginBottom:'20px', border:'1px solid #BBDEFB' }}>
              <div style={{ fontSize:'13px', fontWeight:'700', color:'#0C447C', marginBottom:'12px' }}>🔒 Owner Only — Cost Price (Confidential)</div>
              <div><label style={{ ...lbl, color:'#0C447C' }}>Cost Price per Gram (₹)</label><input name="costPricePerGram" type="number" step="0.01" value={form.costPricePerGram} onChange={ch} style={{ ...inp, borderColor:'#BBDEFB' }} placeholder="Your purchase cost per gram"/></div>
            </div>
          )}

          {/* Description */}
          <div style={{ background:'#FDFAF5', borderRadius:'14px', padding:'20px', marginBottom:'20px', border:'1px solid rgba(201,168,76,0.15)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <div style={{ fontSize:'14px', fontWeight:'700', color:'#1A1208' }}>Description</div>
              <button type="button" onClick={generateDescription} disabled={aiLoading} style={{ background:'linear-gradient(135deg,#EEEDFE,#DDD9FC)', color:'#3C3489', border:'none', padding:'7px 14px', borderRadius:'8px', fontSize:'12px', fontWeight:'600', cursor:'pointer', display:'flex', alignItems:'center', gap:'6px', opacity:aiLoading?0.7:1 }}>
                🤖 {aiLoading ? 'Generating...' : 'AI Generate Both'}
              </button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <div><label style={lbl}>English Description</label><textarea name="description" value={form.description} onChange={ch} rows={3} style={{ ...inp, resize:'vertical' }} placeholder="Describe design, occasion, craftsmanship..."/></div>
              <div><label style={lbl}>Telugu Description</label><textarea name="descriptionTelugu" value={form.descriptionTelugu} onChange={ch} rows={3} style={{ ...inp, resize:'vertical' }} placeholder="తెలుగులో వివరణ..."/></div>
            </div>
          </div>

          {/* Visibility Toggle */}
          <div style={{ background:'#FDFAF5', borderRadius:'14px', padding:'16px', marginBottom:'24px', border:'1px solid rgba(201,168,76,0.15)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontSize:'14px', fontWeight:'700', color:'#1A1208' }}>Show on Customer Website</div>
                <div style={{ fontSize:'12px', color:'#8A7050', marginTop:'3px' }}>
                  {form.isVisible ? '✓ Customers can see and enquire about this product' : '✗ Product is hidden from customers'}
                </div>
              </div>
              <button type="button" onClick={() => setForm(p=>({...p,isVisible:!p.isVisible}))} style={{ width:'52px', height:'28px', borderRadius:'14px', border:'none', cursor:'pointer', background:form.isVisible?'#27AE60':'#BDBDBD', position:'relative', transition:'background 0.2s' }}>
                <div style={{ width:'22px', height:'22px', borderRadius:'50%', background:'#FFFFFF', position:'absolute', top:'3px', left:form.isVisible?'27px':'3px', transition:'left 0.2s', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }}/>
              </button>
            </div>
          </div>

          {/* Upload progress */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div style={{ marginBottom:'16px' }}>
              <div style={{ fontSize:'12px', color:'#8A7050', marginBottom:'6px' }}>Uploading photos... {uploadProgress}%</div>
              <div style={{ background:'#F5EDD8', borderRadius:'4px', height:'8px', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${uploadProgress}%`, background:'linear-gradient(90deg,#C9A84C,#E8C97A)', borderRadius:'4px', transition:'width 0.2s' }}/>
              </div>
            </div>
          )}

          {/* Submit */}
          <div style={{ display:'flex', gap:'12px', justifyContent:'flex-end', paddingTop:'8px', borderTop:'1px solid #F5EDD8' }}>
            <button type="button" onClick={onClose} className="btn-outline" style={{ padding:'12px 24px' }}>Cancel</button>
            <button type="submit" disabled={submitting} className="btn-gold" style={{ padding:'12px 32px', fontSize:'15px' }}>
              {submitting ? (uploadProgress > 0 ? `Uploading ${uploadProgress}%...` : 'Saving...') : isEdit ? 'Save Changes' : 'Add to Inventory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}