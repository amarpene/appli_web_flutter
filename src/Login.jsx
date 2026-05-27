import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

function Login() {
  const { loginWithCredentials } = useAuth();
  const navigate = useNavigate();

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess("");

    setIsSubmitting(true);

    try {
      await loginWithCredentials(credentials);
      setSuccess("Connexion réussie. Redirection...");
      navigate("/");
    } catch (err) {
      setError(err.message || "Impossible de se connecter.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-container">
      <h2>Connexion</h2>
      <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username">
              Nom d&apos;utilisateur
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={credentials.username}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="password">
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={credentials.password}
              onChange={handleChange}
            />
          </div>

          {error && <p className="text-error">{error}</p>}
          {success && <p className="text-success">{success}</p>}

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Connexion en cours..." : "Se connecter"}
            </button>
          </div>
        </form>
    </div>
  );
}

export default Login;
