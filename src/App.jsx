import { useMemo, useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Home from "./eShop/Home.jsx";
import Products from "./eShop/Products.jsx";
import ProductDetail from "./ProductDetail.jsx";
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import "./App.css";

function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const [cartItems, setCartItems] = useState([]);

  function addToCart(product) {
    setCartItems((prev) => {
      const existingItem = prev.find((item) => item.id === product.id);
      if (existingItem) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity: 1,
        },
      ];
    });
  }

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  return (
    <BrowserRouter>
      <header className="topbar">
        <Link to="/" className="brand">MDS Shop</Link>
        <nav className="main-nav">
          <Link to="/">Accueil</Link>
          <Link to="/products">Produits</Link>
          <span>Panier ({cartCount})</span>
          {isAuthenticated ? (
            <>
              <span className="user-badge">Bonjour {user?.username}</span>
              <button type="button" onClick={logout}>DÃ©connexion</button>
            </>
          ) : (
            <>
              <Link to="/login">Connexion</Link>
              <Link to="/register">CrÃ©er un compte</Link>
            </>
          )}
        </nav>
      </header>
      <main className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/products"
            element={<Products addToCart={addToCart} cartItems={cartItems} />}
          />
          <Route
            path="/products/:id"
            element={<ProductDetail addToCart={addToCart} />}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;