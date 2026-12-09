import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function SessionStatus() {
    const { isInitializing, sessionError, retrySession, logout } = useAuth();

    if (isInitializing) {
        return <main className="p-8" role="status">Checking your session…</main>;
    }

    return (
        <main className="space-y-4 p-8">
            <p role="alert">{sessionError}</p>
            <div className="flex flex-wrap gap-3">
                <Button onClick={retrySession}>Try again</Button>
                <Button variant="outline" onClick={logout}>Sign in again</Button>
            </div>
        </main>
    );
}
