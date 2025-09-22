import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Orders() {
  const [orderSummary, setOrderSummary] = useState({
    recentOrders: [],
    totalOrders: 0,
    totalSpent: 0
  });
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      loadOrderData(userData.id);
    } else {
      setError('Please log in to view your orders');
      setLoading(false);
    }
  }, []);

  const loadOrderData = async (userId) => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('token');
      
      // Fetch order summary
      console.log('📊 Loading order summary...');
      const summaryRes = await fetch('/api/orders/recent', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        console.log('✅ Order summary:', summaryData);
        setOrderSummary({
          recentOrders: summaryData.recentOrders || [],
          totalOrders: summaryData.totalOrders || 0,
          totalSpent: summaryData.totalSpent || 0
        });
      } else {
        console.warn('⚠️ Summary failed');
      }

      // Fetch all orders
      console.log('📦 Loading all orders...');
      const ordersRes = await fetch(`/api/orders/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        console.log('✅ Orders loaded:', ordersData.length);
        setAllOrders(ordersData || []);
      } else {
        console.warn('⚠️ Orders fetch failed');
      }
      
    } catch (err) {
      console.error('❌ Error loading orders:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateOrderTotal = (order) => {
    if (!order?.items) return 0;
    return order.items.reduce((total, item) => {
      const price = item.productPrice || item.product?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading orders...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
        <h3>{error}</h3>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Order Summary */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '2rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h2 style={{ margin: '0 0 1.5rem 0' }}>Order History</h2>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#007bff' }}>
              {orderSummary.totalOrders}
            </div>
            <div>Total Orders</div>
          </div>
          <div>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#28a745' }}>
              ${orderSummary.totalSpent.toFixed(2)}
            </div>
            <div>Total Spent</div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {allOrders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <h3>No orders yet</h3>
          <Link to="/">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {allOrders.map((order) => (
            <div key={order._id} style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '1.5rem' 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3>Order #{order._id.slice(-6)}</h3>
                <div>${calculateOrderTotal(order).toFixed(2)}</div>
              </div>
              <div>{formatDate(order.orderDate)}</div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{ flex: 1 }}>
                    <div>{item.productName} ({item.size})</div>
                    <div>Qty: {item.quantity}</div>
                    <div>${(item.productPrice * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1rem' }}>
                <Link to={`/order/${order._id}`}>View Details</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;