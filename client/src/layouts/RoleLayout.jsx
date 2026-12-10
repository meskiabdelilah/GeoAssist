import { Suspense } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Building2, ClipboardList, Compass, History, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const clientLinks = [
    { path: "/client/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/client/sites", label: "My Sites", icon: Building2 },
    { path: "/client/interventions", label: "Interventions", icon: ClipboardList },
    { path: "/client/statistics", label: "Statistics", icon: Activity },
];

const technicianLinks = [
    { path: "/technician/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/technician/nearby", label: "Nearby Interventions", icon: Compass },
    { path: "/technician/mission", label: "My Mission", icon: ClipboardList },
    { path: "/technician/history", label: "History", icon: History },
];

export default function RoleLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const links = user.role === "client" ? clientLinks : technicianLinks;

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="dark min-h-svh bg-[#032426] text-zinc-100 lg:grid lg:grid-cols-[15rem_1fr]">
            <aside className="border-b border-white/10 bg-[#0B3436] p-4 lg:min-h-svh lg:border-r lg:border-b-0 lg:p-5">
                <div className="mb-4 flex items-center gap-2">
                    <img src="/images/geoassist-logo.png" alt="" className="h-9 w-12 object-contain"
                        onError={(event) => { event.currentTarget.hidden = true; }} />
                    <span className="text-lg font-semibold">GeoAssist</span>
                </div>
                <nav aria-label="Workspace" className="flex flex-wrap items-center gap-1 lg:flex-col lg:items-stretch">
                    {links.map(({ path, label, icon: Icon }) => (
                        <NavLink key={path} to={path} className={({ isActive }) =>
                            `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-teal-300 ${isActive ? "bg-[#032426] text-[#18D1C5]" : "text-zinc-100 hover:bg-[#032426]"}`}>
                            <Icon size={17} aria-hidden="true" />
                            {label}
                        </NavLink>
                    ))}
                    <Button variant="ghost" className="justify-start px-3" onClick={handleLogout}>
                        <LogOut aria-hidden="true" /> Logout
                    </Button>
                </nav>
            </aside>
            <main className="mx-auto w-full max-w-6xl p-5 sm:p-8" id="workspace">
                <Suspense fallback={<p role="status">Loading page…</p>}>
                    <Outlet />
                </Suspense>
            </main>
        </div>
    );
}
