import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, X, MapPin, ChevronLeft, ChevronRight, Grid, Map, GitBranch } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { Input, Select, Checkbox } from "../components/Input";
import { PropertyCard } from "../components/Card";
import { Modal } from "../components/Modal";
import { useReducedMotion, useIntersectionObserver } from "../utils/helpers";
import { propertyApi } from "../utils/api";
import { formatPrice } from "../utils/helpers";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Goa", "Hyderabad", "Kolkata", "Pune", "Chennai", "Coimbatore"];
const PROPERTY_TYPES = ["Villa", "Penthouse", "Apartment", "Studio"];
const AMENITIES = ["Pool", "Gym", "Security", "Parking", "Garden", "Balcony", "Smart Home", "Concierge"];

const FALLBACK_PROPERTIES = [
  {
    _id: "fb1",
    title: "Surya Villa - Heritage Estate",
    city: "Bengaluru",
    locality: "Whitefield",
    address: "12 Palm Grove Road, Whitefield, Bengaluru 560066",
    price: 45000000,
    areaSqFt: 6200,
    bedrooms: 5,
    bathrooms: 4,
    propertyType: "Villa",
    listingType: "Buy",
    images: ["https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=1200&q=80"],
    status: "approved"
  },
  {
    _id: "fb2",
    title: "Narayana Greens - Gated Community",
    city: "Bengaluru",
    locality: "Sarjapur Road",
    address: "45 Sarjapur Road, Bengaluru 560035",
    price: 12000000,
    areaSqFt: 1800,
    bedrooms: 2,
    bathrooms: 2,
    propertyType: "Apartment",
    listingType: "Buy",
    images: ["https://images.unsplash.com/photo-1527164703542-486798d1baa5?w=1200&q=80"],
    status: "approved"
  },
  {
    _id: "fb3",
    title: "Whitefield Tech Villa - Smart Home",
    city: "Bengaluru",
    locality: "Whitefield",
    address: "101 Whitefield Cross, Bengaluru 560066",
    price: 65000000,
    areaSqFt: 4500,
    bedrooms: 4,
    bathrooms: 3,
    propertyType: "Villa",
    listingType: "Buy",
    images: ["https://images.unsplash.com/photo-1600210445026-9c9d6b01037e?w=1200&q=80"],
    status: "approved"
  },
  {
    _id: "fb4",
    title: "Koramangala 3BHK Serviced Apartment",
    city: "Bengaluru",
    locality: "Koramangala",
    address: "22 8th Main Road, Koramangala, Bengaluru 560034",
    price: 85000,
    areaSqFt: 1500,
    bedrooms: 3,
    bathrooms: 2,
    propertyType: "Apartment",
    listingType: "Rent",
    images: ["https://images.unsplash.com/photo-1582541407488-8d0d0e5bfb0e?w=1200&q=80"],
    status: "approved"
  },
  {
    _id: "fb5",
    title: "Electronic City Luxury Villa",
    city: "Bengaluru",
    locality: "Electronic City",
    address: "78 Outer Ring Road, Bengaluru 560100",
    price: 95000000,
    areaSqFt: 7200,
    bedrooms: 5,
    bathrooms: 5,
    propertyType: "Villa",
    listingType: "Buy",
    images: ["https://images.unsplash.com/photo-1600601841120-3a93630461de?w=1200&q=80"],
    status: "approved"
  },
  {
    _id: "fb6",
    title: "Azure Penthouse - Sky Residence",
    city: "Mumbai",
    locality: "Bandra West",
    address: "45 Mount Mary Road, Bandra West, Mumbai 400050",
    price: 85000000,
    areaSqFt: 4800,
    bedrooms: 4,
    bathrooms: 3,
    propertyType: "Penthouse",
    listingType: "Buy",
    images: ["https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80"],
    status: "approved"
  }
];

