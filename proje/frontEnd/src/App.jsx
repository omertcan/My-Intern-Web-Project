import React, { useState, useEffect } from 'react';
import './styles.css';
import Modal from './Modal'; // Modal bileşenini içe aktar

const App = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '' });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  useEffect(() => {
    fetchProducts();
    checkLoginStatus();
  }, []);

  useEffect(() => {
    searchProducts();
  }, [searchQuery]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:8081/urunler');
      const data = await response.json();

      const validatedData = data.map(product => ({
        ...product,
        price: typeof product.price === 'number'
          ? product.price
          : parseFloat(product.price.replace(/[^\d.-]/g, '')),
      }));

      setProducts(validatedData);
      setFilteredProducts(validatedData);
    } catch (error) {
      console.error('Ürünleri alırken bir hata oluştu: ', error);
    }
  };

  const checkLoginStatus = () => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
  };

  const sortProducts = (order) => {
    const sortedProducts = [...filteredProducts].sort((a, b) => 
      order === 'asc' ? a.price - b.price : b.price - a.price
    );
    setFilteredProducts(sortedProducts);
  };

  const addToCart = (productId) => {
    const selectedProduct = filteredProducts.find(product => product.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity++;
      setCart([...cart]);
    } else if (selectedProduct) {
      setCart([...cart, { ...selectedProduct, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    const existingItemIndex = cart.findIndex(item => item.id === productId);
    if (existingItemIndex !== -1) {
      cart[existingItemIndex].quantity--;

      if (cart[existingItemIndex].quantity === 0) {
        const confirmation = window.confirm(`"${cart[existingItemIndex].name}" ürününü sepetten çıkarmak istediğinize emin misiniz?`);
        if (confirmation) {
          setCart(cart.filter(item => item.id !== productId));
        } else {
          cart[existingItemIndex].quantity++;
        }
      } else {
        setCart([...cart]);
      }
    }
  };

  const searchProducts = () => {
    const query = searchQuery.toLowerCase();
    const filtered = products.filter(product => 
      product.name.toLowerCase().includes(query) || 
      product.tag.toLowerCase().includes(query)
    );
    setFilteredProducts(filtered);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const clearCart = () => {
    const confirmation = window.confirm("Sepetinizi temizlemek istediğinize emin misiniz?");
    if (confirmation) {
      setCart([]);
    }
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('http://localhost:8081/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: loginData.email, password: loginData.password }),
      });
      const data = await response.json();

      if (data.success) {
        alert('Giriş başarılı');
        setIsLoggedIn(true);
        localStorage.setItem('token', data.token); // Token kaydedilirse
        setIsLoginModalOpen(false); // Modalı kapat
      } else {
        alert('Giriş başarısız: ' + data.message);
      }
    } catch (error) {
      console.error('Giriş yaparken bir hata oluştu:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData({ ...registerData, [name]: value });
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('http://localhost:8081/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerData),
      });
      const data = await response.json();

      if (data.success) {
        alert('Kayıt başarılı');
        setIsRegisterModalOpen(false); // Modalı kapat
      } else {
        alert('Kayıt başarısız: ' + data.message);
      }
    } catch (error) {
      console.error('Kayıt olurken bir hata oluştu:', error);
    }
  };

  return (
    <div>
      <header>
        <a href="#">Ürün Mağazası</a>
      </header>

      <div className="auth-container">
        {isLoggedIn ? (
          <div>
            <h3>Hoş geldin!</h3>
            <button onClick={handleLogout}>Çıkış Yap</button>
          </div>
        ) : (
          <div>
            <button onClick={() => setIsLoginModalOpen(true)}>Giriş Yap</button>
            <button onClick={() => setIsRegisterModalOpen(true)}>Kayıt Ol</button>

            {/* Giriş Modalı */}
            <Modal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)}>
              <h3>Giriş Yap</h3>
              <input
                type="email"
                name="email"
                placeholder="E-posta"
                value={loginData.email}
                onChange={handleLoginChange}
              />
              <input
                type="password"
                name="password"
                placeholder="Şifre"
                value={loginData.password}
                onChange={handleLoginChange}
              />
              <button onClick={handleLogin}>Giriş Yap</button>
            </Modal>

            {/* Kayıt Modalı */}
            <Modal isOpen={isRegisterModalOpen} onClose={() => setIsRegisterModalOpen(false)}>
            <h3>Kayıt Ol</h3>
          <input
            type="text"
            name="name"
            placeholder="İsim"
            value={registerData.name}
            onChange={handleRegisterChange}
          />
          <input
            type="email"
            name="email"
            placeholder="E-posta"
            value={registerData.email}
            onChange={handleRegisterChange}
          />
          <input
            type="password"
            name="password"
            placeholder="Şifre"
            value={registerData.password}
            onChange={handleRegisterChange}
          />
          <button onClick={handleRegister}>Kayıt Ol</button>
        </Modal>
          </div>
        )}
      </div>

      <div className="sort-buttons">
        <button onClick={() => sortProducts('asc')}>Fiyata Göre Artan</button>
        <button onClick={() => sortProducts('desc')}>Fiyata Göre Azalan</button>
      </div>

      <div className="search-container">
        <input
          type="text"
          id="search-bar"
          placeholder="Ürün ara..."
          value={searchQuery}
          onChange={handleSearchChange}
        />
      </div>

      <main>
        {filteredProducts.map(product => (
          <div key={product.id} className="product-card">
            <img src={product.image} alt={product.name} />
            <h2>{product.name}</h2>
            <h3>{product.tag}</h3>
            <p>Fiyat: ${typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(product.price).toFixed(2)}</p>
            <button onClick={() => addToCart(product.id)}>Sepete Ekle</button>
          </div>
        ))}
      </main>

      <div className='cart-container'>
        <span><h2>Sepet</h2></span>
        <div className="cart-container-content">
          <ul id="cart-items">
            {cart.map(item => (
              <li key={item.id}>
                <img src={item.image} alt={item.name} className="mini-photo" />
                <span>{item.name} - ${typeof item.price === 'number' ? item.price.toFixed(2) : parseFloat(item.price).toFixed(2)} x {item.quantity}</span>
                <button onClick={() => removeFromCart(item.id)}>-</button>
              </li>
            ))}
          </ul>
          <button onClick={clearCart}>Sepeti Temizle</button>
        </div>
      </div>
    </div>
  );
};

export default App;
