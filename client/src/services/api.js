import axios from "axios";

export const SESSION_TOKEN_KEY = "geoassist.token";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 5000
});

api.interceptors.request.use((config) => {
    const isApiRoute = config.url?.startsWith("/") && !config.url.startsWith("//");
    if (!isApiRoute || config.baseURL !== api.defaults.baseURL || config.url === "/auth/login") {
        return config;
    }

    const token = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
    }
    return config;
});

export const registerSessionExpiry = (onSessionExpired) => {
    const interceptor = api.interceptors.response.use(undefined, (error) => {
        const token = sessionStorage.getItem(SESSION_TOKEN_KEY);
        const sentAuthorization = error.config?.headers?.get("Authorization");
        const message = error.response?.data?.message;
        const isAuthRejection = error.config?.url === "/auth/me" ||
            ["Invalid or expired token", "Authentication required", "User not found"].includes(message);

        if (error.response?.status === 401 && error.config?.url !== "/auth/login" &&
            isAuthRejection && token && sentAuthorization === `Bearer ${token}`) {
            onSessionExpired();
        }

        return Promise.reject(error);
    });

    return () => api.interceptors.response.eject(interceptor);
};

export default api;
