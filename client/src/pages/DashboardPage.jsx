import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage({ title }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <main className="mx-auto max-w-xl space-y-4 p-8">
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p>Signed in as {user.name}.</p>
            {user.role === "client" && <Link to="/client/sites" className="mr-3 underline">My Sites</Link>}
            <Button onClick={handleLogout}>Logout</Button>
        </main>
    );
}
