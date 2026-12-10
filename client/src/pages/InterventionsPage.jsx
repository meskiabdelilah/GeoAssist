import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchSites } from "@/services/sites/api";
import { fetchIntervention, fetchInterventions, reportIntervention } from "@/services/interventions/api";
import { interventionSchema } from "@/services/interventions/schemata";

const statusLabels = {
    pending: "Awaiting assignment",
    assigned: "Assigned",
    in_progress: "In progress",
    completed: "Completed",
};

const selectClass = "w-full rounded-md border border-white/20 bg-[#032426] p-2";
const panelClass = "rounded-xl border border-white/15 bg-[#0B3436] p-5";
const actionLink = "inline-flex rounded-lg bg-[#18D1C5] px-3 py-2 font-semibold text-[#032426]";

function StatusBadge({ status }) {
    const colors = status === "pending" ? "bg-amber-950 text-amber-200" : "bg-teal-950 text-teal-200";
    return <span className={`inline-block rounded-full px-3 py-1 text-sm ${colors}`}>{statusLabels[status]}</span>;
}

function ErrorMessage({ error, fallback }) {
    return <p role="alert" className="text-red-300">{error.response?.data?.message ?? fallback}</p>;
}

export function InterventionList() {
    const [filters, setFilters] = useState({ status: "", site: "", sector: "" });
    const sites = useQuery({ queryKey: ["sites"], queryFn: ({ signal }) => fetchSites(signal) });
    const interventions = useQuery({
        queryKey: ["interventions", filters],
        queryFn: ({ signal }) => fetchInterventions(filters, signal),
    });
    const sectors = [...new Map((sites.data ?? []).filter((site) => site.sector).map((site) => [
        site.sector._id, { value: site.sector._id, label: site.sector.label },
    ])).values()];

    const filterOptions = {
        status: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
        site: (sites.data ?? []).map((site) => ({ value: site._id, label: site.name })),
        sector: sectors,
    };

    return (
        <section className="space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold">Interventions</h1>
                <Link to="/client/interventions/new" className={actionLink}>Report an issue</Link>
            </header>
            <div className="grid gap-3 sm:grid-cols-3">
                {[["status", "Status"], ["site", "Site"], ["sector", "Sector"]].map(([key, label]) => (
                    <div key={key} className="space-y-2">
                        <Label htmlFor={`filter-${key}`}>{label}</Label>
                        <select id={`filter-${key}`} className={selectClass} value={filters[key]}
                            onChange={(event) => setFilters({ ...filters, [key]: event.target.value })}>
                            <option value="">All</option>
                            {filterOptions[key].map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </div>
                ))}
            </div>
            {sites.isError && <ErrorMessage error={sites.error} fallback="Could not load site and sector options." />}
            {interventions.isPending && <p role="status">Loading interventions…</p>}
            {interventions.isError && <ErrorMessage error={interventions.error} fallback="Could not load interventions." />}
            {interventions.data?.length === 0 && <p>No interventions match these filters.</p>}
            <ul className="grid gap-3">
                {interventions.data?.map((item) => (
                    <li key={item._id} className={panelClass}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                                <Link to={`/client/interventions/${item._id}`} className="font-semibold text-[#18D1C5] hover:underline">{item.title}</Link>
                                <p className="text-sm text-zinc-300">{item.site?.name ?? "Site unavailable"} · {item.sector?.label ?? "Sector unavailable"}</p>
                                <time dateTime={item.createdAt} className="text-sm text-zinc-300">{new Date(item.createdAt).toLocaleDateString()}</time>
                            </div>
                            <StatusBadge status={item.status} />
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function InterventionForm() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [fields, setFields] = useState({ title: "", description: "", site: "" });
    const [errors, setErrors] = useState({});
    const sites = useQuery({ queryKey: ["sites"], queryFn: ({ signal }) => fetchSites(signal) });
    const activeSites = sites.data?.filter((site) => site.sector?.isActive) ?? [];
    const mutation = useMutation({
        mutationFn: reportIntervention,
        onSuccess: async (result) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["interventions"] }),
                queryClient.invalidateQueries({ queryKey: ["sites"] }),
            ]);
            navigate(`/client/interventions/${result._id}`);
        },
        onError: () => queryClient.invalidateQueries({ queryKey: ["sites"] }),
    });

    function handleChange(event) {
        setFields({ ...fields, [event.target.name]: event.target.value });
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (mutation.isPending) return;
        const result = interventionSchema.safeParse(fields);
        if (!result.success) {
            setErrors(Object.fromEntries(result.error.issues.map(({ path, message }) => [path[0], message])));
            return;
        }
        setErrors({});
        mutation.mutate(result.data);
    }

    return (
        <section className="max-w-2xl space-y-5">
            <Link to="/client/interventions" className="text-sm text-[#18D1C5] hover:underline">Back to interventions</Link>
            <h1 className="text-2xl font-semibold">Report an issue</h1>
            {sites.isPending && <p role="status">Loading sites…</p>}
            {sites.isError && <ErrorMessage error={sites.error} fallback="Could not load eligible sites." />}
            {sites.data && !activeSites.length && <p>Add a site in an active sector before reporting an issue. <Link to="/client/sites" className="underline">My Sites</Link></p>}
            {activeSites.length > 0 && (
                <form onSubmit={handleSubmit} noValidate className={`space-y-4 ${panelClass}`}>
                    <fieldset disabled={mutation.isPending} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" name="title" value={fields.title} onChange={handleChange} />
                            {errors.title && <p role="alert" className="text-red-300">{errors.title}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <textarea id="description" name="description" rows={4} value={fields.description} onChange={handleChange} className={selectClass} />
                            {errors.description && <p role="alert" className="text-red-300">{errors.description}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="site">Site</Label>
                            <select id="site" name="site" className={selectClass} value={fields.site} onChange={handleChange}>
                                <option value="">Select a site</option>
                                {activeSites.map((site) => <option key={site._id} value={site._id}>{site.name}</option>)}
                            </select>
                            {errors.site && <p role="alert" className="text-red-300">{errors.site}</p>}
                        </div>
                    </fieldset>
                    {mutation.isError && <ErrorMessage error={mutation.error} fallback="Could not submit your report." />}
                    <Button type="submit" disabled={mutation.isPending} className="bg-[#18D1C5] text-[#032426]">{mutation.isPending ? "Submitting…" : "Submit report"}</Button>
                </form>
            )}
        </section>
    );
}

export function InterventionDetails() {
    const { id } = useParams();
    const query = useQuery({
        queryKey: ["interventions", id],
        queryFn: ({ signal }) => fetchIntervention(id, signal),
    });
    const item = query.data;

    return (
        <section className="space-y-5">
            <Link to="/client/interventions" className="text-sm text-[#18D1C5] hover:underline">Back to interventions</Link>
            {query.isPending && <p role="status">Loading intervention…</p>}
            {query.isError && <ErrorMessage error={query.error} fallback="Could not load this intervention." />}
            {item && <>
                <div className={`space-y-3 ${panelClass}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <h1 className="text-2xl font-semibold">{item.title}</h1>
                        <StatusBadge status={item.status} />
                    </div>
                    <p className="whitespace-pre-wrap">{item.description}</p>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
                        <dt className="text-zinc-300">Site</dt><dd>{item.site?.name ?? "Site unavailable"}</dd>
                        <dt className="text-zinc-300">Sector</dt><dd>{item.sector?.label ?? "Sector unavailable"}{item.sector?.isActive === false && " (inactive)"}</dd>
                        <dt className="text-zinc-300">Longitude / Latitude</dt><dd>{item.location.coordinates.join(", ")}</dd>
                        <dt className="text-zinc-300">Reported</dt><dd>{new Date(item.createdAt).toLocaleString()}</dd>
                        {item.closedAt && <><dt className="text-zinc-300">Closed</dt><dd>{new Date(item.closedAt).toLocaleString()}</dd></>}
                    </dl>
                </div>
                <div className={`space-y-3 ${panelClass}`}>
                    <h2 className="text-lg font-semibold">Status history</h2>
                    <ol className="space-y-2">
                        {item.history.map((event) => <li key={event._id} className="flex flex-wrap items-center gap-3">
                            <StatusBadge status={event.status} />
                            <time dateTime={event.createdAt} className="text-sm text-zinc-300">{new Date(event.createdAt).toLocaleString()}</time>
                        </li>)}
                    </ol>
                </div>
            </>}
        </section>
    );
}
