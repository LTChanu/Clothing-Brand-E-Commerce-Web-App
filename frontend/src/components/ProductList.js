import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;
  const query = searchParams.get('query') || '';
  const category = searchParams.get('category') || '';
  const size = searchParams.get('size') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  // Update currentPage state when page param changes
  useEffect(() => {
    setCurrentPage(page);
  }, [page]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Build query string with current params
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          ...(query && { query }),
          ...(category && { category }),
          ...(size && { size }),
          ...(minPrice && { minPrice }),
          ...(maxPrice && { maxPrice })
        });

        const res = await fetch(`/api/products/search?${params.toString()}`);
        const data = await res.json();
        
        if (res.ok) {
          setProducts(data.products || []);
          setTotal(data.total || 0);
          setCurrentPage(Number(data.page) || 1);
          setTotalPages(data.pages || 1);
        } else {
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
          setError(data.error || 'Failed to load products');
        }
      } catch (err) {
        setError('Failed to load products. Please try again later.');
        console.error('Error fetching products:', err);
        setProducts([]);
        setTotal(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, limit, query, category, size, minPrice, maxPrice]);

  // Handle pagination - properly update URL params
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) {
      return;
    }

    // Create new search params with updated page
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('page', newPage.toString());
    
    // Update URL and state
    setSearchParams(newSearchParams);
    setCurrentPage(newPage);
    
    // Scroll to top for better UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle search/filter changes from header - reset to page 1
  const handleSearchParamsChange = () => {
    const newPage = Number(searchParams.get('page')) || 1;
    if (newPage !== 1) {
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set('page', '1');
      setSearchParams(newSearchParams);
    }
  };

  useEffect(() => {
    handleSearchParamsChange();
  }, [query, category, size, minPrice, maxPrice]);

  // Check if any filters are active
  const hasActiveFilters = () => {
    return query || category || size || minPrice || maxPrice;
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: '#666' }}>
          Loading products...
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

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
        <h3>Error</h3>
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          style={{
            padding: '0.5rem 1rem',
            background: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  const getSearchSummary = () => {
    const filters = [];
    if (query) filters.push(`"${query}"`);
    if (category) filters.push(category);
    if (size) filters.push(`Size: ${size}`);
    if (minPrice || maxPrice) {
      const priceRange = [];
      if (minPrice) priceRange.push(`$${minPrice}`);
      if (maxPrice) priceRange.push(`$${maxPrice}`);
      filters.push(`Price: ${priceRange.join(' - ')}`);
    }
    
    return filters.length > 0 
      ? `Showing results for: ${filters.join(', ')}` 
      : 'Featured Products';
  };

  const startIndex = (currentPage - 1) * limit + 1;
  const endIndex = Math.min(currentPage * limit, total);

  return (
    <div style={{ padding: '2rem' }}>
      {/* Search Summary */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>
          {getSearchSummary()}
        </h3>
        {total > 0 && (
          <p style={{ 
            color: '#666', 
            margin: '0.5rem 0', 
            fontSize: '0.9rem' 
          }}>
            Showing {startIndex} - {endIndex} of {total} products
            {hasActiveFilters() && (
              <>
                {' '}•{' '}
                <Link 
                  to="/" 
                  style={{ 
                    color: '#007bff', 
                    textDecoration: 'none',
                    fontWeight: '500'
                  }}
                >
                  Clear all filters
                </Link>
              </>
            )}
          </p>
        )}
      </div>

      {/* Products Grid */}
      {products && products.length > 0 ? (
        <>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {products.map((product) => (
              <Link 
                to={`/product/${product._id}`} 
                key={product._id} 
                style={{ 
                  textDecoration: 'none', 
                  color: 'inherit',
                  position: 'relative'
                }}
              >
                <div style={{ 
                  border: '1px solid #e0e0e0', 
                  borderRadius: '12px', 
                  padding: '1.5rem', 
                  background: '#fff', 
                  cursor: 'pointer', 
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                }}
                >
                  <div style={{ 
                    position: 'relative', 
                    height: '200px', 
                    overflow: 'hidden',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                  }}>
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }} 
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/250x200?text=No+Image';
                      }}
                    />
                  </div>
                  
                  <div style={{ 
                    marginBottom: '0.5rem' 
                  }}>
                    <h4 style={{ 
                      margin: '0 0 0.5rem 0', 
                      fontSize: '1.1rem',
                      fontWeight: '600',
                      lineHeight: '1.3',
                      color: '#333'
                    }}>
                      {product.name}
                    </h4>
                    
                    <p style={{ 
                      margin: '0 0 0.5rem 0', 
                      color: '#666', 
                      fontSize: '0.9rem',
                      textTransform: 'capitalize'
                    }}>
                      {product.category}
                    </p>
                    
                    {product.sizes && product.sizes.length > 0 && (
                      <p style={{ 
                        margin: '0 0 0.5rem 0', 
                        color: '#888', 
                        fontSize: '0.8rem',
                        fontStyle: 'italic'
                      }}>
                        Sizes: {product.sizes.join(', ')}
                      </p>
                    )}
                  </div>
                  
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginTop: 'auto'
                  }}>
                    <span style={{ 
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      color: '#007bff'
                    }}>
                      ${product.price}
                    </span>
                    <span style={{ 
                      color: '#28a745', 
                      fontSize: '0.8rem',
                      fontWeight: '500'
                    }}>
                      In Stock
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Enhanced Pagination */}
          {totalPages > 1 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: '0.5rem',
              marginTop: '3rem',
              padding: '1rem',
              background: '#f8f9fa',
              borderRadius: '8px'
            }}>
              {/* Previous Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '0.75rem 1.25rem',
                  background: currentPage === 1 ? '#e9ecef' : '#007bff',
                  color: currentPage === 1 ? '#6c757d' : '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.background = '#0056b3';
                    e.target.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.background = '#007bff';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                ← Previous
              </button>
              
              {/* Page Numbers */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.25rem',
                minWidth: '200px'
              }}>
                {/* First page button */}
                {currentPage > 1 && (
                  <button
                    onClick={() => handlePageChange(1)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      background: currentPage === 1 ? '#007bff' : '#f8f9fa',
                      color: currentPage === 1 ? '#fff' : '#333',
                      border: '1px solid #dee2e6',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '0.9rem',
                      minWidth: '40px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== 1) {
                        e.target.style.background = '#e9ecef';
                        e.target.style.transform = 'translateY(-1px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== 1) {
                        e.target.style.background = '#f8f9fa';
                        e.target.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    1
                  </button>
                )}

                {/* Ellipsis for first gap */}
                {currentPage > 3 && (
                  <span style={{ padding: '0.5rem', color: '#6c757d' }}>...</span>
                )}

                {/* Show pages around current page (max 5 visible pages) */}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(pageNum => {
                    // Show first 2 pages
                    if (pageNum <= 2) return true;
                    // Show last 2 pages
                    if (pageNum >= totalPages - 1) return true;
                    // Show pages within 1 of current page
                    if (Math.abs(pageNum - currentPage) <= 1) return true;
                    return false;
                  })
                  .map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      style={{
                        padding: '0.5rem 0.75rem',
                        background: pageNum === currentPage ? '#007bff' : '#f8f9fa',
                        color: pageNum === currentPage ? '#fff' : '#333',
                        border: '1px solid #dee2e6',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: pageNum === currentPage ? 'bold' : '500',
                        fontSize: '0.9rem',
                        minWidth: '40px',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (pageNum !== currentPage) {
                          e.target.style.background = '#e9ecef';
                          e.target.style.transform = 'translateY(-1px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (pageNum !== currentPage) {
                          e.target.style.background = '#f8f9fa';
                          e.target.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                {/* Ellipsis for last gap */}
                {currentPage < totalPages - 2 && totalPages > 3 && (
                  <span style={{ padding: '0.5rem', color: '#6c757d' }}>...</span>
                )}

                {/* Last page button (only if not already shown) */}
                {currentPage < totalPages && totalPages > 1 && (
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      background: currentPage === totalPages ? '#007bff' : '#f8f9fa',
                      color: currentPage === totalPages ? '#fff' : '#333',
                      border: '1px solid #dee2e6',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '0.9rem',
                      minWidth: '40px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== totalPages) {
                        e.target.style.background = '#e9ecef';
                        e.target.style.transform = 'translateY(-1px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== totalPages) {
                        e.target.style.background = '#f8f9fa';
                        e.target.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    {totalPages}
                  </button>
                )}
              </div>
              
              {/* Next Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '0.75rem 1.25rem',
                  background: currentPage === totalPages ? '#e9ecef' : '#007bff',
                  color: currentPage === totalPages ? '#6c757d' : '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.background = '#0056b3';
                    e.target.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.background = '#007bff';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                Next →
              </button>
              
              {/* Page Info */}
              <div style={{ 
                marginLeft: '1rem', 
                color: '#6c757d', 
                fontSize: '0.9rem',
                whiteSpace: 'nowrap'
              }}>
                Page {currentPage} of {totalPages}
              </div>
            </div>
          )}
        </>
      ) : (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem 2rem',
          color: '#666'
        }}>
          <div style={{ 
            fontSize: '3rem', 
            marginBottom: '1rem',
            opacity: '0.3'
          }}>
            😔
          </div>
          <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>
            No products found
          </h4>
          <p style={{ margin: '0 0 2rem 0' }}>
            Try adjusting your search criteria or filters.
          </p>
          <Link 
            to="/"
            style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              background: '#007bff',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#0056b3';
              e.target.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#007bff';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Browse All Products
          </Link>
        </div>
      )}
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default ProductList;