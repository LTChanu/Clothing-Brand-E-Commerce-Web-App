import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';

function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [cartUserId, setCartUserId] = useState(null);
  
  // Get cart count for current user/guest - REFRESH ON USER CHANGE
  useEffect(() => {
    const getCartCount = async () => {
      const storedUser = localStorage.getItem('user');
      const guestId = sessionStorage.getItem('guestId');
      
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setCartUserId(userData.id);
        try {
          const res = await fetch(`/api/cart?userId=${userData.id}`);
          if (res.ok) {
            const data = await res.json();
            setCartCount(data?.items?.length || 0);
          } else {
            setCartCount(0);
          }
        } catch (err) {
          console.error('Error fetching cart count:', err);
          setCartCount(0);
        }
      } else if (guestId) {
        setCartUserId(guestId);
        try {
          const res = await fetch(`/api/cart?userId=${guestId}`);
          if (res.ok) {
            const data = await res.json();
            setCartCount(data?.items?.length || 0);
          } else {
            setCartCount(0);
          }
        } catch (err) {
          console.error('Error fetching guest cart count:', err);
          setCartCount(0);
        }
      } else {
        setCartCount(0);
      }
    };

    getCartCount();
  }, [user]); // Refresh when user changes (login/logout)

  // Parse current search params from URL
  const searchParams = new URLSearchParams(location.search);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSize, setSelectedSize] = useState(searchParams.get('size') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const handleSearch = (e) => {
    e.preventDefault();
    
    const params = new URLSearchParams();
    
    if (searchQuery.trim()) params.set('query', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedSize) params.set('size', selectedSize);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    
    params.set('page', '1');
    params.set('limit', '10');
    
    navigate(`/search?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedSize('');
    setMinPrice('');
    setMaxPrice('');
    navigate('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('guestId');
    setCartCount(0);
    setCartUserId(null);
    if (onLogout) onLogout();
    navigate('/');
  };

  // Sync search params with state when location changes
  useEffect(() => {
    setSearchQuery(searchParams.get('query') || '');
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedSize(searchParams.get('size') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
  }, [location.search]);

  const hasActiveFilters = () => {
    return searchQuery || selectedCategory || selectedSize || minPrice || maxPrice;
  };

  return (
    <header style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      padding: '1rem', 
      background: '#222', 
      color: '#fff',
      flexWrap: 'wrap',
      gap: '1rem'
    }}>
      <div>
        <Link 
          to="/" 
          style={{ 
            color: '#fff', 
            textDecoration: 'none',
            fontSize: '1.5rem',
            fontWeight: 'bold'
          }}
        >
          Clothing Store
        </Link>
      </div>
      
      {/* Search and Filter Form */}
      <form 
        onSubmit={handleSearch} 
        style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          alignItems: 'center', 
          gap: '0.5rem',
          flex: 1,
          maxWidth: '800px'
        }}
      >
        {/* Search Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '0.5rem',
              border: '1px solid #ccc',
              borderRadius: '4px',
              minWidth: '200px',
              background: '#fff'
            }}
          />
          <button
            type="submit"
            style={{
              padding: '0.5rem 1rem',
              background: '#fff',
              color: '#222',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Search
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              padding: '0.5rem',
              border: '1px solid #ccc',
              borderRadius: '4px',
              background: '#fff'
            }}
          >
            <option value="">All Categories</option>
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Kids">Kids</option>
          </select>

          {/* Size Filter */}
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            style={{
              padding: '0.5rem',
              border: '1px solid #ccc',
              borderRadius: '4px',
              background: '#fff'
            }}
          >
            <option value="">All Sizes</option>
            <option value="S">S</option>
            <option value="M">M</option>
            <option value="L">L</option>
            <option value="XL">XL</option>
          </select>

          {/* Price Range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              min="0"
              style={{
                width: '60px',
                padding: '0.5rem',
                border: '1px solid #ccc',
                borderRadius: '4px',
                background: '#fff'
              }}
            />
            <span style={{ color: '#fff' }}>-</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              min="0"
              style={{
                width: '60px',
                padding: '0.5rem',
                border: '1px solid #ccc',
                borderRadius: '4px',
                background: '#fff'
              }}
            />
          </div>

          {/* Apply Filters Button */}
          <button
            type="submit"
            style={{
              padding: '0.5rem 1rem',
              background: '#28a745',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Apply
          </button>

          {/* Clear Filters Button */}
          {hasActiveFilters() && (
            <button
              type="button"
              onClick={clearFilters}
              style={{
                padding: '0.5rem 1rem',
                background: '#dc3545',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {/* Navigation */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Cart Link - Always visible */}
        <Link 
          to="/cart" 
          style={{ 
            color: '#fff', 
            textDecoration: 'none', 
            fontWeight: 'bold',
            position: 'relative',
            padding: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}
        >
          Cart
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '0',
              right: '0',
              background: '#dc3545',
              color: '#fff',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              fontSize: '0.7rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {cartCount}
            </span>
          )}
        </Link>

        {/* Show either Login/Signup OR Username/Logout */}
        {user ? (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    gap: '1rem',
    background: 'rgba(255,255,255,0.1)',
    padding: '0.5rem 1rem',
    borderRadius: '20px'
  }}>
    <Link 
      to="/orders"
      style={{ 
        color: '#fff', 
        textDecoration: 'none',
        padding: '0.5rem 1rem',
        border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '4px',
        fontSize: '0.9rem',
        transition: 'all 0.2s ease'
      }}
      onMouseEnter={(e) => {
        e.target.style.background = 'rgba(255,255,255,0.1)';
      }}
      onMouseLeave={(e) => {
        e.target.style.background = 'transparent';
      }}
    >
      Orders
    </Link>
    
    <span 
      style={{ 
        color: '#fff', 
        fontWeight: '500',
        fontSize: '0.95rem'
      }}
      title={`Welcome back, ${user.name}!`}
    >
      👋 {user.name}
          </span>
          <button 
            onClick={handleLogout}
            style={{ 
              padding: '0.5rem 1rem', 
              background: '#dc3545', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#c82333';
              e.target.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#dc3545';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Logout
          </button>
        </div>
        ) : (
          /* LOGGED OUT STATE: Show login and signup */
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link 
              to="/login" 
              style={{ 
                color: '#fff', 
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                border: '1px solid #fff',
                borderRadius: '4px',
                transition: 'all 0.2s ease',
                fontWeight: '500',
                fontSize: '0.9rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#fff';
                e.target.style.color = '#222';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent';
                e.target.style.color = '#fff';
              }}
            >
              Login
            </Link>
            <Link 
              to="/signup" 
              style={{ 
                color: '#fff', 
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                background: '#007bff',
                borderRadius: '4px',
                transition: 'all 0.2s ease',
                fontWeight: '500',
                fontSize: '0.9rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#0056b3';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#007bff';
              }}
            >
              Sign Up
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

Header.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string,
    email: PropTypes.string
  }),
  onLogout: PropTypes.func.isRequired
};

export default Header;