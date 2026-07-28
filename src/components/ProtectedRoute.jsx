import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function ProtectedRoute({ allowedRoles = [], children }) {
  const { currentUser, loading, role, status } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack px-4 py-10 text-softWhite">
        <div className="mx-auto max-w-3xl rounded-lg border border-gold/20 bg-panelBlack p-6">
          載入中...
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (status === "disabled") {
    return <Navigate replace to="/login" />;
  }

  if (allowedRoles.length > 0 && (!role || !allowedRoles.includes(role))) {
    return <Navigate replace to="/" />;
  }

  return children;
}

export default ProtectedRoute;
