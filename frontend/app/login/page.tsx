"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const initializeGoogleSignIn = () => {
      if (typeof window !== "undefined" && (window as any).google) {
        (window as any).google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCredentialResponse,
        });
        (window as any).google.accounts.id.renderButton(
          document.getElementById("google-signin-btn"),
          { 
            theme: "outline", 
            size: "large", 
            width: 382,
            text: "continue_with",
            shape: "circle"
          }
        );
      }
    };

    if (typeof window !== "undefined") {
      if ((window as any).google) {
        initializeGoogleSignIn();
      } else {
        const interval = setInterval(() => {
          if ((window as any).google) {
            initializeGoogleSignIn();
            clearInterval(interval);
          }
        }, 100);
        return () => clearInterval(interval);
      }
    }
  }, []);

  async function handleGoogleCredentialResponse(response: any) {
    setLoading(true);
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiUrl}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: response.credential })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Google authentication failed.");
      localStorage.setItem("token", data.token);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); 
    setLoading(true); 
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const response = await fetch(`${apiUrl}/auth/login`, { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ email, password }) 
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.errors?.[0] || "We couldn't sign you in. Please try again.");
      localStorage.setItem("token", data.token); 
      router.push("/dashboard");
    } catch (err: unknown) { 
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again."); 
    } finally { 
      setLoading(false); 
    }
  }

  return (
    <main className="min-h-screen bg-slate-50/50 px-5 py-6 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
      <div className="mx-auto grid max-w-6xl items-center gap-12 py-10 lg:grid-cols-2 lg:py-20">
        <section className="hidden rounded-[2rem] bg-blue-50/70 p-12 lg:block">
          <ShoppingBag className="h-8 w-8 text-blue-600" />
          <h1 className="mt-6 max-w-sm font-sans font-extrabold text-4xl tracking-tight text-slate-950 leading-tight">
            Your orders are waiting for you.
          </h1>
          <p className="mt-5 max-w-sm leading-7 text-slate-600">
            Sign in to check your cart items, track active deliveries, and manage your account in one single place.
          </p>
        </section>
        <section className="mx-auto w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-100/70 sm:p-9">
          <div className="mb-8">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-sans font-extrabold text-2xl tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to your Liya&apos;s Store account.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <label className="block text-sm font-semibold text-slate-700">
              Email address
              <input 
                id="email" 
                type="email" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="you@example.com" 
                className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100" 
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input 
                id="password" 
                type="password" 
                required 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Enter your password" 
                className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100" 
              />
            </label>
            <button 
              type="submit" 
              disabled={loading} 
              className="flex h-12 w-full items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white shadow-md shadow-blue-600/10 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing you in…" : "Sign in"}
            </button>

            <div className="relative my-4 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-3 text-xs font-bold text-slate-400 uppercase">
                or
              </span>
            </div>

            <div className="flex justify-center">
              <div id="google-signin-btn" className="w-full max-w-[382px]" />
            </div>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">
            New to Liya&apos;s Store?{" "}
            <Link href="/register" className="font-bold text-blue-600 hover:underline">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
