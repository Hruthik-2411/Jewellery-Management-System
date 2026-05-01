import React, { useState, useEffect } from 'react';
import { Link }                        from 'react-router-dom';
import { FaWhatsapp, FaSearch }        from 'react-icons/fa';
import { useLanguage }                 from '../../context/LanguageContext';
import API                             from '../../utils/api';
import { buildWhatsAppLink }           from '../../utils/whatsapp';

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80',
  'https://images.unsplash.com/photo-1601121141461-9d6647bef0a1?w=400&q=80',
  'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&q=80',
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80',
  'https://images.unsplash.com/photo-1573408301185-9519f94816a5?w=400&q=80',
  'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80',
  'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&q=80',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80',
];

export default function ProductsPage() {
  const { t }                             = useLanguage();
  const [products,    setProducts]        = useState([]);
  const [loading,     setLoading]         = useState(true);
  const [filter,      setFilter]          = useState('all');
  const [category,    setCategory]        = useState('all');
  const [search,      setSearch]          = useState('');
  const [searchInput, setSearchInput]     = useState('');

  const categories = ['all', 'ring', 'chain', 'necklace', 'earring', 'bracelet', 'bangle', 'pendant', 'anklet'];

  useEffect(() => {
    fetchProducts();
  }, [filter, category, search]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: 24,
        ...(filter   !== 'all' && { metalType: filter }),
        ...(category !== 'all' && { category }),
        ...(search   && { search }),
      });
      const res = await API.get(`/products?${params}`);
      setProducts(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  return (
    <div style={{ paddingTop: '72px', minHeight: '100vh', background: '#FDF8F0' }}>

      {/* Page Header */}
      <div style={{
        background:  'linear-gradient(135deg, #1A1208, #2D2010)',
        padding:     '60px 0 40px',
        textAlign:   'center',
      }}>
        <h1 style={{ color: '#C9A84C', fontSize: '42px', marginBottom: '12px' }}>
          {t('ourCollection')}
        </h1>
        <div className="gold-divider" />
        <p style={{ color: '#B89A5E', marginTop: '12px', fontSize: '16px' }}>
          Handcrafted with love and tradition
        </p>
      </div>

      <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>

        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{
          display:      'flex',
          gap:          '12px',
          marginBottom: '32px',
          maxWidth:     '500px',
        }}>
          <div style={{
            flex:         1,
            display:      'flex',
            alignItems:   'center',
            background:   '#FFFFFF',
            border:       '2px solid rgba(201,168,76,0.3)',
            borderRadius: '12px',
            padding:      '0 16px',
            gap:          '10px',
          }}>
            <FaSearch color="#C9A84C" size={16} />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('searchProducts')}
              style={{
                flex:       1,
                border:     'none',
                outline:    'none',
                fontSize:   '15px',
                padding:    '12px 0',
                background: 'transparent',
                color:      '#2D2010',
              }}
            />
          </div>
          <button type="submit" className="btn-gold" style={{ padding: '12px 20px' }}>
            Search
          </button>
        </form>

        {/* Metal Filter */}
        <div style={{
          display:      'flex',
          gap:          '12px',
          marginBottom: '20px',
          flexWrap:     'wrap',
        }}>
          {['all', 'gold', 'silver'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding:      '8px 24px',
              borderRadius: '20px',
              fontWeight:   '600',
              fontSize:     '14px',
              transition:   'all 0.2s',
              background:   filter === f
                ? 'linear-gradient(135deg, #C9A84C, #E8C97A)'
                : '#FFFFFF',
              color:        filter === f ? '#1A1208' : '#6B5B3E',
              border:       filter === f
                ? 'none'
                : '2px solid rgba(201,168,76,0.3)',
              cursor:       'pointer',
            }}>
              {f === 'all' ? t('filterAll') : f === 'gold' ? t('filterGold') : t('filterSilver')}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div style={{
          display:      'flex',
          gap:          '8px',
          marginBottom: '36px',
          flexWrap:     'wrap',
        }}>
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} style={{
              padding:      '6px 16px',
              borderRadius: '16px',
              fontSize:     '13px',
              fontWeight:   '500',
              transition:   'all 0.2s',
              background:   category === c ? '#2D2010' : 'transparent',
              color:        category === c ? '#C9A84C'  : '#6B5B3E',
              border:       `1px solid ${category === c ? '#C9A84C' : 'rgba(0,0,0,0.15)'}`,
              cursor:       'pointer',
              textTransform:'capitalize',
            }}>
              {c}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#8A7050' }}>
            <p style={{ fontSize: '18px' }}>{t('noProducts')}</p>
          </div>
        ) : (
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
            gap:                 '24px',
          }}>
            {products.map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                imageUrl={SAMPLE_IMAGES[index % SAMPLE_IMAGES.length]}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, imageUrl, t }) {
  const waLink = buildWhatsAppLink(product.name, product.purity, product.metalType);

  const purityLabels = { '916': '22KT', '750': '18KT', '585': '14KT', '999': '999 Pure', '925': '925 Silver' };

  return (
    <div className="card" style={{ background: '#FFFFFF' }}>
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <Link to={`/products/${product._id}`}>
          <img
            src={product.images?.[0]?.url || imageUrl}
            alt={product.name}
            style={{
              width:      '100%',
              height:     '260px',
              objectFit:  'cover',
              transition: 'transform 0.4s ease',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.07)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            onError={(e) => { e.target.src = imageUrl; }}
          />
        </Link>

        <div style={{
          position:   'absolute',
          top:        '12px',
          left:       '12px',
          background: product.metalType === 'gold'
            ? 'linear-gradient(135deg,#C9A84C,#E8C97A)'
            : 'linear-gradient(135deg,#9E9E9E,#E0E0E0)',
          color:        product.metalType === 'gold' ? '#1A1208' : '#333',
          padding:      '3px 10px',
          borderRadius: '10px',
          fontSize:     '11px',
          fontWeight:   '700',
          textTransform:'uppercase',
        }}>
          {product.metalType}
        </div>

        <div style={{
          position:     'absolute',
          top:          '12px',
          right:        '12px',
          background:   'rgba(26,18,8,0.85)',
          color:        '#E8C97A',
          padding:      '3px 10px',
          borderRadius: '10px',
          fontSize:     '11px',
          fontWeight:   '600',
        }}>
          {purityLabels[product.purity] || product.purity}
        </div>
      </div>

      <div style={{ padding: '18px' }}>
        <Link to={`/products/${product._id}`}>
          <h3 style={{
            fontSize:     '16px',
            fontWeight:   '600',
            marginBottom: '6px',
            color:        '#1A1208',
          }}>
            {product.name}
          </h3>
        </Link>

        <div style={{
          display:      'flex',
          justifyContent:'space-between',
          alignItems:   'center',
          marginBottom: '12px',
        }}>
          <span style={{ color: '#6B5B3E', fontSize: '13px' }}>
            {product.weightFrom}–{product.weightTo}g
          </span>
          <span style={{
            fontSize:   '12px',
            fontWeight: '600',
            color:      product.stockCount > 0 ? '#27AE60' : '#E74C3C',
          }}>
            {product.stockCount > 0 ? `✓ ${t('inStock')}` : t('outOfStock')}
          </span>
        </div>

        <a href={waLink} target="_blank" rel="noreferrer" className="btn-whatsapp"
          style={{ padding: '10px 16px', fontSize: '13px' }}>
          <FaWhatsapp size={15} /> {t('enquireWhatsApp')}
        </a>
      </div>
    </div>
  );
}