import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { checkIsAdmin, onAuthStateChange } from "../firebase";
import "./protectedRoute.css";

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      if (!user) {
        setIsAuthorized(false);
        setLoading(false);
        return;
      }

      try {
        const isAdmin = await checkIsAdmin(user);
        setIsAuthorized(isAdmin);
      } catch (error) {
        console.error("Erro ao verificar permissões:", error);
        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="protected-route-loading">Carregando...</div>;
  }

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
