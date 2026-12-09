import { useRef, useState } from "react";
import {
    MapPin,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    Mountain,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, useLoginMutation } from "@/services/auth";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const submitting = useRef(false);

    const { mutate, reset, isError, error, isPending } = useLoginMutation();
    const handleSubmit = (e) => {
        e.preventDefault();
        if (submitting.current || isPending) return;
        reset();

        const result = loginSchema.safeParse({ email, password });

        if (!result.success) {
            const errors = {}

            result.error.issues.forEach((issue) => {
                errors[issue.path[0]] = issue.message;
            });

            setValidationErrors(errors);
            return;
        }

        setValidationErrors({});
        submitting.current = true;
        mutate(result.data, {
            onSettled: () => {
                submitting.current = false;
            },
        });
    }

    return (
        <main className="dark relative min-h-svh overflow-hidden bg-[#062324] text-zinc-100">

            {/* Background map */}
            <div
                className="absolute inset-y-0 right-0 hidden w-[62%] bg-cover bg-center lg:block"
                style={{
                    backgroundImage:
                        "url('/images/geoassist-terrain.webp')",
                }}
                aria-hidden="true"
            />

            {/* Dark diagonal panel */}
            <div
                className="absolute inset-0 bg-[#062324] lg:w-[48%]"
                style={{
                    clipPath: "polygon(0 0, 100% 0, 82% 100%, 0 100%)",
                }}
                aria-hidden="true"
            />

            {/* Noise texture */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.035]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.95' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
                }}
                aria-hidden="true"
            />

            {/* Left section */}
            <section className="relative z-10 flex min-h-svh w-full flex-col px-6 py-8 sm:px-12 lg:w-[45%] lg:px-16 xl:px-24">

                {/* Brand */}
                <header className="flex items-center gap-3">

                    <div className="flex size-10 items-center justify-center rounded-lg bg-teal-600">
                        <MapPin size={22} />
                    </div>

                    <span className="text-2xl font-semibold tracking-tight">
                        GeoAssist
                    </span>

                    <div className="ml-4 h-px flex-1 bg-white/15" />

                </header>

                {/* Main content */}
                <div className="flex flex-1 flex-col justify-center py-12">

                    <div className="mb-6 flex items-center gap-4">
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-teal-200">
                            Field operations platform
                        </span>

                        <div className="h-px w-8 bg-teal-200/50" />
                    </div>

                    {/* Heading */}
                    <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
                        Technical intervention
                        <br />
                        management<span className="text-teal-500">.</span>
                    </h1>

                    <p className="mt-5 max-w-md text-base leading-relaxed text-zinc-400">
                        Report, locate and track technical interventions
                        from a single workspace.
                    </p>

                    {/* Login form */}
                    <form
                        noValidate
                        className="mt-8 space-y-6 rounded-xl border border-white/10 bg-white/[0.025] p-6"
                        onSubmit={handleSubmit}
                    >
                        {/* Email */}
                        <div className="space-y-2">

                            <Label htmlFor="email">
                                Email address
                            </Label>

                            <div className="relative">

                                <Mail
                                    size={18}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                                />

                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    onChange={(e) => setEmail(e.target.value)}
                                    value={email}
                                    autoComplete="email"
                                    placeholder="name@company.com"
                                    className="h-12 border-white/20 bg-white/[0.035] pl-11 text-white placeholder:text-zinc-500 focus-visible:ring-teal-500/30"
                                />
                                {validationErrors.email && (
                                    <p className="text-sm text-red-400">
                                        {validationErrors.email}
                                    </p>
                                )}


                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">

                            <Label htmlFor="password">
                                Password
                            </Label>

                            <div className="relative">

                                <LockKeyhole
                                    size={18}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                                />

                                <Input
                                    id="password"
                                    name="password"
                                    onChange={(e) => setPassword(e.target.value)}
                                    value={password}
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    className="h-12 border-white/20 bg-white/[0.035] pl-11 pr-12 text-white placeholder:text-zinc-500 focus-visible:ring-teal-500/30"
                                />
                                {validationErrors.password && (
                                    <p className="text-sm text-red-400">
                                        {validationErrors.password}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-white"
                                >
                                    {showPassword ? (
                                        <Eye size={18} />
                                    ) : (
                                        <EyeOff size={18} />
                                    )}
                                </button>

                            </div>
                        </div>

                        {/* Submit */}
                        {isError && (
                            <p className="text-sm text-red-400" role="alert">
                                {error?.response?.data?.message || (error?.response
                                    ? "Unable to sign in"
                                    : "Unable to reach the server. Try again.")}
                            </p>
                        )}
                        <Button
                            type="submit"
                            disabled={isPending}
                            className="h-12 w-full cursor-pointer bg-teal-600 text-base font-medium text-white hover:bg-teal-700"
                        >
                            {isPending ? "Signing in..." : "Sign in"}
                        </Button>

                        <p className="text-center text-xs leading-relaxed text-zinc-400">
                            Access is reserved for authorized clients
                            and technicians.
                        </p>

                    </form>

                </div>

                {/* Footer */}
                <footer className="border-t border-white/10 pt-5 text-xs text-zinc-400">
                    © 2026 GeoAssist
                </footer>

            </section>

            {/* Map information */}
            <aside className="absolute bottom-10 right-10 z-10 hidden items-center gap-5 rounded-lg border border-white/20 bg-[#062324]/80 px-6 py-4 lg:flex">

                <Mountain
                    size={30}
                    strokeWidth={1.3}
                    className="text-teal-100"
                />

                <div className="h-10 w-px bg-white/20" />

                <div className="space-y-1">
                    <p className="font-mono text-xs uppercase tracking-widest text-teal-200">
                        Field operations
                    </p>

                    <p className="text-sm text-zinc-300">
                        Location-based intervention management
                    </p>
                </div>

            </aside>

        </main>
    );
}
