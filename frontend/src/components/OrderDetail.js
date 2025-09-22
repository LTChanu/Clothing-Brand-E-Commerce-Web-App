import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/orders/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Order not found');
      }
    } catch (err) {
      console.error('Error fetching order:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateOrderTotal = () => {
    if (!order?.items) return 0;
    return order.items.reduce((total, item) => {
      const price = item.product?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: '#666' }}>
          Loading order details...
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

  if (error || !order) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
        <h3>Error</h3>
        <p>{error || 'Order not found'}</p>
        <Link 
          to="/orders" 
          style={{
            display: 'inline-block',
            padding: '0.75rem 1.5rem',
            background: '#007bff',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <div>
          <Link to="/orders" style={{ color: '#666', textDecoration: 'none' }}>
            ← Back to Orders
          </Link>
        </div>
        <div style={{ textAlign: 'right' }}>
          <h1 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>
            Order #{order._id.slice(-6).toUpperCase()}
          </h1>
          <div style={{ color: '#666' }}>
            Placed on {formatDate(order.orderDate)}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr 1fr' }}>
        {/* Order Details */}
        <div>
          <h2 style={{ marginBottom: '1rem', color: '#333' }}>Order Details</h2>
          
          <div style={{ 
            background: '#f8f9fa', 
            padding: '1.5rem', 
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Order Date:</span>
                <span>{formatDate(order.orderDate)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Order Status:</span>
                <span style={{ color: '#28a745', fontWeight: '500' }}>Confirmed</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Items:</span>
                <span>{order.items.length}</span>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                fontWeight: 'bold',
                fontSize: '1.1rem',
                borderTop: '1px solid #dee2e6',
                paddingTop: '0.5rem',
                marginTop: '0.5rem'
              }}>
                <span>Total Amount:</span>
                <span>${calculateOrderTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div style={{ 
            background: '#fff', 
            border: '1px solid #dee2e6', 
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>
                    Item
                  </th>
                  <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>
                    Size & Qty
                  </th>
                  <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid #dee2e6' }}>
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img 
                          src={item.product?.imageUrl || 'https://via.placeholder.com/60x60?text=Product'}
                          alt={item.product?.name}
                          style={{ 
                            width: '60px', 
                            height: '60px', 
                            objectFit: 'cover', 
                            borderRadius: '4px' 
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                            {item.product?.name || 'Product'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: '#666' }}>
                        <div>Size: <span style={{ fontWeight: '500' }}>{item.size}</span></div>
                        <div>Qty: <span style={{ fontWeight: '500' }}>{item.quantity}</span></div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ fontWeight: 'bold', color: '#28a745' }}>
                        ${(item.product?.price * item.quantity || 0).toFixed(2)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Details */}
        <div>
          <h2 style={{ marginBottom: '1rem', color: '#333' }}>Customer Details</h2>
          
          <div style={{ 
            background: '#f8f9fa', 
            padding: '1.5rem', 
            borderRadius: '8px',
            marginBottom: '1.5rem'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Shipping Address</h3>
            <div style={{ lineHeight: '1.6', color: '#333' }}>
              <div style={{ fontWeight: '500', marginBottom: '0.5rem' }}>
                {order.shippingAddress?.fullName || 'N/A'}
              </div>
              <div>{order.shippingAddress?.address || 'N/A'}</div>
              <div>{order.shippingAddress?.city || 'N/A'}, {order.shippingAddress?.state || ''} {order.shippingAddress?.zipCode || ''}</div>
              <div>{order.shippingAddress?.country || 'N/A'}</div>
            </div>
          </div>

          <div style={{ 
            background: '#f8f9fa', 
            padding: '1.5rem', 
            borderRadius: '8px'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Billing Address</h3>
            <div style={{ lineHeight: '1.6', color: '#333' }}>
              <div style={{ fontWeight: '500', marginBottom: '0.5rem' }}>
                {order.billingAddress?.fullName || 'N/A'}
              </div>
              <div>{order.billingAddress?.address || 'N/A'}</div>
              <div>{order.billingAddress?.city || 'N/A'}, {order.billingAddress?.state || ''} {order.billingAddress?.zipCode || ''}</div>
              <div>{order.billingAddress?.country || 'N/A'}</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ 
        textAlign: 'center', 
        marginTop: '2rem', 
        padding: '1rem',
        background: '#e9ecef',
        borderRadius: '8px',
        color: '#666'
      }}>
        <p>📧 Check your email for order confirmation</p>
        <p>📦 Order will be processed within 24 hours</p>
      </div>
    </div>
  );
}

export default OrderDetail;