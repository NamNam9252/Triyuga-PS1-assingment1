import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { FiStar, FiShoppingCart } from 'react-icons/fi';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    dispatch(addToCart(product));
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const renderStars = (rating) => {
    const stars = [];
    const full = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FiStar
          key={i}
          className={`star ${i < full ? 'star-filled' : ''}`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="product-card">
      <div className="product-image-wrapper">
        <div className="product-image-placeholder">
          <span className="product-emoji">
            {getCategoryEmoji(product.category)}
          </span>
        </div>
        <span className="product-category-badge">{product.category}</span>
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>

        <div className="product-meta">
          <div className="product-rating">
            {renderStars(product.rating)}
            <span className="rating-value">{product.rating}</span>
          </div>
          {/* <span className="product-stock">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span> */}
        </div>

        <div className="product-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <button
            className={`btn btn-add-cart ${added ? 'btn-added' : ''}`}
            onClick={handleAdd}
            disabled={product.stock === 0}
          >
            <FiShoppingCart />
            {added ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

function getCategoryEmoji(category) {
  const emojis = {
    Electronics: '🎧',
    Clothing: '👕',
    Accessories: '👜',
    Home: '🏠',
  };
  return emojis[category] || '📦';
}
