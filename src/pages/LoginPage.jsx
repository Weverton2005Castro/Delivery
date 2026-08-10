import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginAdmin, setAsAdmin } from "../firebase";
import "./login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await loginAdmin(email, password);

      // Configurar usuário como admin automaticamente
      await setAsAdmin(user);

      navigate("/pedidos");
    } catch (error) {
      console.error("Erro no login:", error);
      if (error.code === "auth/invalid-credential") {
        setError("Email ou senha incorretos.");
      } else if (error.code === "auth/user-not-found") {
        setError("Usuário não encontrado.");
      } else if (error.code === "auth/wrong-password") {
        setError("Senha incorreta.");
      } else {
        setError("Erro ao fazer login. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-container">
        <h1>Login Administrativo</h1>
        <p>Acesse o painel de administração</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@exemplo.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading} className="login-button">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="login-links">
          <Link to="/">Voltar ao catálogo</Link>
        </div>
      </div>
    </main>
  );
}
