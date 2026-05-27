import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

function Products({ addToCart, cartItems }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");

    useEffect(() => {
        setLoading(true);
        setError("");

        fetch("https://fakestoreapi.com/products")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Erreur lors du chargement des produits.");
                }

                return response.json();
            })
            .then((data) => {
                setProducts(data);
            })
            .catch((err) => {
                setError(err.message || "Impossible de récupérer les produits.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const categories = useMemo(
        () => Array.from(new Set(products.map((product) => product.category))),
        [products]
    );

    const filteredProducts = useMemo(
        () =>
            products.filter((product) => {
                const matchesSearch = product.title
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());
                const matchesCategory =
                    categoryFilter === "all" || product.category === categoryFilter;

                return matchesSearch && matchesCategory;
            }),
        [products, searchTerm, categoryFilter]
    );

    function getQuantityInCart(productId) {
        return cartItems.find((item) => item.id === productId)?.quantity ?? 0;
    }

    return (
        <section>
            <h1 className="page-title">Produits</h1>

            <div className="filters-row">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Rechercher un produit..."
                />

                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="all">Toutes les catégories</option>
                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </select>
            </div>

            {loading && <p>Chargement des produits...</p>}
            {error && <p className="text-error">{error}</p>}

            {!loading && !error && (
                <div className="products-grid">
                    {filteredProducts.map((product) => (
                        <article className="product-card" key={product.id}>
                            <Link to={`/products/${product.id}`}>
                                <img src={product.image} alt={product.title} className="product-image" />
                                <h3>{product.title}</h3>
                            </Link>

                            <p className="product-category">{product.category}</p>
                            <p className="product-price">{product.price.toFixed(2)} EUR</p>

                            <div className="product-actions">
                                <button type="button" onClick={() => addToCart(product)}>
                                    Ajouter au panier
                                </button>
                                <span>Dans le panier: {getQuantityInCart(product.id)}</span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Products;