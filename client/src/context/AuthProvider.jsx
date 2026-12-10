import { AuthContext } from "./AuthContext";
import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { registerSessionExpiry, SESSION_TOKEN_KEY } from "@/services/api";
import { meApi } from "@/services/auth/api";

export const AuthProvider = ({children}) => {
    const queryClient = useQueryClient();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isInitializing, setIsInitializing] = useState(
        () => Boolean(sessionStorage.getItem(SESSION_TOKEN_KEY))
    );
    const [sessionError, setSessionError] = useState("");
    const [restoreAttempt, setRestoreAttempt] = useState(0);

    const login = (user, token) => {
        sessionStorage.setItem(SESSION_TOKEN_KEY, token);
        setUser(user);
        setToken(token);
    }

    const logout = useCallback(() => {
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
        setUser(null);
        setToken(null);
        setIsInitializing(false);
        setSessionError("");
        void queryClient.cancelQueries();
        queryClient.clear();
    }, [queryClient]);

    useEffect(() => registerSessionExpiry(logout), [logout]);

    useEffect(() => {
        const storedToken = sessionStorage.getItem(SESSION_TOKEN_KEY);
        if (!storedToken) return;

        const controller = new AbortController();
        const isCurrentSession = () => !controller.signal.aborted &&
            sessionStorage.getItem(SESSION_TOKEN_KEY) === storedToken;

        async function restoreSession() {
            try {
                const data = await meApi(controller.signal);
                if (!isCurrentSession()) return;
                setUser(data.user);
                setToken(storedToken);
            } catch {
                // A rejected token is cleared by the interceptor. Other failures can be retried.
                if (!isCurrentSession()) return;
                setSessionError("Unable to verify your session. Try again.");
            } finally {
                if (isCurrentSession()) setIsInitializing(false);
            }
        }

        void restoreSession();
        return () => controller.abort();
    }, [restoreAttempt]);

    const updateUser = (profile, sessionToken) => {
        if (sessionStorage.getItem(SESSION_TOKEN_KEY) !== sessionToken) return;
        setUser((currentUser) => currentUser?.id === profile.id ? profile : currentUser);
    };

    const retrySession = () => {
        setSessionError("");
        setIsInitializing(true);
        setRestoreAttempt((attempt) => attempt + 1);
    };

    return (
        <AuthContext value={{user, token, login, logout, updateUser, isInitializing, sessionError, retrySession}}>
            {children}
        </AuthContext>
    );
};
