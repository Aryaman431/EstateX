import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, GitBranch, Calculator, Download, Share2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { PropertyCard } from "../components/Card";
import { Modal } from "../components/Modal";
import { useReducedMotion } from "../utils/helpers";
import { propertyApi, valuationApi } from "../utils/api";
import { formatPrice, formatPricePerSqFt, calculateEMI } from "../utils/helpers";
import { useCompare } from "../context/AppContext";
import { FALLBACK_PROPERTIES } from "../data/fallbackProperties";

const COMPARISON_ROWS = [
  { key: "images", label: "Images", type: "image" },
  { key: "title", label: "Property", type: "title" },
  { key: "city", label: "Location", type: "location" },
  { key: "propertyType", label: "Type", type: "text" },
  { key: "listingType", label: "Listing", type: "badge" },
  { key: "price", label: "Price", type: "price" },
  { key: "pricePerSqFt", label: "Price/sq.ft.", type: "pricePerSqFt" },
  { key: "areaSqFt", label: "Area", type: "area" },
  { key: "bedrooms", label: "Bedrooms", type: "beds" },
  { key: "bathrooms", label: "Bathrooms", type: "baths" },
  { key: "floor", label: "Floor", type: "text" },
  { key: "valuation", label: "Est. Valuation", type: "valuation" },
  { key: "emi", label: "Monthly EMI (20% down, 8.5%, 20yr)", type: "emi" },
  { key: "amenities", label: "Amenities", type: "amenities" },
  { key: "status", label: "Status", type: "status" }
];

