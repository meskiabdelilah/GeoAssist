import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchSectors, fetchSites, saveSite } from "@/services/sites/api";
import { siteSchema } from "@/services/sites/schemata";

function SiteForm({ site, sectors, onClose }) {
    const queryClient = useQueryClient();
    const [fields, setFields] = useState({
        name: site?.name ?? "",
        address: site?.address ?? "",
        sector: site?.sector?._id ?? "",
        longitude: String(site?.location.coordinates[0] ?? ""),
        latitude: String(site?.location.coordinates[1] ?? ""),
    });
    const [errors, setErrors] = useState({});
    const locked = site?.hasReports;

    const mutation = useMutation({
        mutationFn: saveSite,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["sites"] });
            onClose();
        },
        onError: (error) => {
            if (error.response?.status === 409) {
                void queryClient.invalidateQueries({ queryKey: ["sites"] });
            }
        },
    });

    function handleChange(event) {
        setFields({ ...fields, [event.target.name]: event.target.value });
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (mutation.isPending) return;
        const result = (locked ? siteSchema.pick({ name: true, address: true }) : siteSchema).safeParse(fields);
        if (!result.success) {
            setErrors(Object.fromEntries(result.error.issues.map(({ path, message }) => [path[0], message])));
            return;
        }

        const { name, address, sector, longitude, latitude } = result.data;
        const values = { name, address };
        if (!locked) {
            if (sector !== site?.sector?._id) values.sector = sector;
            if (longitude !== site?.location.coordinates[0] || latitude !== site?.location.coordinates[1]) {
                values.location = { type: "Point", coordinates: [longitude, latitude] };
            }
        }
        setErrors({});
        mutation.mutate({ id: site?._id, values });
    }

    const currentSectorMissing = site?.sector && !sectors.some(({ id }) => id === site.sector._id);

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-white/15 bg-[#0B3436] p-5">
            <h2 className="text-lg font-semibold">{site ? "Edit site" : "New site"}</h2>
            <fieldset disabled={mutation.isPending} className="grid gap-4 sm:grid-cols-2">
                {[["name", "Site name"], ["address", "Address"]].map(([name, label]) => (
                    <div className="space-y-2" key={name}>
                        <Label htmlFor={name}>{label}</Label>
                        <Input id={name} name={name} value={fields[name]} onChange={handleChange} />
                        {errors[name] && <p role="alert" className="text-sm text-red-300">{errors[name]}</p>}
                    </div>
                ))}
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="sector">Sector</Label>
                    <select id="sector" name="sector" value={fields.sector} disabled={locked} onChange={handleChange} className="w-full rounded-md border border-white/20 bg-[#032426] p-2">
                        <option value="">Select a sector</option>
                        {currentSectorMissing && <option value={site.sector._id}>{site.sector.label} (inactive)</option>}
                        {sectors.map((sector) => <option key={sector.id} value={sector.id}>{sector.label}</option>)}
                    </select>
                    {errors.sector && <p role="alert" className="text-sm text-red-300">{errors.sector}</p>}
                </div>
                {/* A future map picker can set these same longitude and latitude fields. */}
                {[["longitude", "Longitude"], ["latitude", "Latitude"]].map(([name, label]) => (
                    <div className="space-y-2" key={name}>
                        <Label htmlFor={name}>{label}</Label>
                        <Input id={name} name={name} inputMode="decimal" disabled={locked} value={fields[name]} onChange={handleChange} />
                        {errors[name] && <p role="alert" className="text-sm text-red-300">{errors[name]}</p>}
                    </div>
                ))}
            </fieldset>
            {locked && <p className="text-sm text-amber-200">The sector and coordinates are locked after the first intervention.</p>}
            {mutation.isError && <p role="alert" className="text-sm text-red-300">{mutation.error.response?.data?.message ?? "Could not save the site."}</p>}
            <div className="flex gap-3">
                <Button type="submit" disabled={mutation.isPending} className="bg-[#18D1C5] text-[#032426]">{mutation.isPending ? "Saving…" : "Save site"}</Button>
                <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onClose}>Cancel</Button>
            </div>
        </form>
    );
}

export default function SitesPage() {
    const [form, setForm] = useState(null);
    const sites = useQuery({ queryKey: ["sites"], queryFn: ({ signal }) => fetchSites(signal) });
    const sectors = useQuery({ queryKey: ["sectors"], queryFn: ({ signal }) => fetchSectors(signal) });
    const selectedSite = sites.data?.find((site) => site._id === form);

    return (
        <section className="dark mx-auto max-w-5xl space-y-5 p-5 text-zinc-100 sm:p-8">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold">My Sites</h1>
                <Button onClick={() => setForm("new")} className="bg-[#18D1C5] text-[#032426]">New site</Button>
            </header>
            {sites.isPending && <p role="status">Loading sites…</p>}
            {sites.isError && <p role="alert">{sites.error.response?.data?.message ?? "Could not load your sites."}</p>}
            {form && sectors.isPending && <p role="status">Loading sectors…</p>}
            {form && sectors.isError && <p role="alert">{sectors.error.response?.data?.message ?? "Could not load active sectors."}</p>}
            {form && sectors.data && (form === "new" || selectedSite) &&
                <SiteForm key={form} site={selectedSite} sectors={sectors.data} onClose={() => setForm(null)} />}
            {sites.data?.length === 0 && <p>You have no sites yet.</p>}
            <ul className="grid gap-3">
                {sites.data?.map((site) => (
                    <li key={site._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0B3436] p-4">
                        <div>
                            <h2 className="font-semibold">{site.name}</h2>
                            <p className="text-sm text-zinc-300">{site.address}</p>
                            <p className="text-sm text-zinc-300">{site.sector?.label ?? "Sector unavailable"}{site.sector?.isActive === false && " (inactive)"}</p>
                        </div>
                        <Button variant="outline" onClick={() => setForm(site._id)} aria-label={`Edit ${site.name}`}>Edit</Button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
