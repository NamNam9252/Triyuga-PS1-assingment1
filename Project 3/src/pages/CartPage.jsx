import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from '../store/cartSlice';
import { Link } from 'react-router-dom';
import CartItem from '../components/CartItem';
import { FiShoppingCart, FiTrash2, FiArrowRight, FiArrowLeft } from 'react-icons/fi';

export default function CartPage() {
  const dispatch = useDispatch();
  const { items, totalQuantity, totalAmount } = useSelector(
    (state) => state.cart
  );

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="empty-cart">
          <div className="empty-cart-icon">
            <FiShoppingCart />
          </div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any items yet.</p>
          <Link to="/products" className="btn btn-primary">
            <FiArrowLeft /> Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>
          <FiShoppingCart className="hero-icon" />
          Shopping Cart
        </h1>
        <span className="cart-count">{totalQuantity} items</span>
      </div>

      <div className="cart-layout">
        {/* Cart Items */}
        <div className="cart-items-list">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}

          <div className="cart-actions">
            <Link to="/products" className="btn btn-ghost">
              <FiArrowLeft /> Continue Shopping
            </Link>
            <button
              className="btn btn-danger"
              onClick={() => dispatch(clearCart())}
            >
              <FiTrash2 /> Clear Cart
            </button>
          </div>
        </div>

        {/* Cart Summary */}
        <div className="cart-summary-card">
          <h3>Order Summary</h3>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal ({totalQuantity} items)</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="free-shipping">Free</span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>${(totalAmount * 0.08).toFixed(2)}</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${(totalAmount * 1.08).toFixed(2)}</span>
            </div>
          </div>

          <Link to="/checkout" className="btn btn-primary btn-full">
            Proceed to Checkout <FiArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
