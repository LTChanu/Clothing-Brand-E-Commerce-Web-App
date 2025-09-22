import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cartMsg, setCartMsg] = useState('');
  const [userId, setUserId] = useState(null);

  // Get user ID for cart operations (guest or logged-in)
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUserId(userData.id);
    } else {
      // For guest users - use sessionStorage to persist during browser session
      const guestId = sessionStorage.getItem('guestId');
      if (!guestId) {
        const newGuestId = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('guestId', newGuestId);
        setUserId(newGuestId);
      } else {
        setUserId(guestId);
      }
    }
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (res.ok && data._id) {
          setProduct(data);
          setSelectedSize(data.sizes[0] || '');
        } else {
          setError('Product not found.');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Failed to load product. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    setCartMsg('');
    if (!selectedSize) {
      setCartMsg('Please select a size.');
      return;
    }
    if (!userId) {
      setCartMsg('Please login or create an account to save your cart.');
      setTimeout(() => navigate('/login'), 3000);
      return;
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId,
          product: product._id, 
          size: selectedSize, 
          quantity, 
          productName: product.name,
          productPrice: product.price  // Include price when adding to cart
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCartMsg('Added to cart successfully!');
        // Optional: auto-scroll to cart section
        setTimeout(() => setCartMsg(''), 3000);
      } else {
        setCartMsg(data.error || 'Failed to add to cart.');
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
      setCartMsg('Failed to add to cart. Please try again.');
    }
  };

  const getCartStatusMessage = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      return 'Logged in - Cart saved to your account';
    } else if (userId) {
      return 'Guest cart - Items will be lost when you close browser';
    }
    return '';
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading product...</div>;
  if (error) return <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>{error}</div>;
  if (!product) return null;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
        {/* Product Image */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            style={{ 
              width: '100%', 
              maxWidth: '400px', 
              height: '400px', 
              objectFit: 'cover', 
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x400?text=No+Image';
            }}
          />
        </div>

        {/* Product Details */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <h1 style={{ margin: '0 0 1rem 0', color: '#333' }}>{product.name}</h1>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem', 
            marginBottom: '1.5rem',
            padding: '0.75rem',
            background: '#f8f9fa',
            borderRadius: '4px'
          }}>
            <span style={{ 
              fontSize: '1.5rem', 
              fontWeight: 'bold', 
              color: '#007bff' 
            }}>
              ${product.price}
            </span>
            <span style={{ 
              color: '#28a745', 
              fontWeight: '500',
              padding: '0.25rem 0.5rem',
              background: '#d4edda',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}>
              In Stock
            </span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Description</h3>
            <p style={{ margin: '0', color: '#666', lineHeight: '1.6' }}>
              {product.description}
            </p>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <strong style={{ color: '#333' }}>Category:</strong>
              <span style={{ color: '#666', textTransform: 'capitalize' }}>{product.category}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ color: '#333' }}>Available Sizes:</strong>
              <span style={{ color: '#666' }}>{product.sizes.join(', ')}</span>
            </div>
          </div>

          {/* Cart Status Indicator */}
          {userId && (
            <div style={{ 
              marginBottom: '1.5rem', 
              padding: '0.75rem', 
              background: userId.startsWith('guest_') ? '#fff3cd' : '#d4edda',
              borderRadius: '4px',
              border: userId.startsWith('guest_') ? '1px solid #ffeaa7' : '1px solid #c3e6cb'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                fontSize: '0.9rem'
              }}>
                {userId.startsWith('guest_') ? (
                  <>
                    <span style={{ color: '#856404' }}>🛒</span>
                    <span style={{ color: '#856404' }}>Guest cart</span>
                    <Link 
                      to="/login" 
                      style={{ 
                        color: '#007bff', 
                        textDecoration: 'underline',
                        marginLeft: 'auto',
                        fontSize: '0.8rem'
                      }}
                    >
                      Login to save cart
                    </Link>
                  </>
                ) : (
                  <>
                    <span style={{ color: '#155724' }}>✓</span>
                    <span style={{ color: '#155724' }}>Saved to your account</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Add to Cart Form */}
          <div style={{ 
            marginTop: '2rem', 
            border: '1px solid #eee', 
            padding: '1.5rem', 
            borderRadius: '8px',
            background: '#fff'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Add to Cart</h3>
            
            {cartMsg && (
              <div style={{ 
                padding: '0.75rem', 
                borderRadius: '4px', 
                marginBottom: '1rem',
                textAlign: 'center',
                fontWeight: '500',
                background: cartMsg.includes('successfully') ? '#d4edda' : '#f8d7da',
                color: cartMsg.includes('successfully') ? '#155724' : '#721c24',
                border: cartMsg.includes('successfully') ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
              }}>
                {cartMsg}
                {cartMsg.includes('successfully') && (
                  <Link 
                    to="/cart" 
                    style={{ 
                      display: 'block', 
                      marginTop: '0.5rem',
                      color: '#007bff',
                      textDecoration: 'none',
                      fontWeight: '500'
                    }}
                  >
                    View Cart →
                  </Link>
                )}
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="size" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#333' }}>
                Size *
              </label>
              <select 
                id="size" 
                value={selectedSize} 
                onChange={e => setSelectedSize(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  transition: 'border-color 0.2s ease'
                }}
                onFocus={(e) => e.target.style.borderColor = '#007bff'}
                onBlur={(e) => e.target.style.borderColor = '#ddd'}
                required
              >
                <option value="">Select Size</option>
                {product.sizes.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="quantity" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#333' }}>
                Quantity
              </label>
              <input
                id="quantity"
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={e => setQuantity(Number(e.target.value) || 1)}
                style={{ 
                  width: '100px',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  textAlign: 'center',
                  transition: 'border-color 0.2s ease'
                }}
                onFocus={(e) => e.target.style.borderColor = '#007bff'}
                onBlur={(e) => e.target.style.borderColor = '#ddd'}
              />
            </div>

            <button 
              onClick={handleAddToCart} 
              disabled={!selectedSize}
              style={{ 
                width: '100%',
                padding: '1rem',
                background: !selectedSize ? '#6c757d' : '#28a745',
                color: '#fff', 
                border: 'none', 
                borderRadius: '4px', 
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: !selectedSize ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (selectedSize) {
                  e.target.style.background = '#218838';
                  e.target.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedSize) {
                  e.target.style.background = '#28a745';
                  e.target.style.transform = 'translateY(0)';
                }
              }}
            >
              {selectedSize ? 'Add to Cart' : 'Select Size to Continue'}
            </button>

            {/* Guest Cart Notice */}
            {!localStorage.getItem('user') && userId && (
              <div style={{ 
                marginTop: '1rem', 
                padding: '0.75rem', 
                background: '#fff3cd', 
                borderRadius: '4px', 
                border: '1px solid #ffeaa7',
                fontSize: '0.85rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#856404' }}>ℹ️</span>
                  <span style={{ color: '#856404' }}>
                    Guest cart items will be lost when you close your browser.{' '}
                    <Link to="/login" style={{ color: '#007bff', textDecoration: 'underline' }}>
                      Login to save your cart
                    </Link>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;