import api from "../api";

export async function saveAvailability(isAvailable) {
    const { data } = await api.patch("/technicians/me/availability", { isAvailable });
    return data.user;
}
