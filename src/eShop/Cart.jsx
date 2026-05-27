function Cart({ cartItems, updateQuantity }) {
    const total = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    if (cartItems.length === 0) {
        return (
            <section>
                <h1 className="page-title">Panier</h1>
                <p>Votre panier est vide.</p>
            </section>
        );
    }

    return (
        <section>
            <h1 className="page-title">Panier</h1>
            <div className="cart-list">
                {cartItems.map((item) => (
                    <article className="cart-item" key={item.id}>
                        <img src={item.image} alt={item.title} className="cart-item-image" />

                        <div className="cart-item-content">
                            <h3>{item.title}</h3>
                            <p>{item.price.toFixed(2)} EUR</p>
                        </div>

                        <div className="cart-item-actions">
                            <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                                -
                            </button>
                            <span>{item.quantity}</span>
                            <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                                +
                            </button>
                        </div>
                    </article>
                ))}
            </div>

            <p className="cart-total">Total: {total.toFixed(2)} EUR</p>
        </section>
    );
}

export default Cart;