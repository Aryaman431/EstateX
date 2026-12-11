import { Link } from "react-router-dom";
import { Github, Twitter, Linkedin, Mail, MapPin, Phone, Clock, Heart } from "lucide-react";

export const Footer = () => (
  <footer className="bg-surface border-t border-border mt-auto">
    <div className="section-container py-12 lg:py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2 mb-4" aria-label="EstateX Home">
            <span className="font-display text-2xl font-medium text-textPrimary">EstateX</span>
          </Link>
          <p className="text-textSecondary max-w-xs mb-6">
            Intelligent Real Estate Discovery & Management Platform. 
            Architectural intelligence meets modern living.
          </p>
          <div className="flex gap-4">
            <a href="#" className="text-textMuted hover:text-accentBronze transition-colors" aria-label="GitHub">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="text-textMuted hover:text-accentBronze transition-colors" aria-label="Twitter">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-textMuted hover:text-accentBronze transition-colors" aria-label="LinkedIn">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href="mailto:hello@estatex.com" className="text-textMuted hover:text-accentBronze transition-colors" aria-label="Email">
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-textPrimary mb-4">Platform</h4>
          <ul className="space-y-2 text-textSecondary">
            <li><Link to="/discover" className="hover:text-accentBronze transition-colors">Discover Properties</Link></li>
            <li><Link to="/compare" className="hover:text-accentBronze transition-colors">Compare Listings</Link></li>
            <li><Link to="/valuation" className="hover:text-accentBronze transition-colors">Valuation Tool</Link></li>
            <li><Link to="/dashboard" className="hover:text-accentBronze transition-colors">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-textPrimary mb-4">Resources</h4>
          <ul className="space-y-2 text-textSecondary">
            <li><Link to="/about-expo" className="hover:text-accentBronze transition-colors">About Expo</Link></li>
            <li><a href="#" className="hover:text-accentBronze transition-colors">API Documentation</a></li>
            <li><a href="#" className="hover:text-accentBronze transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-accentBronze transition-colors">Blog</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-textPrimary mb-4">Contact</h4>
          <ul className="space-y-3 text-textSecondary">
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-textMuted" /> Bengaluru, Karnataka, India</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-textMuted" /> +91 80 1234 5678</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-textMuted" /> hello@estatex.com</li>
            <li className="flex items-center gap-2"><Clock className="w-4 h-4 text-textMuted" /> Mon–Sat, 9am–7pm IST</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-textMuted text-sm">
          © {new Date().getFullYear()} EstateX. Built for React Full-Stack Project Expo.
        </p>
        <div className="flex items-center gap-4 text-sm text-textMuted">
          <span className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-accentBronze" aria-hidden="true" />
            Made with care
          </span>
          <a href="#" className="hover:text-accentBronze transition-colors">Privacy</a>
          <a href="#" className="hover:text-accentBronze transition-colors">Terms</a>
          <a href="#" className="hover:text-accentBronze transition-colors">Cookies</a>
        </div>
      </div>
    </div>
  </footer>
);
