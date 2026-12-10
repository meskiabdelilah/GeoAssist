import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { saveAvailability } from "@/services/technicians/api";

function AvailabilityPanel() {
    const { user, token, updateUser } = useAuth();
    const mutation = useMutation({
        mutationFn: saveAvailability,
        onSuccess: (profile) => updateUser(profile, token),
    });

    return (
        <section className="max-w-lg space-y-4 rounded-xl border border-white/15 bg-[#0B3436] p-5">
            <h2 className="text-lg font-semibold">Availability</h2>
            <p role="status">{user.isAvailable ? "Available" : "Unavailable"}</p>
            <Button role="switch" aria-label="Available for interventions" aria-checked={Boolean(user.isAvailable)}
                disabled={mutation.isPending} onClick={() => mutation.mutate(!user.isAvailable)} className="bg-[#18D1C5] text-[#032426]">
                {mutation.isPending ? "Saving…" : user.isAvailable ? "Set unavailable" : "Set available"}
            </Button>
            {mutation.isError && <p role="alert" className="text-red-300">{mutation.error.response?.data?.message ?? "Could not update your availability."}</p>}
        </section>
    );
}

export default function DashboardPage({ title }) {
    const { user } = useAuth();

    return (
        <section className="space-y-5">
            <header className="space-y-1">
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="text-zinc-300">Signed in as {user.name}.</p>
            </header>
            {user.role === "technician" ? <AvailabilityPanel /> : (
                <div className="grid gap-3 sm:grid-cols-2">
                    <Link to="/client/sites" className="rounded-xl border border-white/15 bg-[#0B3436] p-4 font-semibold text-[#18D1C5] hover:underline">Manage sites</Link>
                    <Link to="/client/interventions/new" className="rounded-xl border border-white/15 bg-[#0B3436] p-4 font-semibold text-[#18D1C5] hover:underline">Report an issue</Link>
                </div>
            )}
        </section>
    );
}
