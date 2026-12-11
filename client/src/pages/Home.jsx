import { motion } from "framer-motion";
import { ArrowRight, Search, MapPin, Home as HomeIcon, Layers, Calculator, BarChart2, Sparkles, Target, Shield, Zap, GitBranch } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { Input, Select } from "../components/Input";
import { PropertyCard } from "../components/Card";
import { useReducedMotion, useIntersectionObserver } from "../utils/helpers";
import { propertyApi } from "../utils/api";
import { formatPrice } from "../utils/helpers";

const featureCards = [
  { icon: Sparkles, title: "360\u00B0 Room Tours", desc: "Immersive panoramic views with interactive room navigation and hotspot transitions." },
  { icon: GitBranch, title: "3-Property Comparison", desc: "Side-by-side matrix with valuation deltas, EMI calculations, and price/sq.ft. benchmarks." },
  { icon: Calculator, title: "Live EMI Calculator", desc: "Real-time home loan calculations with amortization schedules and affordability checks." },
  { icon: Target, title: "AI Valuation Engine", desc: "Market-aware estimates with confidence bands, comparables, and price/sq.ft. analytics." },
  { icon: Shield, title: "Verified Listings", desc: "Owner/agent verified properties with approval workflow and flagging system." },
  { icon: Zap, title: "Instant Enquiries", desc: "Direct visit scheduling and messaging with real-time status tracking." }
];

const roleCards = [
  { role: "Seeker", icon: HomeIcon, desc: "Discover, shortlist, compare, calculate EMI, schedule visits", color: "bg-blue-100 text-blue-700", path: "/discover" },
  { role: "Owner / Agent", icon: Layers, desc: "Create listings, manage enquiries, track visits, view analytics", color: "bg-amber-100 text-amber-700", path: "/dashboard" },
  { role: "Admin", icon: Shield, desc: "Moderate listings, approve/flag, platform analytics, user management", color: "bg-purple-100 text-purple-700", path: "/dashboard" }
];

