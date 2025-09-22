import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Cart({ key: refreshKey }) { // Accept key prop for forced refresh
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  // Reset state when key changes (forced refresh)
  useEffect(() => {
    setLoading(true);
    setCart(null);
    setError(null);
  }, [refreshKey]);

  // Get user ID and login status
  useEffect(() => {
    const updateUserState = () => {
      const storedUser = localStorage.getItem('user');
      const guestId = sessionStorage.getItem('guestId');
      
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUserId(userData.id);
          setIsLoggedIn(true);
        } catch (error) {
          console.error('Error parsing user data:', error);
          setUserId(null);
          setIsLoggedIn(false);
        }
      } else if (guestId) {
        setUserId(guestId);
        setIsLoggedIn(false);
      } else {
        // Create new guest session
        const newGuestId = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('guestId', newGuestId);
        setUserId(newGuestId);
        setIsLoggedIn(false);
      }
    };

    updateUserState();

    // Listen for storage changes (login/logout in other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'token' || e.key === 'guestId') {
        updateUserState();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshKey]);

  const fetchCart = async (currentUserId) => {
    if (!currentUserId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      console.log(`Fetching cart for userId: ${currentUserId} (loggedIn: ${isLoggedIn})`);
      
      const url = `/api/cart?userId=${currentUserId}`;
      
      const res = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      
      console.log('Cart response:', data);
      
      if (res.ok) {
        setCart(data || { items: [] });
      } else {
        setCart({ items: [] });
        console.error('Cart fetch failed:', data);
      }
    } catch (err) {
      setError("Failed to load cart. Please try again later.");
      console.error("Error fetching cart:", err);
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  };

  // Refresh cart when userId changes (after login)
  useEffect(() => {
    if (userId) {
      console.log('UserId changed, fetching cart...');
      fetchCart(userId);
    }
  }, [userId, refreshKey]);

  const handleUpdate = async (itemId, quantity) => {
    if (!userId || quantity < 1) return;
    
    try {
      const url = `/api/cart/${itemId}?userId=${userId}`;
      
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data.cart || data);
      }
    } catch (err) {
      console.error("Error updating item:", err);
    }
  };

  const handleDelete = async (itemId) => {
    if (!userId) return;
    
    try {
      const url = `/api/cart/${itemId}?userId=${userId}`;
      
      const res = await fetch(url, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchCart(userId); // reload cart after delete
      }
    } catch (err) {
      console.error("Error deleting item:", err);
    }
  };

  const handleLoginToSaveCart = () => {
    // Store guest cart info before redirecting to login
    if (!isLoggedIn && cart?.items?.length > 0) {
      sessionStorage.setItem('pendingCart', JSON.stringify({
        items: cart.items,
        guestId: userId
      }));
    }
    navigate('/login');
  };

  const calculateTotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => {
      const price = item.productPrice || item.product?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartStatus = () => {
    if (isLoggedIn) {
      return {
        text: 'Saved to your account',
        color: '#28a745',
        icon: '✓'
      };
    } else {
      return {
        text: 'Guest cart - will be lost when you close browser',
        color: '#856404',
        icon: '⚠️'
      };
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <div style={{ fontSize: "1.2rem", color: "#666" }}>
          {isLoggedIn ? 'Loading your cart...' : 'Loading cart...'}
          <div style={{ 
            marginTop: "1rem", 
            width: "40px", 
            height: "40px", 
            border: "4px solid #f3f3f3", 
            borderTop: "4px solid #007bff", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite",
            margin: "0 auto"
          }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "2rem", textAlign: "center", color: "red" }}>
        <h3>Error</h3>
        <p>{error}</p>
        <button 
          onClick={() => fetchCart(userId)} 
          style={{
            padding: "0.5rem 1rem",
            background: "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  const cartStatus = getCartStatus();
  const hasItems = cart?.items?.length > 0;

  console.log('Cart render:', { userId, isLoggedIn, hasItems, items: cart?.items?.length });

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: "2rem",
        flexWrap: "wrap",
        gap: "1rem"
      }}>
        <div>
          <h3 style={{ margin: 0, color: "#333" }}>Your Cart ({hasItems ? cart.items.length : 0} items)</h3>
          {hasItems && (
            <div style={{ 
              fontSize: "0.9rem", 
              color: cartStatus.color,
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}>
              <span>{cartStatus.icon}</span>
              <span>{cartStatus.text}</span>
            </div>
          )}
        </div>
        
        {hasItems && (
          <div style={{ 
            fontSize: "1.5rem", 
            fontWeight: "bold", 
            color: "#007bff",
            textAlign: "right"
          }}>
            Total: ${calculateTotal().toFixed(2)}
          </div>
        )}
      </div>

      {/* Cart Status Bar */}
      {!isLoggedIn && hasItems && (
        <div style={{ 
          marginBottom: "2rem", 
          padding: "1rem", 
          background: "#fff3cd", 
          border: "1px solid #ffeaa7", 
          borderRadius: "8px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "1.2rem" }}>⚠️</span>
            <div>
              <strong style={{ color: "#856404" }}>Guest Cart Notice</strong>
              <p style={{ margin: "0", fontSize: "0.9rem", color: "#856404" }}>
                Your cart items will be lost when you close your browser. Login to save your cart!
              </p>
            </div>
          </div>
          <button 
            onClick={handleLoginToSaveCart}
            style={{
              padding: "0.5rem 1rem",
              background: "#007bff",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "500",
              transition: "background-color 0.2s ease"
            }}
            onMouseEnter={(e) => e.target.style.background = "#0056b3"}
            onMouseLeave={(e) => e.target.style.background = "#007bff"}
          >
            Login to Save Cart
          </button>
        </div>
      )}

      {/* Cart Items or Empty State */}
      {hasItems ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
          {cart.items.map((item) => (
            <CartItem
              key={item._id || item.product}
              item={item}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              userId={userId}
            />
          ))}
        </div>
      ) : (
        <div style={{ 
          textAlign: "center", 
          padding: "4rem 2rem", 
          color: "#666",
          background: "#f8f9fa",
          borderRadius: "8px"
        }}>
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🛒</div>
          <h4 style={{ margin: "0 0 1rem 0", color: "#333" }}>Your cart is empty</h4>
          <p style={{ margin: "0 0 2rem 0" }}>
            Add some items to get started!
          </p>
          <Link 
            to="/" 
            style={{ 
              display: "inline-block",
              padding: "0.75rem 1.5rem",
              background: "#28a745",
              color: "#fff",
              textDecoration: "none",
              borderRadius: "4px",
              fontWeight: "500",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#218838";
              e.target.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#28a745";
              e.target.style.transform = "translateY(0)";
            }}
          >
            Start Shopping
          </Link>
        </div>
      )}

      {/* Cart Summary */}
      {hasItems && (
        <div style={{ 
          marginTop: "2rem", 
          padding: "2rem", 
          background: "#f8f9fa", 
          borderRadius: "8px",
          textAlign: "center",
          border: "1px solid #dee2e6"
        }}>
          <div style={{ 
            fontSize: "2rem", 
            fontWeight: "bold", 
            color: "#333",
            marginBottom: "1rem"
          }}>
            Total: ${calculateTotal().toFixed(2)}
          </div>
          
          {!isLoggedIn && (
            <div style={{ marginBottom: "1rem" }}>
              <button 
                onClick={handleLoginToSaveCart}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "#ffc107",
                  color: "#212529",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: "500",
                  marginRight: "1rem",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#e0a800";
                  e.target.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#ffc107";
                  e.target.style.transform = "translateY(0)";
                }}
              >
                Login to Save Cart
              </button>
            </div>
          )}
          
          <Link 
            to="/checkout"
            style={{ 
              display: 'inline-block',
              padding: "1rem 2rem", 
              background: "#28a745", 
              color: "#fff", 
              textDecoration: "none",
              borderRadius: "4px", 
              fontSize: "1.1rem", 
              fontWeight: "bold", 
              cursor: "pointer",
              transition: "all 0.2s ease",
              marginRight: "1rem"
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#218838";
              e.target.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#28a745";
              e.target.style.transform = "translateY(0)";
            }}
          >
            Proceed to Checkout
          </Link>
          
          <Link 
            to="/" 
            style={{ 
              display: 'inline-block',
              padding: "1rem 2rem", 
              background: "#6c757d", 
              color: "#fff", 
              textDecoration: "none",
              borderRadius: "4px", 
              fontSize: "1.1rem", 
              fontWeight: "bold", 
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#5a6268";
              e.target.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#6c757d";
              e.target.style.transform = "translateY(0)";
            }}
          >
            Continue Shopping
          </Link>
        </div>
      )}
    </div>
  );
}

