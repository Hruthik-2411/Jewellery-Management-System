import React, { useState }   from 'react';
import { useNavigate }        from 'react-router-dom';
import { FaGem, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuth }            from '../../context/AuthContext';

export default function LoginPage() {
  const { login }              = useAuth();
  const navigate               = useNavigate();
  const [phone,    setPhone]   = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading] = useState(false);
  const [error,    setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(phone, password);
      if (user.role === 'customer') {
        setError('Customer accounts cannot access the admin panel.');
        return;
      }
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:       '100vh',
      background:      'linear-gradient(135deg, #1A1208 0%, #2D2010 50%, #1A1208 100%)',
      display:         'flex',
      alignItems:      'center',
      justifyContent:  'center',
      padding:         '20px',
    }}>
      <div style={{
        background:    '#FFFFFF',
        borderRadius:  '24px',
        padding:       '48px 40px',
        width:         '100%',
        maxWidth:      '420px',
        boxShadow:     '0 20px 60px rgba(0,0,0,0.4)',
      }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            width:          '72px',
            height:         '72px',
            borderRadius:   '50%',
            background:     'linear-gradient(135deg, #1A1208, #2D2010)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            margin:         '0 auto 16px',
            boxShadow:      '0 8px 24px rgba(0,0,0,0.2)',
          }}>
            <FaGem color="#C9A84C" size={30} />
          </div>
          <h1 style={{
            fontFamily:  'Playfair Display, serif',
            fontSize:    '26px',
            fontWeight:  '700',
            color:       '#1A1208',
            marginBottom:'6px',
          }}>
            Sri Palivela Jewellery
          </h1>
          <p style={{ color: '#8A7050', fontSize: '14px' }}>Admin Panel — Staff Login</p>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            background:   '#FFF3F3',
            border:       '1px solid #FFCDD2',
            borderRadius: '10px',
            padding:      '12px 16px',
            marginBottom: '20px',
            color:        '#C62828',
            fontSize:     '14px',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Phone */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display:      'block',
              fontSize:     '13px',
              fontWeight:   '600',
              color:        '#2D2010',
              marginBottom: '8px',
            }}>
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              required
              style={{
                width:        '100%',
                padding:      '12px 16px',
                border:       '2px solid #E8E0D0',
                borderRadius: '12px',
                fontSize:     '15px',
                outline:      'none',
                transition:   'border-color 0.2s',
                boxSizing:    'border-box',
                color:        '#2D2010',
              }}
              onFocus={(e)  => e.target.style.borderColor = '#C9A84C'}
              onBlur={(e)   => e.target.style.borderColor = '#E8E0D0'}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{
              display:      'block',
              fontSize:     '13px',
              fontWeight:   '600',
              color:        '#2D2010',
              marginBottom: '8px',
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{
                  width:        '100%',
                  padding:      '12px 48px 12px 16px',
                  border:       '2px solid #E8E0D0',
                  borderRadius: '12px',
                  fontSize:     '15px',
                  outline:      'none',
                  transition:   'border-color 0.2s',
                  boxSizing:    'border-box',
                  color:        '#2D2010',
                }}
                onFocus={(e) => e.target.style.borderColor = '#C9A84C'}
                onBlur={(e)  => e.target.style.borderColor = '#E8E0D0'}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position:   'absolute',
                  right:      '14px',
                  top:        '50%',
                  transform:  'translateY(-50%)',
                  background: 'none',
                  color:      '#8A7050',
                  fontSize:   '16px',
                }}
              >
                {showPass ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold"
            style={{
              width:          '100%',
              justifyContent: 'center',
              padding:        '14px',
              fontSize:       '16px',
              opacity:        loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}