import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

// Only lets the right kind of user open a page.
// role = "buyer" | "seller" | "admin"
function ProtectedRoute({ role, children }) {
    const auth = useAuth();
    const location = useLocation();

    if (!auth[role]) {
        // remember where the user wanted to go, so login can send them back
        return <Navigate to={`/${role}-login`} replace state={{ from: location.pathname + location.search }} />;
    }

    return children;
}

export default ProtectedRoute;
