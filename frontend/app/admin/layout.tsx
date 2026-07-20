"use client";

import { useState, useEffect, createContext, useContext } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

const AuthContext = createContext<{
  token: string | null;
  setToken: (t: string | null) => void;
  logout: () => void;
}>({ token: null, setToken: () => {}, logout: () => {} });

export function useAuth() {
  return useContext(AuthContext);
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("admin_token");
    setToken(stored);
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
    router.push("/admin");
  };

  const handleSetToken = (t: string | null) => {
    if (t) localStorage.setItem("admin_token", t);
    else localStorage.removeItem("admin_token");
    setToken(t);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin h-8 w-8 border-2 border-green-cta border-t-transparent rounded-full" />
      </div>
    );
  }

  const isLoginPage = pathname === "/admin" && !token;

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: "📊" },
    { href: "/admin/games", label: "Games", icon: "🎮" },
    { href: "/admin/games/new", label: "Add Game", icon: "➕" },
  ];

  return (
    <AuthContext.Provider value={{ token, setToken: handleSetToken, logout }}>
      {token ? (
        <div className="min-h-[60vh]">
          {/* Admin Nav Bar */}
          <div className="bg-card border-b border-border overflow-x-auto scrollbar-hide">
            <div className="container-main flex items-center min-w-max h-16 gap-2 md:gap-4">
              <div className="flex items-center gap-1 md:gap-3 shrink-0">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                      pathname === item.href
                        ? "bg-green-cta/10 text-green-cta"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                ))}
              </div>
              <div className="flex items-center gap-4 ml-auto shrink-0 pl-4 border-l border-border/30">
                <Link href="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <span>←</span>
                  <span className="whitespace-nowrap">View Site</span>
                </Link>
                <button onClick={logout} className="text-sm text-red-500 hover:text-red-400 font-medium whitespace-nowrap bg-red-500/10 px-4 py-2 rounded-lg transition-colors">
                  Logout
                </button>
              </div>
            </div>
          </div>
          <div className="container-main py-6">{children}</div>
        </div>
      ) : (
        <div className="container-main py-6">{children}</div>
      )}
    </AuthContext.Provider>
  );
}
