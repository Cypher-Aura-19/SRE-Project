"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Store, Lock, User, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.employee));

      if (data.employee.position === "Admin") {
        router.push("/admin");
      } else {
        router.push("/cashier");
      }
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-olive text-cream mb-4">
            <Store className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-semibold text-olive">SG Technologies</h1>
          <p className="text-olive-400 text-sm mt-1">Point of Sale System</p>
        </div>

        {/* Login Card */}
        <Card className="border border-olive-100 shadow-sm">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <h2 className="text-lg font-semibold text-olive">Welcome back</h2>
              <p className="text-olive-400 text-sm">Sign in to continue</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-olive-400 mb-1.5 block">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-olive-300" />
                  <Input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className="pl-10 h-11 bg-cream border-olive-200 focus:border-olive focus:ring-olive"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-olive-400 mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-olive-300" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="pl-10 h-11 bg-cream border-olive-200 focus:border-olive focus:ring-olive"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-olive hover:bg-olive-dark text-cream"
                disabled={loading}
              >
                {loading ? (
                  "Signing in..."
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign in <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 pt-5 border-t border-olive-100">
              <p className="text-[10px] text-olive-400 text-center mb-3 uppercase tracking-wider font-medium">
                Demo Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUsername("110001");
                    setPassword("1");
                  }}
                  className="p-3 rounded-lg bg-olive-50 hover:bg-olive-100 transition-colors text-left"
                >
                  <p className="text-[10px] text-olive-400 uppercase">Admin</p>
                  <p className="text-sm font-medium text-olive">110001</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsername("110002");
                    setPassword("lehigh2016");
                  }}
                  className="p-3 rounded-lg bg-olive-50 hover:bg-olive-100 transition-colors text-left"
                >
                  <p className="text-[10px] text-olive-400 uppercase">Cashier</p>
                  <p className="text-sm font-medium text-olive">110002</p>
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-olive-300 mt-6">
          © 2024 SG Technologies
        </p>
      </div>
    </div>
  );
}
