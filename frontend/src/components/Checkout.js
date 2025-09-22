import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderData, setOrderData] = useState({
    email: '',
    shippingAddress: {
      fullName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    billingAddress: {
      fullName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    paymentMethod: 'credit-card'
  });
  const [useSameAddress, setUseSameAddress] = useState(true);
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderSummary, setOrderSummary] = useState(null); // Store order data for success page
  const navigate = useNavigate();

  // Load user and cart data
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const guestId = sessionStorage.getItem('guestId');
    
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setIsLoggedIn(true);
      setUserId(userData.id);
      setOrderData(prev => ({
        ...prev,
        email: userData.email,
        shippingAddress: {
          ...prev.shippingAddress,
          fullName: userData.name
        },
        billingAddress: {
          ...prev.billingAddress,
          fullName: userData.name
        }
      }));
    } else if (guestId) {
      setUserId(guestId);
      setIsLoggedIn(false);
    } else {
      navigate('/cart');
    }
  }, [navigate]);

  // Load cart
  useEffect(() => {
    if (userId) {
      fetchCart(userId);
    }
  }, [userId]);

  const fetchCart = async (currentUserId) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/cart?userId=${currentUserId}`);
      const data = await res.json();
      
      if (res.ok) {
        setCart(data || { items: [] });
      } else {
        setCart({ items: [] });
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => {
      const price = item.productPrice || item.product?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [section, field] = name.split('.');
      setOrderData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    } else {
      setOrderData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleCheckboxChange = (e) => {
    setUseSameAddress(e.target.checked);
    if (e.target.checked) {
      setOrderData(prev => ({
        ...prev,
        billingAddress: { ...prev.shippingAddress }
      }));
    }
  };

  const validateForm = () => {
    const requiredFields = [
      'email',
      'shippingAddress.fullName',
      'shippingAddress.address',
      'shippingAddress.city',
      'shippingAddress.state',
      'shippingAddress.zipCode',
      'shippingAddress.country'
    ];

    // Add billing fields if not using same address
    if (!useSameAddress) {
      requiredFields.push(
        'billingAddress.fullName',
        'billingAddress.address',
        'billingAddress.city',
        'billingAddress.state',
        'billingAddress.zipCode',
        'billingAddress.country'
      );
    }

    for (const field of requiredFields) {
      const value = field.split('.').reduce((obj, key) => obj?.[key], orderData);
      if (!value || value.trim() === '') {
        setError(`Please fill in ${field.split('.').pop()}`);
        return false;
      }
    }

    if (!cart?.items?.length) {
      setError('Your cart is empty');
      return false;
    }

    return true;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setError('');
    setLoading(true);

    try {
      // Prepare order items with full details
      const orderItems = cart.items.map(item => ({
        product: item.product._id || item.product,
        productName: item.productName || item.product?.name,
        productPrice: item.productPrice || item.product?.price,
        size: item.size,
        quantity: item.quantity
      }));

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(isLoggedIn && { 'Authorization': `Bearer ${localStorage.getItem('token')}` })
        },
        body: JSON.stringify({
          items: orderItems,
          totalPrice: calculateTotal(),
          email: orderData.email,
          shippingAddress: orderData.shippingAddress,
          billingAddress: useSameAddress ? orderData.shippingAddress : orderData.billingAddress,
          paymentMethod: orderData.paymentMethod
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store order summary for success page
        setOrderSummary({
          orderId: data.orderId,
          totalItems: orderItems.length,
          totalAmount: calculateTotal(),
          shippingAddress: orderData.shippingAddress,
          items: orderItems
        });
        
        setOrderSuccess(true);
        setLoading(false);
        
        // Clear cart
        if (userId) {
          await fetch(`/api/cart?userId=${userId}`, {
            method: 'DELETE'
          });
        }
        
        // Update cart state
        setCart({ items: [] });
        
        // Scroll to success message
        setTimeout(() => {
          document.getElementById('order-success')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setError(data.error || 'Failed to place order');
        setLoading(false);
      }
    } catch (error) {
      console.error('Order error:', error);
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  if (loading && !orderSuccess) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: '#666' }}>
          Loading checkout...
          <div style={{ 
            marginTop: '1rem', 
            width: '40px', 
            height: '40px', 
            border: '4px solid #f3f3f3', 
            borderTop: '4px solid #007bff', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }}></div>
        </div>
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div style={{ 
        maxWidth: '800px', 
        margin: '2rem auto', 
        padding: '2rem', 
        textAlign: 'center',
        background: '#f8f9fa',
        borderRadius: '8px'
      }} id="order-success">
        <div style={{ fontSize: '4rem', color: '#28a745', marginBottom: '1rem' }}>✓</div>
        <h2 style={{ color: '#333', marginBottom: '1rem' }}>Order Placed Successfully!</h2>
        <p style={{ color: '#666', marginBottom: '2rem', fontSize: '1.1rem' }}>
          Thank you for your purchase! Your order #{orderSummary.orderId.slice(-6).toUpperCase()} has been confirmed.
        </p>
        
        <div style={{ 
          background: '#fff', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          textAlign: 'left'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#333', textAlign: 'center' }}>Order Summary</h3>
          <div style={{ display: 'grid', gap: '0.5rem', color: '#666' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>Order ID:</strong></span>
              <span>#{orderSummary.orderId.slice(-6).toUpperCase()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>Total Items:</strong></span>
              <span>{orderSummary.totalItems}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>Total Amount:</strong></span>
              <span style={{ color: '#28a745', fontWeight: 'bold' }}>${orderSummary.totalAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>Shipping Address:</strong></span>
              <span>{orderSummary.shippingAddress.address}, {orderSummary.shippingAddress.city}, {orderSummary.shippingAddress.state}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link 
            to="/orders" 
            style={{ 
              padding: '1rem 2rem', 
              background: '#007bff', 
              color: '#fff', 
              textDecoration: 'none', 
              borderRadius: '4px', 
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.background = '#0056b3'}
            onMouseLeave={(e) => e.target.style.background = '#007bff'}
          >
            View Orders
          </Link>
          <Link 
            to="/" 
            style={{ 
              padding: '1rem 2rem', 
              background: '#28a745', 
              color: '#fff', 
              textDecoration: 'none', 
              borderRadius: '4px', 
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.background = '#218838'}
            onMouseLeave={(e) => e.target.style.background = '#28a745'}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ color: '#666' }}>Nothing to checkout</h2>
        <p style={{ color: '#999' }}>Your cart is empty. <Link to="/cart">Go to cart</Link></p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        {/* Order Summary - FIXED */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Order Summary ({cart.items.length} items)</h2>
          
          <div style={{ 
            background: '#f8f9fa', 
            padding: '1.5rem', 
            borderRadius: '8px',
            marginBottom: '1.5rem'
          }}>
            {cart.items.map((item, index) => {
              const itemPrice = item.productPrice || item.product?.price || 0;
              return (
                <div key={index} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem 0',
                  borderBottom: index < cart.items.length - 1 ? '1px solid #dee2e6' : 'none'
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                      {item.productName || item.product?.name || 'Product'} ({item.size})
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                      {item.quantity} × ${itemPrice.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontWeight: '600', minWidth: '80px', textAlign: 'right' }}>
                    ${(itemPrice * item.quantity).toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            padding: '1rem',
            background: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginBottom: '1rem'
          }}>
            <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>Subtotal:</span>
            <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>${calculateTotal().toFixed(2)}</span>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            fontSize: '1.3rem', 
            fontWeight: 'bold',
            padding: '1.5rem',
            background: '#e9ecef',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <span>Total:</span>
            <span>${calculateTotal().toFixed(2)}</span>
          </div>
        </div>

        {/* Checkout Form */}
        <div style={{ flex: '2', minWidth: '400px' }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Checkout Details</h2>
          
          {error && (
            <div style={{ 
              background: '#f8d7da', 
              color: '#721c24', 
              padding: '0.75rem', 
              borderRadius: '4px', 
              marginBottom: '1rem',
              border: '1px solid #f5c6cb'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handlePlaceOrder}>
            {/* Email */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={orderData.email}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
              />
            </div>

            {/* Shipping Address */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Shipping Address</h3>
              
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  name="shippingAddress.fullName"
                  value={orderData.shippingAddress.fullName}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                  Address *
                </label>
                <input
                  type="text"
                  name="shippingAddress.address"
                  value={orderData.shippingAddress.address}
                  onChange={handleInputChange}
                  placeholder="Street address, apartment, etc."
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ flex: '2' }}>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                    City *
                  </label>
                  <input
                    type="text"
                    name="shippingAddress.city"
                    value={orderData.shippingAddress.city}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                <div style={{ flex: '1' }}>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                    State *
                  </label>
                  <input
                    type="text"
                    name="shippingAddress.state"
                    value={orderData.shippingAddress.state}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ flex: '2' }}>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                    ZIP Code *
                  </label>
                  <input
                    type="text"
                    name="shippingAddress.zipCode"
                    value={orderData.shippingAddress.zipCode}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                </div>
                <div style={{ flex: '1' }}>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                    Country *
                  </label>
                  <input
                    type="text"
                    name="shippingAddress.country"
                    value={orderData.shippingAddress.country}
                    onChange={handleInputChange}
                    placeholder="United States"
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Billing Address */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                marginBottom: '1rem',
                gap: '0.5rem'
              }}>
                <input
                  type="checkbox"
                  id="sameAddress"
                  checked={useSameAddress}
                  onChange={handleCheckboxChange}
                />
                <label htmlFor="sameAddress" style={{ margin: 0, fontWeight: '500' }}>
                  Billing address is the same as shipping
                </label>
              </div>

              {!useSameAddress && (
                <>
                  <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Billing Address</h3>
                  
                  <div style={{ marginBottom: '0.75rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="billingAddress.fullName"
                      value={orderData.billingAddress.fullName}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '0.75rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                      Address *
                    </label>
                    <input
                      type="text"
                      name="billingAddress.address"
                      value={orderData.billingAddress.address}
                      onChange={handleInputChange}
                      placeholder="Street address, apartment, etc."
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div style={{ flex: '2' }}>
                      <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                        City *
                      </label>
                      <input
                        type="text"
                        name="billingAddress.city"
                        value={orderData.billingAddress.city}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                      />
                    </div>
                    <div style={{ flex: '1' }}>
                      <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                        State *
                      </label>
                      <input
                        type="text"
                        name="billingAddress.state"
                        value={orderData.billingAddress.state}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div style={{ flex: '2' }}>
                      <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                        ZIP Code *
                      </label>
                      <input
                        type="text"
                        name="billingAddress.zipCode"
                        value={orderData.billingAddress.zipCode}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                      />
                    </div>
                    <div style={{ flex: '1' }}>
                      <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: '500' }}>
                        Country *
                      </label>
                      <input
                        type="text"
                        name="billingAddress.country"
                        value={orderData.billingAddress.country}
                        onChange={handleInputChange}
                        placeholder="United States"
                        required
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Payment Method */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Payment Method</h3>
              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                flexWrap: 'wrap',
                background: '#f8f9fa',
                padding: '1rem',
                borderRadius: '8px'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="credit-card"
                    checked={orderData.paymentMethod === 'credit-card'}
                    onChange={handleInputChange}
                    style={{ margin: 0 }}
                  />
                  <span style={{ fontWeight: '500' }}>Credit Card</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={orderData.paymentMethod === 'paypal'}
                    onChange={handleInputChange}
                    style={{ margin: 0 }}
                  />
                  <span style={{ fontWeight: '500' }}>PayPal</span>
                </label>
              </div>
              
              {orderData.paymentMethod === 'credit-card' && (
                <div style={{ marginTop: '1rem', padding: '1rem', background: '#fff', borderRadius: '4px' }}>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                    <strong>Demo Mode:</strong> This is a mock checkout. No real payment processing.
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '1rem',
                background: loading ? '#6c757d' : '#28a745',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {loading ? 'Processing Order...' : `Place Order - ${cart.items.length} items, $${calculateTotal().toFixed(2)}`}
            </button>
          </form>

          <div style={{ 
            textAlign: 'center', 
            marginTop: '2rem', 
            paddingTop: '1rem',
            borderTop: '1px solid #eee',
            color: '#666',
            fontSize: '0.9rem'
          }}>
            <p>🛡️ Secure Checkout | 🔒 SSL Protected | ⚡ Fast Processing</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;