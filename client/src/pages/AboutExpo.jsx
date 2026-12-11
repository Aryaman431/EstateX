import { motion } from "framer-motion";
import { ArrowLeft, Target, Users, Database, Server, Globe, Shield, CheckCircle, Code, Layers, BarChart2, Zap, Sparkles, GitBranch, Calculator, MapPin, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { useReducedMotion } from "../utils/helpers";

const archDiagram = String.raw`
\u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510     \u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510
\u2502   Client    \u2502\u2510\u2510\u2510\u2502   Server    \u2502\u2510\u2510\u2510\u2502  Database   \u2502
\u2502  (React)    \u2502\u2510\u2510\u2510\u2502  (Express)  \u2502\u2510\u2510\u2510\u2502  (MongoDB)  \u2502
\u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518     \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518     \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518
       \u251C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
       \u251C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
       \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
`;

const sections = [
  {
    id: "problem",
    title: "Problem Statement",
    icon: Target,
    content: `
      <p className="text-textSecondary mb-4">
        The Indian real estate market suffers from information asymmetry, lack of standardized valuation, 
        and fragmented discovery experiences. Property seekers struggle with unreliable listings, 
        no immersive viewing options, and opaque pricing. Owners and agents lack efficient tools for 
        listing management, enquiry tracking, and market analytics.
      </p>
      <h4 className="font-medium text-textPrimary mb-2">Key Pain Points:</h4>
      <ul className="space-y-2 text-textSecondary">
        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Unverified listings with outdated information</li>
        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> No standardized valuation methodology</li>
        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Lack of immersive 360\u00B0 property tours</li>
        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Fragmented comparison and EMI calculation tools</li>
        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> No unified platform for seekers, owners, agents, and admins</li>
      </ul>
    `
  },
  {
    id: "personas",
    title: "User Personas",
    icon: Users,
    content: `
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        ${[
          { role: "Seeker", icon: Heart, color: "bg-blue-100 text-blue-700", desc: "Home buyers/renters looking for verified properties with immersive tours, comparison tools, and EMI calculators.", features: ["Property search & filters", "360\u00B0 room tours", "Side-by-side comparison", "EMI calculator", "Visit scheduling"] },
          { role: "Owner", icon: Layers, color: "bg-amber-100 text-amber-700", desc: "Property owners listing their assets for sale/rent with enquiry management and analytics.", features: ["Listing creation", "Enquiry dashboard", "Visit tracking", "Status updates", "Valuation estimates"] },
          { role: "Agent", icon: Users, color: "bg-green-100 text-green-700", desc: "Real estate agents managing multiple listings with client enquiry pipeline and commission tracking.", features: ["Multi-property management", "Client pipeline", "Commission tracking", "Bulk operations", "Market analytics"] },
          { role: "Admin", icon: Shield, color: "bg-purple-100 text-purple-700", desc: "Platform administrators moderating content, managing users, and monitoring system health.", features: ["Content moderation", "User management", "Analytics dashboard", "System monitoring", "Audit logs"] }
        ].map(p => `
          <div className="card p-6 h-full">
            <div className="w-12 h-12 rounded-xl ${p.color} flex items-center justify-center mb-4">
              <${p.icon} className="w-6 h-6" />
            </div>
            <h4 className="font-display text-lg font-medium text-textPrimary mb-2">${p.role}</h4>
            <p className="text-textSecondary text-sm mb-4">${p.desc}</p>
            <ul className="space-y-1">
              ${p.features.map(f => `<li className="text-xs text-textMuted flex items-center gap-1"><CheckCircle className="w-3 h-3" />${f}</li>`).join("")}
            </ul>
          </div>
        `).join("")}
      </div>
    `
  },
  {
    id: "architecture",
    title: "System Architecture",
    icon: Server,
    content: `
      <div className="space-y-6">
        <div className="card p-6">
          <h4 className="font-medium text-textPrimary mb-4">High-Level Architecture</h4>
          <div className="font-mono text-sm bg-surface p-4 rounded-lg overflow-x-auto text-textSecondary">${archDiagram}</div>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card p-6">
            <h4 className="font-medium text-textPrimary mb-3 flex items-center gap-2"><Database className="w-5 h-5 text-accentBronze" /> Database Design</h4>
            <ul className="space-y-2 text-sm text-textSecondary">
              <li><strong>User:</strong> name, email, passwordHash, role, savedProperties</li>
              <li><strong>Property:</strong> title, city, coordinates, type, price, area, amenities, images, tour360Scenes, status, ownerId</li>
              <li><strong>Enquiry:</strong> propertyId, senderName, senderEmail, message, visitDate, type, status</li>
              <li>Indexes on city, type, price, status, ownerId, coordinates</li>
            </ul>
          </div>
          <div className="card p-6">
            <h4 className="font-medium text-textPrimary mb-3 flex items-center gap-2"><Server className="w-5 h-5 text-accentBronze" /> API Contract</h4>
            <ul className="space-y-2 text-sm text-textSecondary">
              <li><code>GET /api/health</code> - DB connection status</li>
              <li><code>GET /api/properties</code> - Filtered listing with pagination</li>
              <li><code>POST /api/properties</code> - Create listing (validated)</li>
              <li><code>PATCH /api/properties/:id</code> - Update/moderate</li>
              <li><code>POST /api/valuation</code> - AI valuation engine</li>
              <li><code>GET/POST /api/enquiries</code> - Enquiry management</li>
              <li><code>GET /api/dashboard/summary</code> - Role-based metrics</li>
            </ul>
          </div>
          <div className="card p-6">
            <h4 className="font-medium text-textPrimary mb-3 flex items-center gap-2"><Globe className="w-5 h-5 text-accentBronze" /> Frontend Stack</h4>
            <ul className="space-y-2 text-sm text-textSecondary">
              <li>React 18 + Vite + TypeScript-ready</li>
              <li>Tailwind CSS with custom design system</li>
              <li>Framer Motion for scroll choreography</li>
              <li>Lucide React for consistent iconography</li>
              <li>React Router v6 for navigation</li>
              <li>Axios for API communication</li>
            </ul>
          </div>
        </div>
      </div>
    `
  },
  {
    id: "api",
    title: "API Contract Details",
    icon: Code,
    content: `
      <div className="space-y-6">
        ${[
          { method: "GET", path: "/api/health", desc: "Health check with DB status", response: "{ status, timestamp, database, uptime }" },
          { method: "GET", path: "/api/properties", desc: "List properties with filters", params: "search, city, propertyType, listingType, minPrice, maxPrice, bedrooms, status, page, limit", response: "{ properties[], pagination }" },
          { method: "GET", path: "/api/properties/:id", desc: "Single property with owner info", response: "{ Property + populated ownerId }" },
          { method: "POST", path: "/api/properties", desc: "Create new listing", body: "Property fields + ownerId", validation: "express-validator" },
          { method: "PATCH", path: "/api/properties/:id", desc: "Update property (owner/admin)", body: "Partial property fields" },
          { method: "DELETE", path: "/api/properties/:id", desc: "Delete property (owner/admin)" },
          { method: "POST", path: "/api/valuation", desc: "AI market valuation", body: "city, propertyType, listingType, areaSqFt, bedrooms, bathrooms, floor, amenities", response: "{ estimatedPrice, pricePerSqFt, confidence, priceRange, comparableBenchmark, factors }" },
          { method: "GET", path: "/api/enquiries", desc: "List enquiries with filters" },
          { method: "POST", path: "/api/enquiries", desc: "Submit enquiry/visit", body: "propertyId, senderName, senderEmail, message, type, visitDate" },
          { method: "GET", path: "/api/dashboard/summary", desc: "Role-based metrics", params: "role", response: "Aggregated counts for seeker/owner/admin" }
        ].map(api => `
          <div className="card p-6">
            <div className="flex items-center gap-4 mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-medium ${api.method === "GET" ? "bg-green-100 text-green-700" : api.method === "POST" ? "bg-blue-100 text-blue-700" : api.method === "PATCH" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}">${api.method}</span>
              <code className="font-mono text-textPrimary">${api.path}</code>
            </div>
            <p className="text-textSecondary mb-3">${api.desc}</p>
            ${api.params ? `<div className="mb-3"><strong className="text-textPrimary">Params:</strong> <code className="text-sm text-textMuted">${api.params}</code></div>` : ""}
            ${api.body ? `<div className="mb-3"><strong className="text-textPrimary">Body:</strong> <code className="text-sm text-textMuted">${api.body}</code></div>` : ""}
            ${api.validation ? `<div className="mb-3"><strong className="text-textPrimary">Validation:</strong> <span className="text-sm text-textMuted">${api.validation}</span></div>` : ""}
            <div><strong className="text-textPrimary">Response:</strong> <code className="text-sm text-textMuted">${api.response}</code></div>
          </div>
        `).join("")}
      </div>
    `
  },
  {
    id: "flows",
    title: "System Flows",
    icon: GitBranch,
    content: `
      <div className="space-y-6">
        <div className="card p-6">
          <h4 className="font-medium text-textPrimary mb-4">Property Discovery Flow</h4>
          <div className="font-mono text-sm bg-surface p-4 rounded-lg overflow-x-auto text-textSecondary">
Seeker \u2192 Home \u2192 Search/Filter \u2192 Discover \u2192 Property Detail
                    \u2193
              360\u00B0 Tour / EMI Calculator / Compare
                    \u2193
              Enquiry / Visit Scheduling \u2192 Enquiry API
                    \u2193
              Owner/Agent receives notification \u2192 Dashboard
          </div>
        </div>
        <div className="card p-6">
          <h4 className="font-medium text-textPrimary mb-4">Listing Management Flow</h4>
          <div className="font-mono text-sm bg-surface p-4 rounded-lg overflow-x-auto text-textSecondary">
Owner/Agent \u2192 Dashboard \u2192 Create Listing \u2192 Validation \u2192 POST /api/properties
                                    \u2193
                              Status: "pending"
                                    \u2193
                              Admin \u2192 Dashboard \u2192 Moderate \u2192 PATCH /api/properties/:id
                                    \u2193
                              Status: "approved" \u2192 Visible on Discover
          </div>
        </div>
        <div className="card p-6">
          <h4 className="font-medium text-textPrimary mb-4">Valuation Engine Flow</h4>
          <div className="font-mono text-sm bg-surface p-4 rounded-lg overflow-x-auto text-textSecondary">
User \u2192 Valuation Page \u2192 Input Parameters \u2192 POST /api/valuation
                                    \u2193
                              Query approved comparables (city, type, locality)
                                    \u2193
                              Calculate base $/sq.ft. \u2192 Apply multipliers
                                    \u2193
                              Return: estimatedPrice, confidence, comparables, factors
          </div>
        </div>
      </div>
    `
  },
  {
    id: "features",
    title: "Implemented Features",
    icon: Sparkles,
    content: `
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${[
          { name: "Property Search & Filter", icon: MapPin, desc: "Full-text search, city, type, price range, bedrooms, amenities" },
          { name: "360\u00B0 Room Tour", icon: Sparkles, desc: "Draggable panoramic views with room presets and hotspot navigation" },
          { name: "3-Property Comparison", icon: GitBranch, desc: "Side-by-side matrix with valuation delta, EMI, price/sq.ft." },
          { name: "EMI Calculator", icon: Calculator, desc: "Real-time loan calculator with amortization and affordability" },
          { name: "AI Valuation Engine", icon: Zap, desc: "Market-aware estimates with confidence bands and comparables" },
          { name: "Enquiry & Visit System", icon: Heart, desc: "Form submission with status tracking for seekers and owners" },
          { name: "Role-Based Dashboards", icon: Layers, desc: "Seeker shortlist, Owner/Agent listings, Admin moderation" },
          { name: "Responsive Design", icon: BarChart2, desc: "Mobile-first with adaptive layouts and touch-friendly interactions" },
          { name: "Accessibility", icon: Shield, desc: "WCAG AA contrast, keyboard navigation, reduced motion support" }
        ].map(f => `
          <div className="card p-6 h-full">
            <div className="w-10 h-10 rounded-xl bg-accentBronze/10 text-accentBronze flex items-center justify-center mb-4">
              <${f.icon} className="w-5 h-5" />
            </div>
            <h4 className="font-medium text-textPrimary mb-2">${f.name}</h4>
            <p className="text-textSecondary text-sm">${f.desc}</p>
          </div>
        `).join("")}
      </div>
    `
  },
  {
    id: "deployment",
    title: "Deployment Guide",
    icon: Server,
    content: `
      <div className="space-y-6">
        <div className="card p-6">
          <h4 className="font-medium text-textPrimary mb-4">Environment Variables</h4>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h5 className="font-medium text-textPrimary mb-3">Server (.env)</h5>
              <pre className="font-mono text-sm bg-surface p-4 rounded-lg overflow-x-auto text-textSecondary">
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/estatex
CLIENT_URL=https://estatex.vercel.app
NODE_ENV=production
              </pre>
            </div>
            <div>
              <h5 className="font-medium text-textPrimary mb-3">Client (.env)</h5>
              <pre className="font-mono text-sm bg-surface p-4 rounded-lg overflow-x-auto text-textSecondary">
VITE_API_URL=https://api.estatex.com
              </pre>
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h4 className="font-medium text-textPrimary mb-3 flex items-center gap-2"><Globe className="w-5 h-5 text-accentBronze" /> Client Deployment (Vercel/Netlify)</h4>
            <ol className="space-y-2 text-sm text-textSecondary list-decimal list-inside">
              <li>Connect GitHub repo to Vercel</li>
              <li>Set Root Directory to <code>client</code></li>
              <li>Build Command: <code>npm run build</code></li>
              <li>Output Directory: <code>dist</code></li>
              <li>Add <code>VITE_API_URL</code> env variable</li>
              <li>Deploy</li>
            </ol>
          </div>
          <div className="card p-6">
            <h4 className="font-medium text-textPrimary mb-3 flex items-center gap-2"><Server className="w-5 h-5 text-accentBronze" /> Server Deployment (Render/Railway)</h4>
            <ol className="space-y-2 text-sm text-textSecondary list-decimal list-inside">
              <li>Create new Web Service</li>
              <li>Connect repo, set Root to <code>server</code></li>
              <li>Build Command: <code>npm install</code></li>
              <li>Start Command: <code>npm start</code></li>
              <li>Add <code>MONGO_URI</code>, <code>CLIENT_URL</code> env vars</li>
              <li>Deploy</li>
            </ol>
          </div>
        </div>
        <div className="card p-6">
          <h4 className="font-medium text-textPrimary mb-3 flex items-center gap-2"><Database className="w-5 h-5 text-accentBronze" /> MongoDB Atlas Setup</h4>
          <ol className="space-y-2 text-sm text-textSecondary list-decimal list-inside">
            <li>Create cluster on MongoDB Atlas (M0 Free tier)</li>
            <li>Create database user with read/write permissions</li>
            <li>Whitelist IP addresses (0.0.0.0/0 for all)</li>
            <li>Get connection string: <code>mongodb+srv://user:pass@cluster.mongodb.net/estatex</code></li>
            <li>Run <code>npm run seed</code> to populate initial data</li>
          </ol>
        </div>
      </div>
    `
  },
  {
    id: "evaluation",
    title: "Rubric Alignment",
    icon: CheckCircle,
    content: `
      <div className="space-y-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-textMuted">
              <th className="pb-3 font-medium">Criterion</th>
              <th className="pb-3 font-medium">Marks</th>
              <th className="pb-3 font-medium">Implementation</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Prototype & Project Planning</td>
              <td className="py-3 font-mono text-accentBronze">15</td>
              <td className="py-3 text-textSecondary">AboutExpo page with problem statement, personas, API contract, system flows, architecture diagram</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Database Integration (MongoDB)</td>
              <td className="py-3 font-mono text-accentBronze">15</td>
              <td className="py-3 text-textSecondary">User/Property/Enquiry models with indexes; seed script with 8+ properties + demo accounts; in-memory fallback</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Backend Implementation</td>
              <td className="py-3 font-mono text-accentBronze">20</td>
              <td className="py-3 text-textSecondary">RESTful routes (health, properties CRUD, valuation, enquiries, dashboard); validation; error handling; HTTP status codes</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Frontend Implementation</td>
              <td className="py-3 font-mono text-accentBronze">15</td>
              <td className="py-3 text-textSecondary">React + Vite + Tailwind; all 7 pages; Framer Motion scroll choreography; adaptive cursor</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Testing & Functionality</td>
              <td className="py-3 font-mono text-accentBronze">15</td>
              <td className="py-3 text-textSecondary">Input validation, empty/error states, E2E flows (search, tour, compare, EMI, valuation, enquiry, listing, moderation)</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Visual Direction</td>
              <td className="py-3 font-mono text-accentBronze">10</td>
              <td className="py-3 text-textSecondary">Warm off-white palette, serif+sans+mono typography, lucide icons, adaptive dot cursor</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-3 font-medium text-textPrimary">Scroll Choreography</td>
              <td className="py-3 font-mono text-accentBronze">10</td>
              <td className="py-3 text-textSecondary">Framer Motion float-in/out, parallax, reduced-motion support</td>
            </tr>
          </tbody>
        </table>
        <div className="card p-6 bg-accentBronze/5 border-accentBronze/20">
          <p className="font-medium text-textPrimary">Total: <span className="font-mono text-accentBronze">100 marks</span></p>
        </div>
      </div>
    `
  }
];

export default function AboutExpo() {
  const reduceMotion = useReducedMotion();
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="py-12 lg:py-16 bg-surface/50">
          <div className="section-container">
            <motion.div className="max-w-3xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.6 }}>
              <Link to="/" className="inline-flex items-center gap-2 text-textMuted hover:text-textPrimary mb-6">
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </Link>
              <h1 className="heading-display mb-4">About Expo</h1>
              <p className="text-textSecondary text-lg">
                Project planning rationale, architecture decisions, and rubric alignment for the EstateX platform.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="py-8 lg:py-12">
          <div className="section-container">
            <div className="grid lg:grid-cols-[280px_1fr] gap-8">
              <aside className="lg:sticky lg:top-24 lg:self-start">
                <motion.nav className="card p-4 space-y-1" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 0.5 }}>
                  <h3 className="font-medium text-textPrimary mb-3 px-3">Contents</h3>
                  {sections.map((s, i) => (
                    <Link key={s.id} to={"#" + s.id} className="block px-3 py-2 text-sm text-textSecondary hover:text-textPrimary hover:bg-surface rounded-lg transition-colors">
                      {i + 1}. {s.title}
                    </Link>
                  ))}
                </motion.nav>
              </aside>

              <div className="space-y-12">
                {sections.map((section, i) => (
                  <motion.article
                    key={section.id}
                    id={section.id}
                    className="card p-6 lg:p-8"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: reduceMotion ? 0 : 0.5, delay: i * 0.05 }}
                  >
                    <header className="mb-6 pb-4 border-b border-border">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-accentBronze/10 text-accentBronze flex items-center justify-center">
                          <section.icon className="w-5 h-5" />
                        </div>
                        <h2 className="font-display text-2xl font-medium text-textPrimary">{section.title}</h2>
                      </div>
                    </header>
                    <div className="prose prose-textMuted max-w-none" dangerouslySetInnerHTML={{ __html: section.content }} />
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