// CartItem component (same as before)
function CartItem({ item, onUpdate, onDelete, userId }) {
  const [quantity, setQuantity] = useState(item.quantity);
  const [localPrice, setLocalPrice] = useState(
    item.productPrice || item.product?.price || 0
  );

  const calculateItemTotal = () => {
    return (localPrice * quantity).toFixed(2);
  };

  const handleQuantityChange = (e) => {
    const newQuantity = Number(e.target.value);
    if (newQuantity < 1) return;
    
    setQuantity(newQuantity);
    if (userId) {
      onUpdate(item._id, newQuantity);
    }
  };

  const handleUpdateClick = () => {
    if (userId && quantity >= 1) {
      onUpdate(item._id, quantity);
    }
  };

  const handleDeleteClick = () => {
    if (userId) {
      onDelete(item._id);
    }
  };

  return (
    <div style={{
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "1.5rem",
      background: "#fff",
      display: "flex",
      gap: "1rem",
      alignItems: "flex-start"
    }}>
      <div style={{ flexShrink: 0 }}>
        <img
          src={item.product?.imageUrl || "https://via.placeholder.com/100x100?text=Product"}
          alt={item.productName}
          style={{
            width: "100px",
            height: "100px",
            objectFit: "cover",
            borderRadius: "4px"
          }}
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/100x100?text=Product";
          }}
        />
      </div>

      <div style={{ flex: 1 }}>
        <h4 style={{ 
          margin: "0 0 0.5rem 0", 
          color: "#333",
          fontSize: "1.1rem",
          fontWeight: "600"
        }}>
          {item.productName || item.product?.name || "Product"}
        </h4>
        
        <div style={{ 
          marginBottom: "0.5rem", 
          color: "#666",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem"
        }}>
          <strong style={{ color: "#333" }}>Size:</strong>
          <span style={{ 
            background: "#e9ecef", 
            padding: "0.25rem 0.5rem", 
            borderRadius: "4px",
            fontSize: "0.9rem"
          }}>{item.size}</span>
        </div>
        
        <div style={{ 
          marginBottom: "1rem", 
          color: "#666",
          fontWeight: "500"
        }}>
          <strong>Price:</strong> ${localPrice.toFixed(2)}
        </div>

        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "0.5rem", 
          marginBottom: "1rem" 
        }}>
          <strong style={{ color: "#333" }}>Quantity:</strong>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={handleQuantityChange}
            style={{ 
              width: "60px", 
              padding: "0.5rem", 
              border: "1px solid #ddd", 
              borderRadius: "4px",
              textAlign: "center",
              fontSize: "1rem"
            }}
          />
          <button 
            onClick={handleUpdateClick}
            disabled={!userId}
            style={{
              padding: "0.5rem 1rem",
              background: !userId ? "#6c757d" : "#007bff",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: !userId ? "not-allowed" : "pointer",
              fontSize: "0.9rem",
              fontWeight: "500",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              if (userId) {
                e.target.style.background = "#0056b3";
                e.target.style.transform = "translateY(-1px)";
              }
            }}
            onMouseLeave={(e) => {
              if (userId) {
                e.target.style.background = "#007bff";
                e.target.style.transform = "translateY(0)";
              }
            }}
          >
            Update
          </button>
        </div>

        <div style={{ 
          fontSize: "1.2rem", 
          fontWeight: "bold", 
          color: "#28a745",
          marginBottom: "1rem",
          padding: "0.5rem",
          background: "#d4edda",
          borderRadius: "4px",
          display: "inline-block"
        }}>
          Item Total: ${calculateItemTotal()}
        </div>
      </div>

      <button
        onClick={handleDeleteClick}
        disabled={!userId}
        style={{ 
          padding: "0.75rem", 
          background: !userId ? "#6c757d" : "#dc3545", 
          color: "#fff", 
          border: "none", 
          borderRadius: "4px", 
          cursor: !userId ? "not-allowed" : "pointer",
          alignSelf: "flex-start",
          flexShrink: 0,
          fontSize: "1.5rem",
          lineHeight: 1,
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.2s ease"
        }}
        onMouseEnter={(e) => {
          if (userId) {
            e.target.style.background = "#c82333";
            e.target.style.transform = "scale(1.1)";
          }
        }}
        onMouseLeave={(e) => {
          if (userId) {
            e.target.style.background = "#dc3545";
            e.target.style.transform = "scale(1)";
          }
        }}
        title={!userId ? "Login to modify cart" : "Remove item"}
      >
        ×
      </button>
    </div>
  );
}

export default Cart;