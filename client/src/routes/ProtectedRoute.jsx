import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import SessionStatus from "./SessionStatus";

export default function ProtectedRoute() {
    const { user, isInitializing, sessionError } = useAuth();

    if (isInitializing || sessionError) return <SessionStatus />;
    if (!user) return <Navigate to="/login" replace />;
    return <Outlet />;
}
