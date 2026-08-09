import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from '../store/cartSlice';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle,
  FiPackage,
  FiArrowLeft,
  FiShoppingBag,
} from 'react-icons/fi';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const { items, totalQuantity, totalAmount } = useSelector(
    (state) => state.cart
  );
  const { user } = useAuth();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber] = useState(
    `SV-${Date.now().toString(36).toUpperCase()}`
  );

  const tax = totalAmount * 0.08;
  const total = totalAmount + tax;

  const handlePlaceOrder = () => {
    setOrderPlaced(true);
    dispatch(clearCart());
  };

  if (orderPlaced) {
    return (
      <div className="checkout-page">
        <div className="order-success">
          <div className="success-icon">
            <FiCheckCircle />
          </div>
          <h1>Order Placed Successfully!</h1>
          <p className="order-number">
            Order Number: <strong>{orderNumber}</strong>
          </p>
          <p>
            Thank you, {user?.name}! Your order is being processed and will be
            shipped soon.
          </p>
          <Link to="/products" className="btn btn-primary">
            <FiShoppingBag /> Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <div className="empty-cart">
          <h2>No items to checkout</h2>
          <p>Your cart is empty. Add some products first!</p>
          <Link to="/products" className="btn btn-primary">
            <FiArrowLeft /> Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <h1>
          <FiPackage className="hero-icon" />
          Checkout
        </h1>
      </div>

      <div className="checkout-layout">
        {/* Order Items */}
        <div className="checkout-items">
          <h3>Order Items ({totalQuantity})</h3>
          <div className="checkout-items-list">
            {items.map((item) => (
              <div key={item.id} className="checkout-item">
                <div className="checkout-item-info">
                  <span className="checkout-item-emoji">
                    {getCategoryEmoji(item.category)}
                  </span>
                  <div>
                    <h4>{item.name}</h4>
                    <span className="checkout-item-qty">
                      Qty: {item.quantity}
                    </span>
                  </div>
                </div>
                <span className="checkout-item-price">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="checkout-summary-card">
          <h3>Order Summary</h3>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="free-shipping">Free</span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="checkout-user-info">
            <p>
              Ordering as: <strong>{user?.name}</strong>
            </p>
            <p>{user?.email}</p>
          </div>

          <button
            className="btn btn-primary btn-full btn-place-order"
            onClick={handlePlaceOrder}
          >
            <FiCheckCircle /> Place Order — ${total.toFixed(2)}
          </button>

          <Link to="/cart" className="btn btn-ghost btn-full">
            <FiArrowLeft /> Back to Cart
          </Link>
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
