import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function ProductDetail({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`https://fakestoreapi.com/products/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Impossible de récupérer le produit.");
        }
        return res.json();
      })
      .then((data) => {
        setProduct(data);
      })
      .catch((err) => {
        console.error(err);
        setError("Une erreur est survenue lors du chargement du produit.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <p>Chargement du produit...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!product) {
    return <p>Produit introuvable.</p>;
  }

  return (
    <section className="detail-card">
      <h1>{product.title}</h1>
      <img src={product.image} alt={product.title} className="detail-image" />
      <p>{product.description}</p>
      <p>Catégorie : {product.category}</p>
      <p>Prix : {product.price} €</p>

      <div className="detail-actions">
        <button type="button" onClick={() => addToCart(product)}>
          Ajouter au panier
        </button>
        <Link to="/products">Retour aux produits</Link>
      </div>
    </section>
  );
}

export default ProductDetail;