export default function Compare() {
  const reduceMotion = useReducedMotion();
  const { items, remove, toggle, clear } = useCompare();
  const [valuationData, setValuationData] = useState({});
  const [loadingValuation, setLoadingValuation] = useState({});
  const [exportModal, setExportModal] = useState(false);
  const [availableProperties, setAvailableProperties] = useState(FALLBACK_PROPERTIES);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await propertyApi.getAll({ limit: 100 });
        const apiProperties = res.data.properties || [];
        const merged = [...apiProperties, ...FALLBACK_PROPERTIES.filter(
          fallback => !apiProperties.some(property => property._id === fallback._id)
        )];
        setAvailableProperties(merged);
      } catch (error) {
        console.warn("API offline, using fallback properties:", error.message);
        setAvailableProperties(FALLBACK_PROPERTIES);
      }
    };
    fetchProperties();
  }, []);

  useEffect(() => {
    const fetchValuations = async () => {
      for (const prop of items) {
        if (!valuationData[prop._id]) {
          setLoadingValuation(prev => ({ ...prev, [prop._id]: true }));
          try {
            const res = await valuationApi.estimate({
              city: prop.city,
              locality: prop.locality,
              propertyType: prop.propertyType,
              listingType: prop.listingType,
              areaSqFt: prop.areaSqFt,
              bedrooms: prop.bedrooms,
              bathrooms: prop.bathrooms,
              floor: prop.floor,
              amenities: prop.amenities
            });
            setValuationData(prev => ({ ...prev, [prop._id]: res.data }));
          } catch (e) {
            console.error("Valuation failed for", prop._id);
          } finally {
            setLoadingValuation(prev => ({ ...prev, [prop._id]: false }));
          }
        }
      }
    };
    if (items.length > 0) fetchValuations();
  }, [items, valuationData]);

  const getEMI = (prop) => {
    const val = valuationData[prop._id];
    const price = val?.estimatedPrice || prop.price;
    const loanAmount = price * 0.8;
    return calculateEMI(loanAmount, 8.5, 20);
  };

  const getValuation = (prop) => {
    const val = valuationData[prop._id];
    return val ? formatPrice(val.estimatedPrice, prop.listingType) : "—";
  };

  const getDelta = (prop, index) => {
    if (index === 0 || items.length < 2) return null;
    const val1 = valuationData[items[0]._id]?.estimatedPrice || items[0].price;
    const val2 = valuationData[prop._id]?.estimatedPrice || prop.price;
    const delta = ((val2 - val1) / val1) * 100;
    return delta;
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">
          <section className="py-20 lg:py-28">
            <div className="section-container text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.6 }}
                className="max-w-2xl mx-auto"
              >
                <div className="w-20 h-20 rounded-full bg-accentBronze/10 text-accentBronze flex items-center justify-center mx-auto mb-6">
                  <GitBranch className="w-10 h-10" />
                </div>
                <h1 className="heading-section mb-4">Compare Properties</h1>
                <p className="text-textSecondary text-lg mb-8">
                  Add up to 3 properties from Discover or Property Details to see a detailed side-by-side comparison.
                </p>
                <div className="grid sm:grid-cols-2 gap-3 text-left">
                  {availableProperties.slice(0, 6).map(property => (
                    <button
                      key={property._id}
                      type="button"
                      onClick={() => toggle(property)}
                      className="card p-4 flex items-center gap-3 text-left hover:border-accentBronze"
                    >
                      <GitBranch className="w-5 h-5 text-accentBronze flex-shrink-0" />
                      <span>
                        <span className="block font-medium text-textPrimary">{property.title}</span>
                        <span className="block text-sm text-textSecondary">{property.city}, {property.locality}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <Link to="/discover" className="inline-block mt-6"><Button variant="outline" size="lg">Browse All Properties</Button></Link>
              </motion.div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="py-8 lg:py-12 bg-surface/50">
          <div className="section-container">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.5 }}>
                <h1 className="heading-section">Property Comparison</h1>
                <p className="text-textSecondary">{items.length} propert{items.length === 1 ? "y" : "ies"} selected for comparison</p>
              </motion.div>
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={() => setExportModal(true)} disabled={items.length < 2}>
                  <Download className="w-4 h-4" /> Export
                </Button>
                <Button variant="ghost" onClick={clear}>
                  <Trash2 className="w-4 h-4" /> Clear All
                </Button>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <motion.table 
                className="w-full min-w-[800px] text-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.5 }}
              >
                <thead>
                  <tr className="border-b border-border text-left text-textMuted">
                    <th className="pb-3 pr-4 font-medium w-48">Attribute</th>
                    {items.map((prop, i) => (
                      <th key={prop._id} className="pb-3 px-4 relative">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link to={`/property/${prop._id}`} className="font-medium text-textPrimary hover:text-accentBronze line-clamp-1 max-w-xs">{prop.title}</Link>
                            <p className="text-xs text-textMuted">{prop.city}, {prop.locality}</p>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); remove(prop._id); }}
                            className="p-1 rounded hover:bg-surface text-textMuted hover:text-red-500 transition-colors"
                            aria-label="Remove from comparison"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        {i > 0 && getDelta(prop, i) !== null && (
                          <motion.div
                            className={`absolute -top-2 right-0 text-xs font-medium px-2 py-0.5 rounded ${getDelta(prop, i) > 0 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                          >
                            {getDelta(prop, i) > 0 ? "+" : ""}{getDelta(prop, i).toFixed(1)}% vs first
                          </motion.div>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.key} className="border-b border-border/50">
                      <td className="py-3 pr-4 font-medium text-textSecondary whitespace-nowrap">{row.label}</td>
                      {items.map((prop) => (
                        <motion.td key={prop._id} className="py-3 px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>
                          {renderCell(row, prop)}
                        </motion.td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </motion.table>
            </div>

            {/* Summary Cards */}
            {items.length >= 2 && (
              <motion.div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <div className="card p-4 text-center">
                  <div className="text-textMuted text-sm">Best Value (Price/sq.ft.)</div>
                  <div className="font-display text-lg font-medium text-accentBronze mt-1">
                    {items.length > 0 ? items.reduce((best, p) => {
                      const psf = (valuationData[p._id]?.estimatedPricePerSqFt || (p.areaSqFt ? p.price / p.areaSqFt : 0));
                      const bestPsf = (valuationData[best._id]?.estimatedPricePerSqFt || (best.areaSqFt ? best.price / best.areaSqFt : 0));
                      return psf < bestPsf ? p : best;
                    }).title : "—"}
                  </div>
                </div>
                <div className="card p-4 text-center">
                  <div className="text-textMuted text-sm">Lowest EMI</div>
                  <div className="font-display text-lg font-medium text-accentBronze mt-1">
                    {items.length > 0 ? items.reduce((best, p) => getEMI(p) < getEMI(best) ? p : best).title : "—"}
                  </div>
                </div>
                <div className="card p-4 text-center">
                  <div className="text-textMuted text-sm">Largest Area</div>
                  <div className="font-display text-lg font-medium text-accentBronze mt-1">
                    {items.length > 0 ? items.reduce((best, p) => p.areaSqFt > best.areaSqFt ? p : best).title : "—"}
                  </div>
                </div>
                <div className="card p-4 text-center">
                  <div className="text-textMuted text-sm">Highest Valuation</div>
                  <div className="font-display text-lg font-medium text-accentBronze mt-1">
                    {items.length > 0 ? items.reduce((best, p) => (valuationData[p._id]?.estimatedPrice || p.price) > (valuationData[best._id]?.estimatedPrice || best.price) ? p : best).title : "—"}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>
      </main>
      <Footer />

      {/* Export Modal */}
      <Modal isOpen={exportModal} onClose={() => setExportModal(false)} title="Export Comparison" size="sm">
        <div className="space-y-4">
          <p className="text-textSecondary">Export your comparison as CSV or PDF</p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="justify-center"><Download className="w-4 h-4" /> CSV</Button>
            <Button variant="bronze" className="justify-center"><Share2 className="w-4 h-4" /> PDF</Button>
          </div>
        </div>
      </Modal>
    </div>
  );

  function renderCell(row, prop) {
    const val = valuationData[prop._id];
    const loading = loadingValuation[prop._id];

    switch (row.type) {
      case "image":
        return (
          <div className="aspect-[4/3] rounded-lg overflow-hidden bg-surface">
            <img src={prop.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=400&q=80"} alt={prop.title} className="w-full h-full object-cover" />
          </div>
        );
      case "title":
        return (
          <Link to={`/property/${prop._id}`} className="font-medium text-textPrimary hover:text-accentBronze">{prop.title}</Link>
        );
      case "location":
        return <span className="text-textSecondary">{prop.city}, {prop.locality}</span>;
      case "badge":
        return <span className={`badge ${prop.listingType === "Buy" ? "badge-buy" : "badge-rent"}`}>{prop.listingType}</span>;
      case "price":
        return <span className="font-mono font-medium text-textPrimary">{formatPrice(prop.price, prop.listingType)}</span>;
      case "pricePerSqFt":
        return <span className="font-mono font-medium text-textPrimary">₹{(val?.estimatedPricePerSqFt || (prop.areaSqFt ? prop.price / prop.areaSqFt : 0)).toFixed(0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}/sq.ft.</span>;
      case "area":
        return <span className="font-mono font-medium text-textPrimary">{(prop.areaSqFt || 0).toLocaleString()} sq.ft.</span>;
      case "beds":
        return <span className="font-mono font-medium text-textPrimary">{prop.bedrooms} Beds</span>;
      case "baths":
        return <span className="font-mono font-medium text-textPrimary">{prop.bathrooms} Baths</span>;
      case "valuation":
        return loading ? <span className="text-textMuted animate-pulse">Loading...</span> : <span className="font-mono font-medium text-accentBronze">{getValuation(prop)}</span>;
      case "emi":
        return <span className="font-mono font-medium text-textPrimary">₹{getEMI(prop).toLocaleString()}/mo</span>;
      case "amenities":
        return (
          <div className="flex flex-wrap gap-1 max-w-xs">
            {prop.amenities?.slice(0, 4).map((a, i) => (
              <span key={i} className="px-2 py-0.5 text-xs bg-surfaceWhite border border-border rounded text-textMuted">{a}</span>
            ))}
            {prop.amenities?.length > 4 && <span className="px-2 py-0.5 text-xs text-textMuted">+{prop.amenities.length - 4} more</span>}
          </div>
        );
      case "status":
        return <span className={`badge ${prop.status === "approved" ? "badge-approved" : prop.status === "pending" ? "badge-pending" : "badge-flagged"}`}>{prop.status}</span>;
      default:
        return <span className="text-textSecondary">{prop[row.key] || "—"}</span>;
    }
  }
}
