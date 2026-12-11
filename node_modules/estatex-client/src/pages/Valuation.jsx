import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calculator, TrendingUp, Target, BarChart2, Home, MapPin, Layers, DollarSign, AlertCircle, CheckCircle } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { Input, Select, Textarea } from "../components/Input";
import { Modal } from "../components/Modal";
import { useReducedMotion } from "../utils/helpers";
import { valuationApi } from "../utils/api";
import { formatPrice } from "../utils/helpers";

const PROPERTY_TYPES = ["Villa", "Penthouse", "Apartment", "Studio"];
const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Goa", "Hyderabad", "Kolkata", "Pune", "Chennai", "Coimbatore"];
const AMENITIES = ["Pool", "Gym", "Security", "Parking", "Garden", "Balcony", "Smart Home", "Concierge", "EV Charging", "Solar Panels"];

export default function Valuation() {
  const reduceMotion = useReducedMotion();
  const [formData, setFormData] = useState({
    city: "", locality: "", propertyType: "Apartment", listingType: "Buy",
    areaSqFt: 1500, bedrooms: 2, bathrooms: 2, floor: 5, amenities: []
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("estatex_valuation_history") || "[]"); } catch { return []; }
  });
  const [showHistory, setShowHistory] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData(prev => ({
        ...prev,
        amenities: checked ? [...prev.amenities, value] : prev.amenities.filter(a => a !== value)
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: type === "number" ? Number(value) : value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await valuationApi.estimate(formData);
      setResult(res.data);
      setHistory(prev => {
        const next = [{ ...formData, result: res.data, timestamp: Date.now() }, ...prev.slice(0, 9)];
        localStorage.setItem("estatex_valuation_history", JSON.stringify(next));
        return next;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ city: "", locality: "", propertyType: "Apartment", listingType: "Buy", areaSqFt: 1500, bedrooms: 2, bathrooms: 2, floor: 5, amenities: [] });
    setResult(null);
    setError("");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="py-12 lg:py-16">
          <div className="section-container">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Form */}
              <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.6 }}>
                <div className="card p-6 lg:p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="font-display text-2xl font-medium text-textPrimary">Property Valuation</h1>
                      <p className="text-textSecondary mt-1">Get AI-powered market estimates with confidence bands and comparable benchmarks</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)}>
                      <BarChart2 className="w-4 h-4" /> History
                    </Button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2"><AlertCircle className="w-5 h-5" /><span>{error}</span></div>}

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Select name="city" label="City *" placeholder="Select city" value={formData.city} onChange={handleChange} options={CITIES.map(c => ({ value: c, label: c }))} required />
                      <Input name="locality" label="Locality *" placeholder="e.g., Whitefield" value={formData.locality} onChange={handleChange} required />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Select name="propertyType" label="Property Type *" value={formData.propertyType} onChange={handleChange} options={PROPERTY_TYPES.map(t => ({ value: t, label: t }))} required />
                      <Select name="listingType" label="Listing Type *" value={formData.listingType} onChange={handleChange} options={[{ value: "Buy", label: "Buy" }, { value: "Rent", label: "Rent" }]} required />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input name="areaSqFt" label="Area (sq.ft.) *" type="number" min="100" max="50000" value={formData.areaSqFt} onChange={handleChange} required />
                      <Input name="floor" label="Floor" type="number" min="0" max="100" value={formData.floor} onChange={handleChange} />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input name="bedrooms" label="Bedrooms *" type="number" min="0" max="10" value={formData.bedrooms} onChange={handleChange} required />
                      <Input name="bathrooms" label="Bathrooms *" type="number" min="0" max="10" value={formData.bathrooms} onChange={handleChange} required />
                    </div>

                    <div>
                      <label className="label-text">Amenities</label>
                      <div className="flex flex-wrap gap-2">
                        {AMENITIES.map(a => (
                          <label key={a} className="inline-flex items-center gap-2 px-3 py-1.5 bg-surfaceWhite border border-border rounded-full text-sm cursor-pointer hover:bg-surface transition-colors">
                            <input type="checkbox" name="amenities" value={a} checked={formData.amenities.includes(a)} onChange={handleChange} className="w-4 h-4 rounded border-border text-accentBronze focus:ring-2 focus:ring-accentBronze" />
                            {a}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-border">
                      <Button type="submit" variant="bronze" size="lg" className="flex-1" loading={loading}>
                        <Calculator className="w-5 h-5" /> Estimate Value
                      </Button>
                      <Button type="button" variant="outline" onClick={resetForm}>Reset</Button>
                    </div>
                  </form>
                </div>

                {/* History */}
                {showHistory && history.length > 0 && (
                  <motion.div className="mt-6" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                    <div className="card p-6">
                      <h3 className="font-medium text-textPrimary mb-4">Recent Valuations</h3>
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {history.map((h, i) => (
                          <motion.div key={i} className="p-3 bg-surface rounded-lg flex items-center justify-between gap-4" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-textPrimary truncate">{h.city}, {h.locality} • {h.propertyType}</p>
                              <p className="text-sm text-textMuted">{h.areaSqFt} sq.ft. • {h.bedrooms}B/{h.bathrooms}B • {h.listingType}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-mono font-medium text-accentBronze">{formatPrice(h.result?.estimatedPrice || 0, h.listingType)}</p>
                              <p className="text-xs text-textMuted">Confidence: {h.result?.confidence}%</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* Result */}
              <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? 0 : 0.6, delay: 0.2 }}>
                <div className="sticky top-24 space-y-6">
                  {result ? (
                    <>
                      <div className="card p-6 space-y-4">
                        <div className="text-center">
                          <div className="w-16 h-16 rounded-full bg-accentBronze/10 text-accentBronze flex items-center justify-center mx-auto mb-4">
                            <Target className="w-8 h-8" />
                          </div>
                          <h2 className="font-display text-xl font-medium text-textPrimary">Estimated Value</h2>
                          <div className="price-text-lg font-display text-accentBronze">{formatPrice(result.estimatedPrice, formData.listingType)}</div>
                          <div className="text-textMuted font-mono">₹{result.estimatedPricePerSqFt.toLocaleString()}/sq.ft.</div>
                        </div>

                        <div className="p-4 bg-surface rounded-xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-textSecondary">Confidence Level</span>
                            <span className="font-mono font-medium text-textPrimary">{result.confidence}%</span>
                          </div>
                          <div className="h-2 bg-border rounded-full overflow-hidden">
                            <motion.div className="h-full bg-accentBronze rounded-full" initial={{ width: 0 }} animate={{ width: `${result.confidence}%` }} transition={{ duration: reduceMotion ? 0 : 1, delay: 0.3 }} />
                          </div>
                        </div>

                        <div className="border-t border-border pt-4 space-y-3">
                          <div className="flex items-center justify-between p-3 bg-surface rounded-lg">
                            <div className="flex items-center gap-3"><DollarSign className="w-5 h-5 text-textMuted" /><span className="text-textSecondary">Price Range</span></div>
                            <span className="font-mono font-medium text-textPrimary">{formatPrice(result.priceRange.min, formData.listingType)} – {formatPrice(result.priceRange.max, formData.listingType)}</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-surface rounded-lg">
                            <div className="flex items-center gap-3"><TrendingUp className="w-5 h-5 text-textMuted" /><span className="text-textSecondary">Comparables Found</span></div>
                            <span className="font-mono font-medium text-textPrimary">{result.comparableCount}</span>
                          </div>
                        </div>
                      </div>

                      {/* Factors Breakdown */}
                      <div className="card p-6">
                        <h3 className="font-medium text-textPrimary mb-4 flex items-center gap-2"><BarChart2 className="w-5 h-5 text-accentBronze" /> Valuation Factors</h3>
                        <div className="space-y-3">
                          {Object.entries(result.factors).map(([key, value]) => (
                            <motion.div key={key} className="flex items-center justify-between p-3 bg-surface rounded-lg" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }}>
                              <span className="text-textSecondary text-sm">{key.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}</span>
                              <span className="font-mono font-medium text-textPrimary">{typeof value === "number" ? value.toFixed(2) : value}x</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Comparables */}
                      {result.comparableBenchmark?.length > 0 && (
                        <div className="card p-6">
                          <h3 className="font-medium text-textPrimary mb-4 flex items-center gap-2"><Home className="w-5 h-5 text-accentBronze" /> Comparable Benchmarks</h3>
                          <div className="space-y-3">
                            {result.comparableBenchmark.map((comp, i) => (
                              <motion.div key={i} className="p-3 bg-surface rounded-lg flex items-center justify-between gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                <div>
                                  <p className="font-medium text-textPrimary">{comp.title}</p>
                                  <p className="text-sm text-textMuted">{comp.city}, {comp.locality}</p>
                                </div>
                                <div className="text-right">
                                  <p className="font-mono font-medium text-textPrimary">{formatPrice(comp.price, "Buy")}</p>
                                  <p className="text-xs text-textMuted">₹{comp.pricePerSqFt.toLocaleString()}/sq.ft.</p>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="card p-8 text-center">
                      <div className="w-20 h-20 rounded-full bg-surface mx-auto mb-6 flex items-center justify-center">
                        <Calculator className="w-10 h-10 text-textMuted" />
                      </div>
                      <h3 className="font-display text-xl font-medium text-textPrimary mb-2">Ready to Estimate</h3>
                      <p className="text-textSecondary mb-6">Fill in the property details to get an AI-powered valuation with confidence bands and comparable benchmarks.</p>
                      <div className="space-y-3 text-left">
                        {[
                          { icon: Target, text: "Market-aware pricing engine" },
                          { icon: CheckCircle, text: "Confidence bands (60-95%)" },
                          { icon: BarChart2, text: "Comparable property benchmarks" },
                          { icon: TrendingUp, text: "Factor breakdown analysis" }
                        ].map((item, i) => (
                          <motion.div key={i} className="flex items-center gap-3 text-textSecondary" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }}>
                            <item.icon className="w-5 h-5 text-accentBronze flex-shrink-0" />
                            <span>{item.text}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
