import React from 'react';
import './styles.css';

const Sepetim = ({ cart, removeFromCart, addToCart, clearCart }) => {
  return (
    <div className="cart-page">
      <h1>Sepetim</h1>
      <div className="cart-items">
        {cart.map(item => (
          <div key={item.id} className="cart-item">
            <img src={item.image} alt={item.name} className="cart-item-image" />
            <div className="cart-item-details">
              <h2>{item.name}</h2>
              <p>Fiyat: ${typeof item.price === 'number' ? item.price.toFixed(2) : parseFloat(item.price).toFixed(2)}</p>
              <p>Adet: {item.quantity}</p>
              <button onClick={() => removeFromCart(item.id)}>-</button>
              <button onClick={() => addToCart(item.id)}>+</button>
            </div>
          </div>
        ))}
      </div>
      <p>Toplam: ${cart.reduce((total, item) => total + (typeof item.price === 'number' ? item.price : parseFloat(item.price)) * item.quantity, 0).toFixed(2)}</p>
      <button onClick={clearCart}>Sepeti Temizle</button>
    </div>
  );
};

export default Sepetim;
