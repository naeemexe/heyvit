"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2, Sparkles, Mail } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLogin, setIsLogin] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();
    const supabase = createClient();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                router.push("/");
                router.refresh();
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/confirm`,
                    },
                });
                if (error) throw error;
                setError("Check your email for the confirmation link!"); // Success message styled as error for simplicity prototyping
            }
        } catch (err: unknown) {
            setError((err as { message: string }).message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col md:flex-row">
            <div className="flex-1 flex flex-col justify-center px-8 md:px-20 lg:px-32 relative">
                <div className="max-w-md w-full mx-auto space-y-8">
                    <div className="text-center md:text-left space-y-2">
                        <div className="flex items-center gap-3 justify-center md:justify-start mb-6">
                            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                                V
                            </div>
                            <span className="text-2xl font-bold tracking-tight">heyVit</span>
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">
                            {isLogin ? "Welcome back" : "Create an account"}
                        </h1>
                        <p className="text-muted-foreground text-sm">
                            {isLogin
                                ? "Enter your credentials to access your daily tasks and forest."
                                : "Sign up to start organizing your life and planting trees."}
                        </p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                        {error && (
                            <div className="p-3 text-sm rounded-md bg-secondary/50 border border-border text-center">
                                {error}
                            </div>
                        )}
                        <div className="space-y-2">
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-shadow"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-shadow"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                isLogin ? "Sign In" : "Sign Up"
                            )}
                        </button>
                    </form>

                    <div className="text-center">
                        <button
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError(null);
                            }}
                            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {isLogin
                                ? "Don't have an account? Sign up"
                                : "Already have an account? Sign in"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="hidden md:flex flex-1 bg-zinc-900 border-l border-border/50 items-center justify-center relative overflow-hidden p-12">
                <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/20 pattern-bg-transparent pattern-size-4 opacity-50" />
                <div className="max-w-lg relative z-10 text-center space-y-6">
                    <Sparkles className="w-12 h-12 text-primary mx-auto mb-8 animate-pulse" />
                    <blockquote className="text-3xl font-medium tracking-tight leading-snug text-foreground/90">
                        &ldquo;Your future is created by what you do today, not tomorrow.&rdquo;
                    </blockquote>
                    <p className="text-muted-foreground font-medium">— Robert Kiyosaki</p>
                </div>
            </div>
        </div>
    );
}
