import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function RoleGuard({ role }) {
    const { user } = useAuth();

    if (user?.role !== role) return <Navigate to="/403" replace />;
    return <Outlet />;
}
