import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Home from "./eShop/Home.jsx";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <header className="topbar">
        <Link to="/" className="brand">MDS Shop</Link>
        <nav className="main-nav">
          <Link to="/">Accueil</Link>
        </nav>
      </header>
      <main className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;