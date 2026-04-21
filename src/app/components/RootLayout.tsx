import { Outlet, Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  Plus,
  Settings,
  Eye,
  Sparkles,
} from "lucide-react";

export function RootLayout() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  const navItems = [
    { path: "/", label: "ダッシュボード", icon: LayoutDashboard, exact: true },
    { path: "/create", label: "新規作成", icon: Plus },
    { path: "/preview", label: "プレビュー", icon: Eye },
    { path: "/settings", label: "設定", icon: Settings },
  ];

  return (
    <div
      className="min-h-screen dot-bg"
      style={{ background: "#0a0a1a" }}
    >
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          background: "rgba(10, 10, 26, 0.8)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  boxShadow: "0 4px 16px rgba(99, 102, 241, 0.35)",
                }}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1
                  className="font-bold text-base leading-tight"
                  style={{ color: "#fff" }}
                >
                  SlideForge
                </h1>
                <p
                  className="text-[0.625rem] leading-tight"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  伝わる資料を作る思考ツール
                </p>
              </div>
            </Link>

            {/* Nav */}
            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const active = item.exact
                  ? location.pathname === item.path
                  : isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                    style={{
                      color: active ? "#a78bfa" : "rgba(255,255,255,0.5)",
                      background: active
                        ? "rgba(139, 92, 246, 0.1)"
                        : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.color = "rgba(255,255,255,0.8)";
                        e.currentTarget.style.background =
                          "rgba(255,255,255,0.04)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                        e.currentTarget.style.background = "transparent";
                      }
                    }}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="min-h-[calc(100vh-4rem)]">
        <Outlet />
      </main>
    </div>
  );
}
