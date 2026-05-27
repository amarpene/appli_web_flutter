import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Home from "./eShop/Home.jsx";
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import "./App.css";

function App() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <BrowserRouter>
      <header className="topbar">
        <Link to="/" className="brand">MDS Shop</Link>
        <nav className="main-nav">
          <Link to="/">Accueil</Link>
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
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;