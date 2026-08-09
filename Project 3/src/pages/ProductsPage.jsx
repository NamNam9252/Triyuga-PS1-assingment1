import { useState } from 'react';
import { useGetProductsQuery } from '../store/apiSlice';
import ProductCard from '../components/ProductCard';
import { FiSearch, FiGrid, FiRefreshCw } from 'react-icons/fi';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Accessories', 'Home'];

export default function ProductsPage() {
  // RTK Query hook — replaces useDispatch + useSelector + useEffect
  // Automatically fetches on mount, caches results, deduplicates requests
  const { data: items = [], isLoading, isError, error, refetch } = useGetProductsQuery();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = items.filter((product) => {
    const matchesCategory =
      activeCategory === 'All' || product.category === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="products-page">
      {/* Hero Header */}
      <div className="products-hero">
        <h1>
          <FiGrid className="hero-icon" />
          Discover Products
        </h1>
        <p>Curated collection of premium items for every lifestyle</p>
      </div>

      {/* Filters Bar */}
      <div className="filters-bar">
        <div className="search-wrapper">
          <FiSearch className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="category-tabs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading && (
        <div className="page-loader">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      )}

      {isError && (
        <div className="error-state">
          <p>😕 {error?.data?.message || error?.error || 'Failed to load products'}</p>
          <button
            className="btn btn-primary"
            onClick={refetch}
          >
            <FiRefreshCw /> Try Again
          </button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          <div className="products-count">
            Showing {filteredProducts.length} of {items.length} products
          </div>
          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <p>No products match your search.</p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

