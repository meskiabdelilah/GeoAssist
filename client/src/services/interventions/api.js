import api from "../api";

export async function fetchInterventions(filters, signal) {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    const { data } = await api.get("/interventions", { params, signal });
    return data.interventions;
}

export async function fetchIntervention(id, signal) {
    const { data } = await api.get(`/interventions/${id}`, { signal });
    return data.intervention;
}

export async function reportIntervention(values) {
    const { data } = await api.post("/interventions", values);
    return data.intervention;
}
