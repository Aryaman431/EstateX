import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, MapPin, Heart, GitBranch, Share2, Bed, Bath, Square, Calculator, Calendar, Mail, Phone, ArrowRight, X, Home, Layers, Shield } from "lucide-react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { Input, Textarea } from "../components/Input";
import { ImageGallery } from "../components/Image";
import { Modal, ConfirmDialog } from "../components/Modal";
import { useReducedMotion, useIntersectionObserver } from "../utils/helpers";
import { propertyApi, enquiryApi } from "../utils/api";
import { formatPrice, formatPricePerSqFt, calculateEMI } from "../utils/helpers";
import { useCompare, useFavorites } from "../context/AppContext";
import { FALLBACK_PROPERTIES } from "../data/fallbackProperties";

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { toggle: toggleCompare, isInCompare } = useCompare();
  const { toggle: toggleFavorite, isFavorite } = useFavorites();
  
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [tourRoom, setTourRoom] = useState(0);
  const [tourYaw, setTourYaw] = useState(0);
  const [tourPitch, setTourPitch] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [enquiryModal, setEnquiryModal] = useState(false);
  const [enquiryType, setEnquiryType] = useState("enquiry");
  const [visitDate, setVisitDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [emiModal, setEmiModal] = useState(false);
  const [emiParams, setEmiParams] = useState({ principal: 0, rate: 8.5, years: 20, downPayment: 20 });
  const [emiResult, setEmiResult] = useState(null);
  const [ref, visible] = useIntersectionObserver();

  const tourContainerRef = useRef(null);

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await propertyApi.getById(id);
        if (res.data && (res.data._id || res.data.id || res.data.title)) {
          setProperty(res.data);
          if (res.data.tour360Scenes?.length) setTourRoom(0);
        } else {
          const fromList = await propertyApi.getAll({limit:100}).then(r=>r.data.properties?.find(p=>p._id===id||p.id===id));
          const fallbackProperty = fromList || FALLBACK_PROPERTIES.find(property => property._id === id);
          if (fallbackProperty) {
            setProperty(fallbackProperty);
          } else {
            setError("Property not found");
          }
        }
      } catch (err) {
        const fromList = await propertyApi.getAll({limit:100}).then(r=>r.data.properties?.find(p=>p._id===id||p.id===id));const fallbackProperty = fromList || FALLBACK_PROPERTIES.find(property => property._id === id);
        if (fallbackProperty) {
          setProperty(fallbackProperty);
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const handleTourDrag = (e) => {
    if (!isDragging) return;
    const deltaX = (e.clientX || e.touches?.[0]?.clientX) - dragStart.x;
    const deltaY = (e.clientY || e.touches?.[0]?.clientY) - dragStart.y;
    setTourYaw(prev => prev - deltaX * 0.5);
    setTourPitch(prev => Math.max(-80, Math.min(80, prev + deltaY * 0.5)));
    setDragStart({ x: e.clientX || e.touches?.[0]?.clientX, y: e.clientY || e.touches?.[0]?.clientY });
  };

  const handleTourMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX || e.touches?.[0]?.clientX, y: e.clientY || e.touches?.[0]?.clientY });
    e.preventDefault();
  };

  const handleTourMouseUp = () => setIsDragging(false);

  const calculateEMIHandler = () => {
    const loanAmount = emiParams.principal * (1 - emiParams.downPayment / 100);
    const emi = calculateEMI(loanAmount, emiParams.rate, emiParams.years);
    const totalPayment = emi * emiParams.years * 12;
    const totalInterest = totalPayment - loanAmount;
    setEmiResult({ emi, loanAmount, totalPayment, totalInterest });
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const formData = new FormData(e.target);
      await enquiryApi.create({
        propertyId: id,
        senderName: formData.get("senderName"),
        senderEmail: formData.get("senderEmail"),
        message: formData.get("message"),
        type: enquiryType,
        visitDate: enquiryType === "visit" ? formData.get("visitDate") : undefined
      });
      setSubmitSuccess(true);
      setTimeout(() => { setEnquiryModal(false); setSubmitSuccess(false); }, 2000);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16"><div className="section-container py-20"><div className="grid lg:grid-cols-3 gap-8"><div className="col-span-2 animate-pulse bg-surface rounded-2xl aspect-[4/3]" /><div className="space-y-6"><div className="animate-pulse h-32 bg-surface rounded-xl" /><div className="animate-pulse h-32 bg-surface rounded-xl" /><div className="animate-pulse h-32 bg-surface rounded-xl" /></div></div></div></main>
      <Footer />
    </div>
  );

  const notFoundScreen = (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16"><div className="section-container py-20 text-center"><h1 className="heading-section mb-4">Property Not Found</h1><p className="text-textSecondary mb-6">{error || "Property not found"}</p><Link to="/discover"><Button variant="bronze"><ChevronLeft className="w-4 h-4" /> Back to Discover</Button></Link></div></main>
      <Footer />
    </div>
  );

  if (error) return notFoundScreen;

  if (!property) return notFoundScreen;

  const pricePerSqFt = property.areaSqFt ? Math.round(property.price / property.areaSqFt) : 0;
  const currentScene = property.tour360Scenes?.[tourRoom];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        {/* Image Gallery */}
        <section className="relative">
          <div className="aspect-[16/9] lg:aspect-[2/1] overflow-hidden">
            <ImageGallery 
              images={property.images?.length ? property.images : ["https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=1600&q=80"]}
              currentIndex={imageIndex}
              onIndexChange={setImageIndex}
              className="w-full h-full"
            />
            {property.images?.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {property.images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setImageIndex(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === imageIndex ? "bg-white w-8" : "bg-white/50 hover:bg-white"}`}
                    aria-label={`Image ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2 z-10">
            <span className={`badge px-3 py-1 ${property.listingType === "Buy" ? "badge-buy" : "badge-rent"}`}>{property.listingType}</span>
            <span className={`badge px-3 py-1 ${property.status === "approved" ? "badge-approved" : property.status === "pending" ? "badge-pending" : "badge-flagged"}`}>{property.status}</span>
          </div>

          {/* Actions */}
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <Button variant="ghost" size="icon" onClick={() => toggleFavorite(property)} aria-label={isFavorite(property._id) ? "Remove from favorites" : "Add to favorites"}>
              <Heart className={`w-5 h-5 ${isFavorite(property._id) ? "fill-current text-red-500" : ""}`} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => toggleCompare(property)} aria-label={isInCompare(property._id) ? "Remove from compare" : "Add to compare"}>
              <GitBranch className={`w-5 h-5 ${isInCompare(property._id) ? "text-accentBronze" : ""}`} />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Share">
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </section>

        {/* Details */}
        <section className="py-8 lg:py-12">
          <div className="section-container">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <div className="flex items-center gap-2 text-textMuted mb-3">
                    <MapPin className="w-4 h-4" />
                    <span>{property.city}, {property.locality}</span>
                    <span className="mx-2">•</span>
                    <span>{property.address}</span>
                  </div>
                  <motion.h1 className="heading-display animate-float-in">{property.title}</motion.h1>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-surface rounded-xl">
                  <div className="text-center">
                    <div className="price-text-lg">{formatPrice(property.price, property.listingType)}</div>
                    <div className="text-sm text-textMuted">Total Price</div>
                  </div>
                  <div className="text-center border-l border-border">
                    <div className="price-text font-mono">₹{pricePerSqFt.toLocaleString()}</div>
                    <div className="text-sm text-textMuted">Per Sq. Ft.</div>
                  </div>
                  <div className="text-center border-l border-border">
                    <div className="font-display text-2xl font-medium text-textPrimary">{(property.areaSqFt || 0).toLocaleString()}</div>
                    <div className="text-sm text-textMuted">Sq. Ft.</div>
                  </div>
                  <div className="text-center border-l border-border">
                    <div className="font-display text-2xl font-medium text-textPrimary">{property.bedrooms}B / {property.bathrooms}B</div>
                    <div className="text-sm text-textMuted">Beds / Baths</div>
                  </div>
                </div>

                {/* 360° Tour */}
                {property.tour360Scenes?.length > 0 && (
                  <motion.section ref={ref} className="space-y-4" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}>
                    <h2 className="font-display text-2xl font-medium text-textPrimary flex items-center gap-2">
                      <Layers className="w-6 h-6 text-accentBronze" />
                      360° Room Tour
                    </h2>
                    <div className="relative aspect-[16/9] bg-black rounded-xl overflow-hidden">
                      {currentScene && (
                        <div 
                          ref={tourContainerRef}
                          className="w-full h-full relative touch-pan-x touch-pan-y"
                          onMouseDown={handleTourMouseDown}
                          onMouseMove={handleTourDrag}
                          onMouseUp={handleTourMouseUp}
                          onMouseLeave={handleTourMouseUp}
                          onTouchStart={handleTourMouseDown}
                          onTouchMove={handleTourDrag}
                          onTouchEnd={handleTourMouseUp}
                        >
                          <img
                            src={currentScene.imageUrl}
                            alt={`360 view of ${currentScene.room}`}
                            className="w-full h-full object-cover"
                            style={{
                              transform: `rotateY(${tourYaw}deg) rotateX(${-tourPitch}deg)`,
                              transition: isDragging ? "none" : "transform 0.1s ease-out"
                            }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=800&q=80";
                            }}
                          />
                          {currentScene.hotspots?.map((hotspot, i) => (
                            <motion.button
                              key={i}
                              className="absolute w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                              style={{
                                left: `calc(50% + ${Math.sin(hotspot.yaw * Math.PI / 180) * 150}px)`,
                                top: `calc(50% + ${Math.sin(hotspot.pitch * Math.PI / 180) * 100}px)`
                              }}
                              whileHover={{ scale: 1.2 }}
                              onClick={() => hotspot.targetRoom && setTourRoom(property.tour360Scenes.findIndex(s => s.room === hotspot.targetRoom))}
                              aria-label={`Go to ${hotspot.label || hotspot.targetRoom}`}
                            >
                              <ArrowRight className="w-5 h-5 text-textPrimary" />
                            </motion.button>
                          ))}
                        </div>
                      )}
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                          {property.tour360Scenes.map((scene, i) => (
                            <button
                              key={scene.room}
                              onClick={() => { setTourRoom(i); setTourYaw(0); setTourPitch(0); }}
                              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                i === tourRoom ? "bg-accentSlate text-white" : "bg-white/90 text-textSecondary hover:bg-white"
                              }`}
                            >
                              {scene.room}
                            </button>
                          ))}
                        </div>
                        <div className="text-xs text-white/80 bg-black/50 px-3 py-1 rounded-full">
                          Drag to explore • Click hotspots to navigate
                        </div>
                      </div>
                    </div>
                  </motion.section>
                )}

                {/* Description & Amenities */}
                <motion.section className="space-y-4" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}>
                  <h2 className="font-display text-2xl font-medium text-textPrimary">About This Property</h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="font-medium text-textPrimary">Property Details</h3>
                      <dl className="space-y-2 text-textSecondary">
                        <div className="flex justify-between"><dt>Property Type</dt><dd className="font-medium">{property.propertyType}</dd></div>
                        <div className="flex justify-between"><dt>Listing Type</dt><dd className="font-medium">{property.listingType}</dd></div>
                        <div className="flex justify-between"><dt>Floor</dt><dd className="font-medium">{property.floor}</dd></div>
                        <div className="flex justify-between"><dt>Status</dt><dd className="font-medium capitalize">{property.status}</dd></div>
                      </dl>
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-medium text-textPrimary">Amenities</h3>
                      <div className="flex flex-wrap gap-2">
                        {property.amenities?.map((a, i) => (
                          <span key={i} className="px-3 py-1 bg-surfaceWhite border border-border rounded-full text-sm text-textSecondary">{a}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.section>
              </div>

              {/* Sidebar - Actions & EMI */}
              <div className="space-y-6">
                <motion.aside 
                  className="sticky top-24 space-y-6"
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                >
                  {/* Price Card */}
                  <div className="card p-6 space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-textSecondary">Price</span>
                      <span className={`badge ${property.listingType === "Buy" ? "badge-buy" : "badge-rent"}`}>{property.listingType}</span>
                    </div>
                    <div className="price-text-lg font-display">{formatPrice(property.price, property.listingType)}</div>
                    <div className="text-textMuted font-mono">{formatPricePerSqFt(property.price, property.areaSqFt)}</div>
                    <div className="pt-4 border-t border-border flex items-center justify-between">
                      <span className="text-textSecondary">Down Payment (20%)</span>
                      <span className="font-mono font-medium">{formatPrice(property.price * 0.2, "Buy")}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button variant="bronze" className="w-full justify-center" onClick={() => { setEmiParams(p => ({ ...p, principal: property.price })); setEmiModal(true); }}>
                      <Calculator className="w-4 h-4" /> Calculate EMI
                    </Button>
                    <Button variant="outline" className="w-full justify-center" onClick={() => { setEnquiryType("enquiry"); setEnquiryModal(true); }}>
                      <Mail className="w-4 h-4" /> Send Enquiry
                    </Button>
                    <Button variant="outline" className="w-full justify-center" onClick={() => { setEnquiryType("visit"); setEnquiryModal(true); }}>
                      <Calendar className="w-4 h-4" /> Schedule Visit
                    </Button>
                  </div>

                  {/* Quick Facts */}
                  <div className="card p-6 space-y-3">
                    <h3 className="font-medium text-textPrimary">Quick Facts</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-textSecondary"><Bed className="w-4 h-4" /><span>{property.bedrooms} Bedrooms</span></div>
                      <div className="flex items-center gap-2 text-textSecondary"><Bath className="w-4 h-4" /><span>{property.bathrooms} Bathrooms</span></div>
                      <div className="flex items-center gap-2 text-textSecondary"><Square className="w-4 h-4" /><span>{(property.areaSqFt || 0).toLocaleString()} sq.ft.</span></div>
                      <div className="flex items-center gap-2 text-textSecondary"><Layers className="w-4 h-4" /><span>{property.propertyType}</span></div>
                    </div>
                  </div>

                  {/* Owner Info */}
                  {property.ownerId && (
                    <div className="card p-6">
                      <h3 className="font-medium text-textPrimary mb-3">Listed By</h3>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accentBronze/10 text-accentBronze flex items-center justify-center">
                          {property.ownerId.name?.charAt(0) || "O"}
                        </div>
                        <div>
                          <p className="font-medium text-textPrimary">{property.ownerId.name || "Property Owner"}</p>
                          <p className="text-sm text-textMuted">{property.ownerId.role === "owner" ? "Owner" : "Agent"}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.aside>
              </div>
            </div>
          </div>
        </section>

        {/* Similar Properties */}
        <section className="py-8 lg:py-12 bg-surface/50">
          <div className="section-container">
            <h2 className="font-display text-2xl font-medium text-textPrimary mb-6">Similar Properties</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" id="similar-properties">
              {/* Would fetch similar properties here */}
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {/* Enquiry Modal */}
      <Modal isOpen={enquiryModal} onClose={() => setEnquiryModal(false)} title={enquiryType === "visit" ? "Schedule Visit" : "Send Enquiry"} size="md">
        <form onSubmit={handleEnquirySubmit} className="space-y-4">
          {submitSuccess && (
            <motion.div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="flex items-center gap-2"><Shield className="w-5 h-5" /><span>Your {enquiryType} has been submitted successfully!</span></div>
            </motion.div>
          )}
          {!submitSuccess && (
            <>
              <Input label="Full Name" name="senderName" required placeholder="Your name" />
              <Input label="Email" name="senderEmail" type="email" required placeholder="your@email.com" />
              {enquiryType === "visit" && (
                <Input label="Preferred Visit Date" name="visitDate" type="date" required min={new Date().toISOString().split("T")[0]} />
              )}
              <Textarea label="Message" name="message" required placeholder="Tell us about your requirements..." rows={4} />
              {submitError && <p className="text-sm text-red-600" role="alert">{submitError}</p>}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setEnquiryModal(false)}>Cancel</Button>
                <Button type="submit" variant="bronze" className="flex-1" loading={submitting}>{enquiryType === "visit" ? "Schedule Visit" : "Send Enquiry"}</Button>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* EMI Calculator Modal */}
      <Modal isOpen={emiModal} onClose={() => setEmiModal(false)} title="EMI Calculator" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Property Price (₹)" name="principal" type="number" value={emiParams.principal} onChange={e => setEmiParams(p => ({ ...p, principal: Number(e.target.value) }))} />
            <Input label="Down Payment (%)" name="downPayment" type="number" min="0" max="100" value={emiParams.downPayment} onChange={e => setEmiParams(p => ({ ...p, downPayment: Number(e.target.value) }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Interest Rate (% p.a.)" name="rate" type="number" step="0.1" min="0" max="20" value={emiParams.rate} onChange={e => setEmiParams(p => ({ ...p, rate: Number(e.target.value) }))} />
            <Input label="Loan Tenure (Years)" name="years" type="number" min="1" max="30" value={emiParams.years} onChange={e => setEmiParams(p => ({ ...p, years: Number(e.target.value) }))} />
          </div>
          <Button variant="bronze" className="w-full" onClick={calculateEMIHandler}>Calculate EMI</Button>
          
          {emiResult && (
            <motion.div className="p-4 bg-surface rounded-xl space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h4 className="font-medium text-textPrimary">Results</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-textMuted">Loan Amount</span><br /><span className="font-mono font-medium">{formatPrice(emiResult.loanAmount, "Buy")}</span></div>
                <div><span className="text-textMuted">Monthly EMI</span><br /><span className="font-mono font-medium text-accentBronze">₹{emiResult.emi.toLocaleString()}</span></div>
                <div><span className="text-textMuted">Total Interest</span><br /><span className="font-mono font-medium">{formatPrice(emiResult.totalInterest, "Buy")}</span></div>
                <div><span className="text-textMuted">Total Payment</span><br /><span className="font-mono font-medium">{formatPrice(emiResult.totalPayment, "Buy")}</span></div>
              </div>
            </motion.div>
          )}
        </div>
      </Modal>
    </div>
  );
}
