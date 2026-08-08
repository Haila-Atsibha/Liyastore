"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, Check, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
            text: "signup_with",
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

  const hasMinLength = password.length >= 6;
  const hasNumber = /\d/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

  const getPasswordStrength = () => {
    let score = 0;
    if (password.length === 0) return 0;
    if (hasMinLength) score += 1;
    if (hasNumber) score += 1;
    if (hasUppercase) score += 1;
    if (hasSpecialChar) score += 1;
    return score;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Frontend validations
    if (!hasMinLength) {
      setError("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    if (!hasUppercase || !hasNumber || !hasSpecialChar) {
      setError("Password must include uppercase, number, and special characters.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    try {
      const response = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.errors?.[0] || "Registration failed.");
      }

      // Save token to localStorage
      localStorage.setItem("token", data.token);

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Registration error:", err);
      setError(err.message || "Something went wrong. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center bg-slate-50/50 overflow-hidden font-sans text-slate-900 px-4 py-8">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-200/30 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 right-1/3 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-indigo-100/40 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-650 transition-colors mb-6 group"
        >
          <span className="inline-block transform group-hover:-translate-x-1 transition-transform">←</span>
          Back to home
        </Link>

        {/* Card wrapper */}
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200 rounded-[2rem] p-8 shadow-xl shadow-slate-100/70">
          <div className="mb-8 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-650 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-blue-500/10 mx-auto mb-4">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h2 className="font-sans font-extrabold text-2xl tracking-tight text-slate-955">Create your account</h2>
            <p className="text-sm text-slate-500 mt-2">Keep your cart items, addresses, and orders in one place.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com"
                className="w-full h-11 px-4 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 pl-4 pr-10 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Password strength and requirements checker */}
              {password.length > 0 && (
                <div className="mt-2.5 space-y-2 text-slate-450">
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-slate-500">Password Strength</span>
                    <span className={
                      getPasswordStrength() === 1 ? "text-red-500" :
                      getPasswordStrength() === 2 ? "text-amber-500" :
                      getPasswordStrength() === 3 ? "text-yellow-500" :
                      getPasswordStrength() === 4 ? "text-emerald-500" : "text-slate-400"
                    }>
                      {getPasswordStrength() === 1 && "Weak"}
                      {getPasswordStrength() === 2 && "Fair"}
                      {getPasswordStrength() === 3 && "Good"}
                      {getPasswordStrength() === 4 && "Strong"}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((index) => {
                      const strength = getPasswordStrength();
                      let barColor = "bg-slate-100";
                      if (index <= strength) {
                        if (strength === 1) barColor = "bg-red-500";
                        else if (strength === 2) barColor = "bg-amber-500";
                        else if (strength === 3) barColor = "bg-yellow-500";
                        else if (strength === 4) barColor = "bg-emerald-500";
                      }
                      return (
                        <div
                          key={index}
                          className={`h-1 flex-1 rounded-full transition-all duration-300 ${barColor}`}
                        />
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1 text-[10px]">
                    <div className={`flex items-center gap-1.5 transition-colors duration-300 ${hasMinLength ? "text-emerald-600 font-semibold" : "text-slate-400"}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-all duration-300 ${hasMinLength ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 scale-105" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                        {hasMinLength ? (
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        ) : (
                          <div className="w-1 h-1 rounded-full bg-slate-300" />
                        )}
                      </span>
                      Min. 6 characters
                    </div>
                    
                    <div className={`flex items-center gap-1.5 transition-colors duration-300 ${hasUppercase ? "text-emerald-600 font-semibold" : "text-slate-400"}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-all duration-300 ${hasUppercase ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 scale-105" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                        {hasUppercase ? (
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        ) : (
                          <div className="w-1 h-1 rounded-full bg-slate-300" />
                        )}
                      </span>
                      One uppercase letter
                    </div>

                    <div className={`flex items-center gap-1.5 transition-colors duration-300 ${hasNumber ? "text-emerald-600 font-semibold" : "text-slate-400"}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-all duration-300 ${hasNumber ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 scale-105" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                        {hasNumber ? (
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        ) : (
                          <div className="w-1 h-1 rounded-full bg-slate-300" />
                        )}
                      </span>
                      One number (0-9)
                    </div>

                    <div className={`flex items-center gap-1.5 transition-colors duration-300 ${hasSpecialChar ? "text-emerald-600 font-semibold" : "text-slate-400"}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-all duration-300 ${hasSpecialChar ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 scale-105" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                        {hasSpecialChar ? (
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        ) : (
                          <div className="w-1 h-1 rounded-full bg-slate-300" />
                        )}
                      </span>
                      One symbol (!@#$...)
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 pl-4 pr-10 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full transition-all flex items-center justify-center text-sm disabled:opacity-50 cursor-pointer shadow-md shadow-blue-500/10"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "Sign Up"
              )}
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

          {/* Footer inside card */}
          <div className="mt-8 text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:text-blue-700 font-bold">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
