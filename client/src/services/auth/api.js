import api from "../api"

export const loginApi=async(payload)=>{
    const res = await api.post("/auth/login",payload)
    return res.data
}

export const meApi = async (signal) => {
    const res = await api.get("/auth/me", { signal });
    return res.data;
}
