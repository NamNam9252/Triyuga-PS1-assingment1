import { useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity } from '../store/cartSlice';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';

export default function CartItem({ item }) {
  const dispatch = useDispatch();

  return (
    <div className="cart-item">
      <div className="cart-item-image">
        <span className="cart-item-emoji">
          {getCategoryEmoji(item.category)}
        </span>
      </div>

      <div className="cart-item-details">
        <h4 className="cart-item-name">{item.name}</h4>
        <span className="cart-item-category">{item.category}</span>
        <span className="cart-item-unit-price">
          ${item.price.toFixed(2)} each
        </span>
      </div>

      <div className="cart-item-controls">
        <div className="quantity-control">
          <button
            className="qty-btn"
            onClick={() =>
              dispatch(
                updateQuantity({ id: item.id, quantity: item.quantity - 1 })
              )
            }
            aria-label="Decrease quantity"
          >
            <FiMinus />
          </button>
          <span className="qty-value">{item.quantity}</span>
          <button
            className="qty-btn"
            onClick={() =>
              dispatch(
                updateQuantity({ id: item.id, quantity: item.quantity + 1 })
              )
            }
            aria-label="Increase quantity"
          >
            <FiPlus />
          </button>
        </div>

        <span className="cart-item-total">
          ${(item.price * item.quantity).toFixed(2)}
        </span>

        <button
          className="btn-remove"
          onClick={() => dispatch(removeFromCart(item.id))}
          aria-label="Remove item"
        >
          <FiTrash2 />
        </button>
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
