import api from "../api";

export async function fetchSites(signal) {
    const { data } = await api.get("/sites", { signal });
    return data.sites;
}

export async function fetchSectors(signal) {
    const { data } = await api.get("/sectors", { signal });
    return data.sectors;
}

export async function saveSite({ id, values }) {
    const response = id ? await api.patch(`/sites/${id}`, values) : await api.post("/sites", values);
    return response.data.site;
}