export default function Discover() {
  const reduceMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [mapCenter, setMapCenter] = useState({ lat: 12.9716, lng: 77.5946 });

  const initialFilters = useMemo(() => ({
    search: searchParams.get("search") || "",
    city: searchParams.get("city") || "",
    propertyType: searchParams.get("propertyType") || "",
    listingType: searchParams.get("listingType") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    amenities: searchParams.getAll("amenities"),
    status: "approved"
  }), [searchParams]);

  const [filters, setFilters] = useState(initialFilters);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 12, status: "approved" };
      Object.keys(params).forEach(key => params[key] === "" && delete params[key]);
      if (params.amenities) params.amenities = params.amenities.join(",");
      const res = await propertyApi.getAll(params);
      setProperties(res.data.properties);
      setTotal(res.data.pagination.total);
    } catch (error) {
      console.warn("API offline, falling back to mock properties:", error.message);
      // Fallback filter
      let filtered = FALLBACK_PROPERTIES;
      if (filters.city) filtered = filtered.filter(p => p.city.toLowerCase().includes(filters.city.toLowerCase()));
      if (filters.propertyType) filtered = filtered.filter(p => p.propertyType === filters.propertyType);
      if (filters.listingType) filtered = filtered.filter(p => p.listingType === filters.listingType);
      if (filters.minPrice) filtered = filtered.filter(p => p.price >= Number(filters.minPrice));
      if (filters.maxPrice) filtered = filtered.filter(p => p.price <= Number(filters.maxPrice));
      if (filters.bedrooms) filtered = filtered.filter(p => p.bedrooms >= Number(filters.bedrooms));
      setProperties(filtered);
      setTotal(filtered.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, [filters, page]);

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach(val => params.append(k, val));
      else if (v) params.set(k, v);
    });
    params.set("page", "1");
    setSearchParams(params);
    setPage(1);
    setFiltersOpen(false);
  };

  const clearFilters = () => {
    const cleared = { search: "", city: "", propertyType: "", listingType: "", minPrice: "", maxPrice: "", bedrooms: "", amenities: [], status: "approved" };
    setFilters(cleared);
    setSearchParams({});
    setPage(1);
  };

  const hasActiveFilters = Object.values(filters).some(v => Array.isArray(v) ? v.length > 0 : v !== "");

  const toggleCompare = (property) => {
    setSelectedForCompare(prev => {
      const exists = prev.some(p => p._id === property._id);
      if (exists) return prev.filter(p => p._id !== property._id);
      if (prev.length >= 3) return [...prev.slice(1), property];
      return [...prev, property];
    });
  };

  const isInCompare = (id) => selectedForCompare.some(p => p._id === id);

  const renderPagination = () => {
    if (total <= 12 || loading) return null;
    return (
      <div className="flex items-center justify-center gap-2 mt-8">
        <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="px-4 text-textSecondary">Page {page} of {Math.ceil(total / 12)}</span>
        <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(Math.ceil(total / 12), p + 1))} disabled={page >= Math.ceil(total / 12)}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16 lg:pt-20">
        <section className="py-12 lg:py-16 bg-surface/50">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6 }}
              className="max-w-3xl"
            >
              <h1 className="heading-section mb-2">Discover Properties</h1>
              <p className="text-textSecondary">Explore {total} verified listings across India with intelligent filters</p>
            </motion.div>
          </div>
        </section>

        <section className="py-8 lg:py-12">
          <div className="section-container">
            <div className="flex flex-col lg:flex-row gap-8">
              <aside className="lg:w-64 flex-shrink-0">
                <div className="sticky top-24 space-y-6">
                  <Button 
                    variant="outline" 
                    className="lg:hidden w-full justify-between" 
                    onClick={() => setFiltersOpen(!filtersOpen)}
                  >
                    <Filter className="w-4 h-4" />
                    <span>Filters {hasActiveFilters && <span className="badge badge-buy ml-2">{Object.values(filters).flat().filter(Boolean).length}</span>}</span>
                    <X className="w-4 h-4" />
                  </Button>

                  <AnimatePresence>
                    {(filtersOpen || window.innerWidth >= 1024) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.3 }}
                        className="lg:hidden overflow-hidden"
                      >
                        <div className="space-y-6 pr-4 overflow-y-auto max-h-[60vh]">{renderFilters()}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="hidden lg:block space-y-6 pr-4 overflow-y-auto max-h-[70vh]">
                    {renderFilters()}
                  </div>
                </div>
              </aside>

              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-textSecondary">{total} properties found</span>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        <X className="w-4 h-4" /> Clear all
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant={viewMode === "grid" ? "primary" : "outline"} size="sm" onClick={() => setViewMode("grid")} aria-label="Grid view"><Grid className="w-4 h-4" /></Button>
                    <Button variant={viewMode === "map" ? "primary" : "outline"} size="sm" onClick={() => setViewMode("map")} aria-label="Map view"><Map className="w-4 h-4" /></Button>
                  </div>
                </div>

                {viewMode === "grid" ? (
                  <>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={page}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: reduceMotion ? 0 : 0.3 }}
                        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                      >
                        {loading ? Array(6).fill(0).map((_, i) => (
                          <div key={i} className="card animate-pulse aspect-[4/3]" />
                        )) : properties.length === 0 ? (
                          <div className="col-span-full text-center py-16">
                            <MapPin className="w-12 h-12 text-textMuted mx-auto mb-4" />
                            <h3 className="font-display text-xl text-textPrimary mb-2">No properties found</h3>
                            <p className="text-textSecondary mb-4">Try adjusting your filters or search criteria</p>
                            <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
                          </div>
                        ) : (
                          properties.map((prop, i) => (
                            <motion.div
                              key={prop._id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: reduceMotion ? 0 : 0.4, delay: i * 0.05 }}
                            >
                              <PropertyCard
                                property={prop}
                                onClick={() => window.location.href = `/property/${prop._id}`}
                                compareAction={toggleCompare}
                                isInCompare={isInCompare(prop._id)}
                              />
                            </motion.div>
                          ))
                        )}
                      </motion.div>
                    </AnimatePresence>
                    {renderPagination()}
                  </>
                ) : (
                  <div className="aspect-video bg-surface rounded-2xl border border-border relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center p-8">
                        <MapPin className="w-12 h-12 text-textMuted mx-auto mb-4" />
                        <h3 className="font-display text-xl text-textPrimary mb-2">Interactive Map</h3>
                        <p className="text-textSecondary">Map view with price pins synced to listings</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      
      <Modal
        isOpen={compareModalOpen || selectedForCompare.length > 0}
        onClose={() => { setCompareModalOpen(false); setSelectedForCompare([]); }}
        title="Compare Properties"
        size="xl"
      >
        {selectedForCompare.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-surface mx-auto mb-4 flex items-center justify-center">
              <GitBranch className="w-8 h-8 text-textMuted" />
            </div>
            <h3 className="font-display text-lg text-textPrimary mb-2">No properties to compare</h3>
            <p className="text-textSecondary">Select up to 3 properties from the listings to compare side-by-side</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-textMuted">
                  <th className="pb-3 font-medium"></th>
                  {selectedForCompare.map(p => (
                    <th key={p._id} className="pb-3 px-2">
                      <Link to={`/property/${p._id}`} className="font-medium text-textPrimary hover:text-accentBronze">{p.title}</Link>
                      <p className="text-xs text-textMuted">{p.city}, {p.locality}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { key: "price", label: "Price", format: (v, p) => formatPrice(v, p.listingType) },
                  { key: "areaSqFt", label: "Area", format: (v) => `${v.toLocaleString()} sq.ft.` },
                  { key: "bedrooms", label: "Bedrooms", format: (v) => `${v} Beds` },
                  { key: "bathrooms", label: "Bathrooms", format: (v) => `${v} Baths` },
                  { key: "propertyType", label: "Type", format: (v) => v },
                  { key: "listingType", label: "Listing", format: (v) => v }
                ].map(row => (
                  <tr key={row.key} className="border-b border-border/50">
                    <td className="py-3 font-medium text-textSecondary">{row.label}</td>
                    {selectedForCompare.map(p => (
                      <td key={p._id} className="py-3 px-2 font-mono text-textPrimary">{row.format(p[row.key], p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-border">
          <Button variant="outline" onClick={() => { setCompareModalOpen(false); setSelectedForCompare([]); }}>Close</Button>
          {selectedForCompare.length > 1 && (
            <Link to="/compare"><Button variant="bronze">View Full Comparison \u2192</Button></Link>
          )}
        </div>
      </Modal>
    </div>
  );

  function renderFilters() {
    return (
      <>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Search</h4>
          <Input placeholder="Keywords..." value={filters.search} onChange={(e) => handleFilterChange("search", e.target.value)} />
        </div>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Location</h4>
          <Select placeholder="City" value={filters.city} onChange={(e) => handleFilterChange("city", e.target.value)} options={CITIES.map(c => ({ value: c, label: c }))} />
        </div>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Property Type</h4>
          <Select placeholder="Type" value={filters.propertyType} onChange={(e) => handleFilterChange("propertyType", e.target.value)} options={PROPERTY_TYPES.map(t => ({ value: t, label: t }))} />
        </div>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Listing Type</h4>
          <Select placeholder="Type" value={filters.listingType} onChange={(e) => handleFilterChange("listingType", e.target.value)} options={[{ value: "Buy", label: "Buy" }, { value: "Rent", label: "Rent" }]} />
        </div>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Price Range</h4>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" placeholder="Min (\u20B9)" value={filters.minPrice} onChange={(e) => handleFilterChange("minPrice", e.target.value)} />
            <Input type="number" placeholder="Max (\u20B9)" value={filters.maxPrice} onChange={(e) => handleFilterChange("maxPrice", e.target.value)} />
          </div>
        </div>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Bedrooms</h4>
          <Select placeholder="Min Beds" value={filters.bedrooms} onChange={(e) => handleFilterChange("bedrooms", e.target.value)} options={[{ value: "1", label: "1+" }, { value: "2", label: "2+" }, { value: "3", label: "3+" }, { value: "4", label: "4+" }]} />
        </div>
        <div>
          <h4 className="font-medium text-textPrimary mb-3">Amenities</h4>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map(a => (
              <Checkbox
                key={a}
                label={a}
                id={`amenity-${a}`}
                checked={filters.amenities.includes(a)}
                onChange={(e) => handleFilterChange("amenities", e.target.checked ? [...filters.amenities, a] : filters.amenities.filter(x => x !== a))}
              />
            ))}
          </div>
        </div>
        <div className="flex gap-2 pt-4 border-t border-border">
          <Button variant="outline" className="flex-1" onClick={clearFilters}>Clear</Button>
          <Button variant="bronze" className="flex-1" onClick={applyFilters}>Apply</Button>
        </div>
      </>
    );
  }
}
