import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Search, GitBranch, Calculator, Shield, Menu, X, Heart, User, Sparkles } from "lucide-react";
import { Button } from "./Button";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Discover", path: "/discover", icon: Search },
    { name: "Compare", path: "/compare", icon: GitBranch },
    { name: "Valuation", path: "/valuation", icon: Calculator },
    { name: "Dashboard", path: "/dashboard", icon: Shield },
    { name: "About Expo", path: "/about-expo", icon: Sparkles }
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/90 backdrop-blur-md shadow-sm py-3 border-b border-border" : "bg-transparent py-5"}`}>
      <div className="section-container flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-accentSlate text-white flex items-center justify-center font-display font-bold text-xl group-hover:bg-accentBronze transition-colors">
            E
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg text-textPrimary tracking-tight">EstateX</span>
            <span className="text-[10px] font-mono text-textMuted uppercase tracking-wider">Intelligence</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 bg-surface/80 p-1.5 rounded-full border border-border backdrop-blur-sm">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors relative ${isActive ? "bg-accentSlate text-white shadow-sm" : "text-textSecondary hover:text-textPrimary hover:bg-white/50"}`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link to="/dashboard">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>Account</span>
            </Button>
          </Link>
          <Link to="/discover">
            <Button variant="bronze" size="sm">
              Explore Listings
            </Button>
          </Link>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg text-textPrimary hover:bg-surface"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-border shadow-xl p-6 space-y-4">
          <nav className="space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-colors ${isActive ? "bg-accentSlate text-white" : "text-textSecondary hover:bg-surface"}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{link.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
          <div className="pt-4 border-t border-border flex flex-col gap-3">
            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full justify-center gap-2">
                <User className="w-4 h-4" /> Account
              </Button>
            </Link>
            <Link to="/discover" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="bronze" className="w-full justify-center">
                Explore Listings
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