export default function Home() {
  const reduceMotion = useReducedMotion();
  const [featured, setFeatured] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({ city: "", propertyType: "", listingType: "", minPrice: "", maxPrice: "", bedrooms: "" });
  const [ref1, visible1] = useIntersectionObserver();
  const [ref2, visible2] = useIntersectionObserver();
  const [ref3, visible3] = useIntersectionObserver();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => v && params.set(k, v));
    window.location.href = "/discover?" + params.toString();
  };

  useEffect(() => {
    propertyApi.getAll({ status: "approved", limit: 3 }).then(res => {
      setFeatured(res.data.properties[0] || null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center overflow-hidden" ref={ref1}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-accentBronze/5 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[url(\'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'%3E%3Cpath d=\'M0 0h100v100H0z\' fill=\'none\' stroke=\'%23E7E5E4\' stroke-width=\'0.5\'/%3E%3C/svg\')] opacity-30" />
          
          <div className="section-container relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.8 }}
              className="max-w-4xl"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface/80 border border-border text-sm text-textSecondary mb-6 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live Property Data \u2022 1,200+ Verified Listings
              </span>
              <h1 className="heading-display mb-6">Discover Your Perfect Property</h1>
              <p className="text-textSecondary text-lg mb-8 max-w-2xl">
                India\u2019s most intelligent real estate platform. Immersive 360\u00B0 tours, AI-powered valuations, 
                and seamless discovery \u2014 all in one place.
              </p>
              
              <form onSubmit={handleSearch} className="bg-white/80 backdrop-blur-md rounded-2xl border border-border p-4 shadow-xl max-w-4xl">
                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                  <div>
                    <label className="label-text">City</label>
                    <Select placeholder="Select city" value={searchParams.city} onChange={e => setSearchParams(p => ({ ...p, city: e.target.value }))} options={["Bengaluru", "Mumbai", "Delhi", "Goa", "Hyderabad", "Kolkata", "Pune", "Chennai", "Coimbatore"].map(c => ({ value: c, label: c }))} />
                  </div>
                  <div>
                    <label className="label-text">Property Type</label>
                    <Select placeholder="Type" value={searchParams.propertyType} onChange={e => setSearchParams(p => ({ ...p, propertyType: e.target.value }))} options={["Villa", "Penthouse", "Apartment", "Studio"].map(t => ({ value: t, label: t }))} />
                  </div>
                  <div>
                    <label className="label-text">Listing</label>
                    <Select placeholder="Type" value={searchParams.listingType} onChange={e => setSearchParams(p => ({ ...p, listingType: e.target.value }))} options={[{ value: "Buy", label: "Buy" }, { value: "Rent", label: "Rent" }]} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Min Price (\u20B9)" type="number" placeholder="Min" value={searchParams.minPrice} onChange={e => setSearchParams(p => ({ ...p, minPrice: e.target.value }))} />
                    <Input label="Max Price (\u20B9)" type="number" placeholder="Max" value={searchParams.maxPrice} onChange={e => setSearchParams(p => ({ ...p, maxPrice: e.target.value }))} />
                  </div>
                  <div className="flex items-end">
                    <Button type="submit" className="w-full h-10 flex items-center justify-center gap-2" size="lg">
                      <Search className="w-5 h-5" />
                      Explore
                    </Button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.2 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-textMuted animate-bounce"
          >
            <span className="text-xs font-mono">Scroll to explore</span>
            <ArrowRight className="w-6 h-6" />
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-16 lg:py-24 bg-surface/50" ref={ref2}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <h2 className="heading-section mb-4">Why Choose EstateX?</h2>
              <p className="text-textSecondary">Purpose-built tools for every stage of your property journey</p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureCards.map((card, i) => (
                <motion.article
                  key={card.title}
                  ref={i === 0 ? ref1 : i === 1 ? ref2 : ref3}
                  initial={{ opacity: 0, y: 30 }}
                  animate={visible1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: reduceMotion ? 0 : 0.5, delay: i * 0.1 }}
                  className="card p-6 h-full hover:border-accentBronze/50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-accentBronze/10 text-accentBronze flex items-center justify-center mb-4">
                    <card.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-medium text-textPrimary mb-2">{card.title}</h3>
                  <p className="text-textSecondary text-sm">{card.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Role-based Entry Points */}
        <section className="py-16 lg:py-24" ref={ref3}>
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <h2 className="heading-section mb-4">Who Are You?</h2>
              <p className="text-textSecondary">Tailored experiences for every real estate journey</p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
              {roleCards.map((card, i) => (
                <motion.article
                  key={card.role}
                  initial={{ opacity: 0, y: 30 }}
                  animate={visible2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: reduceMotion ? 0 : 0.5, delay: i * 0.1 }}
                  className="card p-6 h-full hover:border-accentBronze/50 transition-colors"
                >
                  <Link to={card.path} className="block h-full">
                    <div className="w-12 h-12 rounded-xl bg-accentBronze/10 text-accentBronze flex items-center justify-center mb-4">
                      <card.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-lg font-medium text-textPrimary mb-2">{card.role}</h3>
                    <p className="text-textSecondary text-sm mb-6">{card.desc}</p>
                    <Button variant="outline" className="w-full" size="sm">
                      Get Started <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Property */}
        <section className="py-16 lg:py-24 bg-surface/50">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
              className="mb-12"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="heading-section">Featured Listing</h2>
                  <p className="text-textSecondary">Handpicked from our verified inventory</p>
                </div>
                <Link to="/discover" className="Button variant=outline size=sm">
                  View All Properties <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </motion.div>

            {loading ? (
              <div className="card animate-pulse aspect-[4/3]" />
            ) : featured ? (
              <PropertyCard
                property={featured}
                onClick={() => window.location.href = "/property/" + featured._id}
                featured
              />
            ) : (
              <div className="card p-12 text-center">
                <MapPin className="w-12 h-12 text-textMuted mx-auto mb-4" />
                <h3 className="font-display text-xl text-textPrimary mb-2">No featured properties yet</h3>
                <p className="text-textSecondary">Add approved listings to see them here</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 lg:py-24">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
              className="card p-8 md:p-16 text-center bg-gradient-to-br from-accentBronze/10 to-transparent border-accentBronze/20"
            >
              <h2 className="heading-section mb-4">Ready to Find Your Dream Property?</h2>
              <p className="text-textSecondary text-lg mb-8 max-w-2xl mx-auto">
                Join thousands of property seekers, owners, and agents on India\u2019s most intelligent real estate platform.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/discover"><Button variant="bronze" size="lg" className="w-full sm:w-auto">Start Exploring</Button></Link>
                <Link to="/valuation"><Button variant="outline" size="lg" className="w-full sm:w-auto">Try Valuation Tool</Button></Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
