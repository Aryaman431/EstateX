import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Layers, Shield, Users, Building, Clock, Mail, MapPin, Phone, Eye, Edit, Trash2, Check, Flag, Plus, Search, Filter, Download, ArrowRight, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { Input, Select, Textarea } from "../components/Input";
import { Modal, ConfirmDialog } from "../components/Modal";
import { PropertyCard } from "../components/Card";
import { useReducedMotion } from "../utils/helpers";
import { propertyApi, enquiryApi, dashboardApi } from "../utils/api";
import { formatPrice } from "../utils/helpers";
import { FALLBACK_PROPERTIES } from "../data/fallbackProperties";

const FALLBACK_ENQUIRIES=[];
const ROLES = [
  { id: "seeker", label: "Seeker", icon: Home, desc: "Browse, shortlist, compare, schedule visits", color: "bg-blue-100 text-blue-700" },
  { id: "owner", label: "Owner / Agent", icon: Layers, desc: "Create listings, manage enquiries, track visits", color: "bg-amber-100 text-amber-700" },
  { id: "admin", label: "Admin", icon: Shield, desc: "Moderate listings, platform analytics, user management", color: "bg-purple-100 text-purple-700" }
];

function initialForm() {
  return {
    title: "", city: "", locality: "", address: "", coordinates: { lat: 0, lng: 0 },
    propertyType: "Apartment", listingType: "Buy", price: 0, areaSqFt: 0, bedrooms: 0, bathrooms: 0, floor: 0,
    amenities: "", images: "", tour360Scenes: "", status: "pending", ownerId: ""
  };
}

function mergeAdminProperties(apiProperties = []) {
  const list = Array.isArray(apiProperties) ? apiProperties : [];
  return [
    ...list,
    ...FALLBACK_PROPERTIES.filter(fallback => !list.some(property => property._id === fallback._id))
  ];
}

function updateField(setForm, field, transform = v => v) {
  return (e) => setForm(p => ({ ...p, [field]: transform(e.target.value) }));
}

function updateNestedField(setForm, parent, child, transform = v => v) {
  return (e) => setForm(p => ({ ...p, [parent]: { ...p[parent], [child]: transform(e.target.value) } }));
}

export default function Dashboard() {
  const reduceMotion = useReducedMotion();
  const [role, setRole] = useState("seeker");
  const [summary, setSummary] = useState({});
  const [myProperties, setMyProperties] = useState([]);
  const [myEnquiries, setMyEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [propertyModal, setPropertyModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [propertyForm, setPropertyForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [moderateModal, setModerateModal] = useState(null);
  const [allProperties, setAllProperties] = useState([]);
  const [allEnquiries, setAllEnquiries] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [page, setPage] = useState(1); const [adminTab, setAdminTab] = useState("properties");

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await dashboardApi.getSummary(role);
        setSummary(res?.data || {});
        if (role === "owner" || role === "agent") {
          const propsRes = await propertyApi.getAll({ ownerId: "current", limit: 50 });
          const props = propsRes?.data?.properties;
          setMyProperties(Array.isArray(props) ? props : []);
          const enquiriesRes = await enquiryApi.getAll({ limit: 50 });
          const enqs = enquiriesRes?.data?.enquiries;
          setMyEnquiries(Array.isArray(enqs) ? enqs : []);
        } else if (role === "admin") {
          const propsRes = await propertyApi.getAll({ limit: 100 });
          const props = propsRes?.data?.properties;
          setAllProperties(mergeAdminProperties(Array.isArray(props) ? props : []));
          const enquiriesRes = await enquiryApi.getAll({ limit: 100 });
          const enqs = enquiriesRes?.data?.enquiries;
          setAllEnquiries(Array.isArray(enqs) ? enqs : []);
        }
      } catch (e) {
  console.error("Failed to fetch dashboard data:", e);
  setSummary({ totalProperties: 0, approvedProperties: 0, pendingProperties: 0, flaggedProperties: 0, totalEnquiries: 0, totalUsers: 0 });
  if (role === "owner" || role === "agent") { setMyProperties(Array.isArray(FALLBACK_PROPERTIES) ? FALLBACK_PROPERTIES : []); setMyEnquiries(Array.isArray(FALLBACK_ENQUIRIES) ? FALLBACK_ENQUIRIES : []); }
  else if (role === "admin") { setAllProperties(Array.isArray(FALLBACK_PROPERTIES) ? FALLBACK_PROPERTIES : []); setAllEnquiries(Array.isArray(FALLBACK_ENQUIRIES) ? FALLBACK_ENQUIRIES : []); }
} finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [role]);

  const handlePropertySubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const data = {
        title: propertyForm.title,
        city: propertyForm.city,
        locality: propertyForm.locality,
        address: propertyForm.address,
        coordinates: { lat: Number(propertyForm.coordinates.lat), lng: Number(propertyForm.coordinates.lng) },
        propertyType: propertyForm.propertyType,
        listingType: propertyForm.listingType,
        price: Number(propertyForm.price),
        areaSqFt: Number(propertyForm.areaSqFt),
        bedrooms: Number(propertyForm.bedrooms),
        bathrooms: Number(propertyForm.bathrooms),
        floor: Number(propertyForm.floor),
        amenities: propertyForm.amenities.split(",").map(a => a.trim()).filter(Boolean),
        images: propertyForm.images.split(",").map(a => a.trim()).filter(Boolean),
        status: propertyForm.status || "approved",
        ownerId: propertyForm.ownerId || undefined
      };
      if (editingProperty) {
        await propertyApi.update(editingProperty._id, data);
      } else {
        await propertyApi.create(data);
      }
      setPropertyModal(false);
      setEditingProperty(null);
      resetForm();
      setFeedback({ type: "success", message: editingProperty ? "Listing updated successfully." : "Listing created successfully." });
      const propsRes = await propertyApi.getAll({ ownerId: "current", limit: 50 });
      const refreshed = propsRes?.data?.properties;
      setMyProperties(Array.isArray(refreshed) ? refreshed : []);
    } catch (err) {
      const backendError = err.response?.data?.error || err.message || "Failed to save listing.";
      setFeedback({ type: "error", message: backendError });
    } finally {
      setSaving(false);
    }
  };

  const handleModerate = async (propertyId, newStatus) => {
    setFeedback(null);
    try {
      await propertyApi.update(propertyId, { status: newStatus });
      const propsRes = await propertyApi.getAll({ limit: 100 });
      const moderated = propsRes?.data?.properties;
      setAllProperties(mergeAdminProperties(Array.isArray(moderated) ? moderated : []));
      setModerateModal(null);
      setFeedback({ type: "success", message: `Listing ${newStatus === "approved" ? "approved" : "flagged"} successfully.` });
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Failed to moderate listing." });
    }
  };

  const handleDelete = async (propertyId) => {
    try {
      await propertyApi.delete(propertyId);
      if (role === "admin") {
        const propsRes = await propertyApi.getAll({ limit: 100 });
        const deleted = propsRes?.data?.properties;
        setAllProperties(mergeAdminProperties(Array.isArray(deleted) ? deleted : []));
      } else {
        const propsRes = await propertyApi.getAll({ ownerId: "current", limit: 50 });
        const deleted = propsRes?.data?.properties;
        setMyProperties(Array.isArray(deleted) ? deleted : []);
      }
      setDeleteConfirm(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const resetForm = () => setPropertyForm(initialForm);

  const openEdit = (prop) => {
    setEditingProperty(prop);
    setPropertyForm({
      ...prop,
      amenities: prop.amenities?.join(", ") || "",
      images: prop.images?.join(", ") || "",
      coordinates: prop.coordinates || { lat: 0, lng: 0 }
    });
    setPropertyModal(true);
  };

  const openCreate = () => {
    setEditingProperty(null);
    resetForm();
    setPropertyModal(true);
  };

  const formatDate = (d) => {
    const date = new Date(d);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16 lg:pt-20">
        <section className="py-8 lg:py-12 bg-surface/50">
          <div className="section-container">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.5 }}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h1 className="heading-section">Dashboard</h1>
                  <p className="text-textSecondary">Manage your properties, enquiries, and platform analytics</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map(r => (
                    <Button
                      key={r.id}
                      variant={role === r.id ? "bronze" : "outline"}
                      size="sm"
                      onClick={() => setRole(r.id)}
                      className="flex items-center gap-2"
                    >
                      <r.icon className="w-4 h-4" />
                      {r.label}
                    </Button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-8 lg:py-12">
          <div className="section-container">
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array(6).fill(0).map((_, i) => <div key={i} className="card animate-pulse p-6 h-32" />)}
              </div>
            ) : (
              <>
                {feedback && (
                  <div role="alert" className={`mb-6 rounded-lg border p-4 ${feedback.type === "success" ? "border-green-300 bg-green-50 text-green-800" : "border-red-300 bg-red-50 text-red-800"}`}>
                    {feedback.message}
                  </div>
                )}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                  {role === "seeker" && summary?.seeker && (
                    <>
                      <StatCard icon={Heart} label="Shortlisted" value={summary.seeker?.shortlistedCount ?? 0} color="text-blue-500" />
                      <StatCard icon={Mail} label="Enquiries Sent" value={summary.seeker?.enquiriesCount ?? 0} color="text-green-500" />
                      <StatCard icon={Clock} label="Visits Scheduled" value={summary.seeker?.visitsCount ?? 0} color="text-amber-500" />
                    </>
                  )}
                  {(role === "owner" || role === "agent") && summary?.owner && (
                    <>
                      <StatCard icon={Layers} label="My Listings" value={summary.owner?.listingsCount ?? 0} color="text-blue-500" />
                      <StatCard icon={Mail} label="Enquiries Received" value={summary.owner?.enquiriesReceived ?? 0} color="text-green-500" />
                      <StatCard icon={Eye} label="Total Views" value={summary.owner?.totalViews ?? 0} color="text-amber-500" />
                    </>
                  )}
                  {role === "admin" && summary?.admin && (
                    <>
                      <StatCard icon={Building} label="Total Properties" value={summary.admin?.totalProperties ?? 0} color="text-blue-500" />
                      <StatCard icon={Flag} label="Pending Review" value={summary.admin?.pendingApproval ?? 0} color="text-amber-500" />
                      <StatCard icon={Users} label="Total Users" value={summary.admin?.totalUsers ?? 0} color="text-green-500" />
                    </>
                  )}
                </div>

                {(role === "owner" || role === "agent") && (
                  <div className="card">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 border-b border-border">
                      <h2 className="font-display text-lg font-medium">My Listings</h2>
                      <Button variant="bronze" size="sm" onClick={openCreate} className="flex items-center gap-2">
                        <Plus className="w-4 h-4" /> New Listing
                      </Button>
                    </div>
                    <div className="divide-y divide-border">
                      {(Array.isArray(myProperties) ? myProperties : []).length === 0 ? (
                        <div className="p-12 text-center">
                          <Layers className="w-12 h-12 text-textMuted mx-auto mb-4" />
                          <h3 className="font-display text-lg text-textPrimary mb-2">No listings yet</h3>
                          <p className="text-textSecondary mb-4">Create your first property listing to get started</p>
                          <Button variant="bronze" onClick={openCreate}><Plus className="w-4 h-4 mr-2" /> Create Listing</Button>
                        </div>
                      ) : (
                        (Array.isArray(myProperties) ? myProperties : []).map(prop => (
                          <div key={prop._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-surface flex-shrink-0 overflow-hidden">
                              {prop.images?.[0] ? (
                                <img src={prop.images[0]} alt={prop.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=800&q=80" }} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-textMuted"><Building className="w-8 h-8" /></div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-textPrimary truncate">{prop.title}</h3>
                              <p className="text-sm text-textSecondary">{prop.locality}, {prop.city}</p>
                              <p className="text-sm font-mono text-accentBronze">{formatPrice(prop.price, prop.listingType)}</p>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${prop.status === "approved" ? "bg-green-100 text-green-700" : prop.status === "pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>{prop.status}</span>
                              <Button variant="ghost" size="sm" onClick={() => openEdit(prop)}><Edit className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(prop._id)} className="text-red-500 hover:bg-red-50"><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {(role === "owner" || role === "agent") && (Array.isArray(myEnquiries) ? myEnquiries : []).length > 0 && (
                  <div className="card mt-6">
                    <div className="p-6 border-b border-border">
                      <h2 className="font-display text-lg font-medium">Enquiries Received</h2>
                    </div>
                    <div className="divide-y divide-border">
                      {(Array.isArray(myEnquiries) ? myEnquiries : []).slice(0, 10).map(enq => (
                        <div key={enq._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="flex-1">
                            <p className="font-medium text-textPrimary">{enq.senderName} ({enq.senderEmail})</p>
                            <p className="text-sm text-textSecondary">{enq.message?.slice(0, 100)}...</p>
                            <p className="text-xs text-textMuted">{formatDate(enq.createdAt)}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${enq.status === "new" ? "bg-blue-100 text-blue-700" : enq.status === "contacted" ? "bg-amber-100 text-amber-700" : enq.status === "closed" ? "bg-gray-100 text-gray-700" : "bg-green-100 text-green-700"}`}>{enq.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {role === "admin" && (
                  <>
                    <div className="flex gap-2 mb-6">
                      <Button variant={adminTab === "properties" ? "bronze" : "outline"} onClick={() => setAdminTab("properties")} className="flex-1 sm:flex-none">Properties Moderation</Button>
                      <Button variant={adminTab === "enquiries" ? "bronze" : "outline"} onClick={() => setAdminTab("enquiries")} className="flex-1 sm:flex-none">All Enquiries</Button>
                    </div>
                    {adminTab === "properties" ? (
                      <div className="card">
                        <div className="p-6 border-b border-border">
                          <h2 className="font-display text-lg font-medium">All Properties (Moderation)</h2>
                        </div>
                        <div className="divide-y divide-border">
                          {(Array.isArray(allProperties) ? allProperties : []).length === 0 ? <p className="p-12 text-center text-textMuted">No properties to moderate</p> : (Array.isArray(allProperties) ? allProperties : []).map(prop => (
                            <div key={prop._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-surface flex-shrink-0 overflow-hidden">
                                {prop.images?.[0] ? (
<img src={prop.images[0]} alt={prop.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=800&q=80" }} />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-textMuted"><Building className="w-8 h-8" /></div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-textPrimary truncate">{prop.title}</h3>
                                <p className="text-sm text-textSecondary">{prop.locality}, {prop.city}</p>
                                <p className="text-sm font-mono text-accentBronze">{formatPrice(prop.price, prop.listingType)}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${prop.status === "approved" ? "bg-green-100 text-green-700" : prop.status === "pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>{prop.status}</span>
                                {prop.status !== "approved" && (
                                  <Button variant="bronze" size="sm" onClick={() => setModerateModal({ propertyId: prop._id, newStatus: "approved" })}>Approve</Button>
                                )}
                                {prop.status !== "flagged" && (
                                  <Button variant="outline" size="sm" onClick={() => setModerateModal({ propertyId: prop._id, newStatus: "flagged" })}>Flag</Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="card">
                        <div className="p-6 border-b border-border">
                          <h2 className="font-display text-lg font-medium">All Enquiries</h2>
                        </div>
                        <div className="divide-y divide-border">
                          {(Array.isArray(allEnquiries) ? allEnquiries : []).length === 0 ? <p className="p-12 text-center text-textMuted">No enquiries found</p> : (Array.isArray(allEnquiries) ? allEnquiries : []).slice(0, 50).map(enq => (
                            <div key={enq._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                              <div className="flex-1">
                                <p className="font-medium text-textPrimary">{enq.senderName} ({enq.senderEmail})</p>
                                <p className="text-sm text-textSecondary">{enq.propertyId?.title || "Unknown property"}</p>
                                <p className="text-xs text-textMuted">{formatDate(enq.createdAt)}</p>
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${enq.status === "new" ? "bg-blue-100 text-blue-700" : enq.status === "contacted" ? "bg-amber-100 text-amber-700" : enq.status === "closed" ? "bg-gray-100 text-gray-700" : "bg-green-100 text-green-700"}`}>{enq.status}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="card mt-6">
                      <div className="p-6 border-b border-border">
                        <h2 className="font-display text-lg font-medium">All Enquiries</h2>
                      </div>
                      <div className="divide-y divide-border">
                        {(Array.isArray(allEnquiries) ? allEnquiries : []).length === 0 ? <p className="p-12 text-center text-textMuted">No enquiries found</p> : (Array.isArray(allEnquiries) ? allEnquiries : []).slice(0, 20).map(enq => (
                          <div key={enq._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                            <div className="flex-1">
                              <p className="font-medium text-textPrimary">{enq.senderName} ({enq.senderEmail})</p>
                              <p className="text-sm text-textSecondary">{enq.propertyId?.title || "Unknown property"}</p>
                              <p className="text-xs text-textMuted">{formatDate(enq.createdAt)}</p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${enq.status === "new" ? "bg-blue-100 text-blue-700" : enq.status === "contacted" ? "bg-amber-100 text-amber-700" : enq.status === "closed" ? "bg-gray-100 text-gray-700" : "bg-green-100 text-green-700"}`}>{enq.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {role === "seeker" && (
                  <div className="card mt-6">
                    <div className="p-6 border-b border-border">
                      <h2 className="font-display text-lg font-medium">Quick Actions</h2>
                    </div>
                    <div className="p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Link to="/discover" className="card p-6 hover:border-accentBronze/50 transition-colors">
                        <MapPin className="w-8 h-8 text-accentBronze mb-3" />
                        <h3 className="font-medium text-textPrimary mb-1">Discover Properties</h3>
                        <p className="text-sm text-textSecondary">Browse and filter listings</p>
                      </Link>
                      <Link to="/compare" className="card p-6 hover:border-accentBronze/50 transition-colors">
                        <ArrowRight className="w-8 h-8 text-accentBronze mb-3" />
                        <h3 className="font-medium text-textPrimary mb-1">Compare Properties</h3>
                        <p className="text-sm text-textSecondary">Side-by-side analysis</p>
                      </Link>
                      <Link to="/valuation" className="card p-6 hover:border-accentBronze/50 transition-colors">
                        <Download className="w-8 h-8 text-accentBronze mb-3" />
                        <h3 className="font-medium text-textPrimary mb-1">Valuation Tool</h3>
                        <p className="text-sm text-textSecondary">AI market estimates</p>
                      </Link>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />

      {/* Property Modal */}
      <Modal isOpen={propertyModal} onClose={() => { setPropertyModal(false); setEditingProperty(null); resetForm(); }} title={editingProperty ? "Edit Listing" : "Create New Listing"} size="xl">
        <form onSubmit={handlePropertySubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Title *" name="title" value={propertyForm.title} onChange={updateField(setPropertyForm, "title")} required />
            <Select label="City *" name="city" value={propertyForm.city} onChange={updateField(setPropertyForm, "city")} options={["Bengaluru", "Mumbai", "Delhi", "Goa", "Hyderabad", "Kolkata", "Pune", "Chennai", "Coimbatore"].map(c => ({ value: c, label: c }))} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Locality *" name="locality" value={propertyForm.locality} onChange={updateField(setPropertyForm, "locality")} required />
            <Input label="Address *" name="address" value={propertyForm.address} onChange={updateField(setPropertyForm, "address")} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Latitude *" name="lat" type="number" step="any" value={propertyForm.coordinates.lat} onChange={updateNestedField(setPropertyForm, "coordinates", "lat", Number)} required />
            <Input label="Longitude *" name="lng" type="number" step="any" value={propertyForm.coordinates.lng} onChange={updateNestedField(setPropertyForm, "coordinates", "lng", Number)} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Property Type *" name="propertyType" value={propertyForm.propertyType} onChange={updateField(setPropertyForm, "propertyType")} options={["Villa", "Penthouse", "Apartment", "Studio"].map(t => ({ value: t, label: t }))} required />
            <Select label="Listing Type *" name="listingType" value={propertyForm.listingType} onChange={updateField(setPropertyForm, "listingType")} options={[{ value: "Buy", label: "Buy" }, { value: "Rent", label: "Rent" }]} required />
          </div>
          <div className="grid sm:grid-cols-4 gap-4">
            <Input label="Price (?) *" name="price" type="number" min="0" value={propertyForm.price} onChange={updateField(setPropertyForm, "price", Number)} required />
            <Input label="Area (sq.ft.) *" name="areaSqFt" type="number" min="0" value={propertyForm.areaSqFt} onChange={updateField(setPropertyForm, "areaSqFt", Number)} required />
            <Input label="Bedrooms *" name="bedrooms" type="number" min="0" value={propertyForm.bedrooms} onChange={updateField(setPropertyForm, "bedrooms", Number)} required />
            <Input label="Bathrooms *" name="bathrooms" type="number" min="0" value={propertyForm.bathrooms} onChange={updateField(setPropertyForm, "bathrooms", Number)} required />
          </div>
          <Input label="Floor" name="floor" type="number" min="0" value={propertyForm.floor} onChange={updateField(setPropertyForm, "floor", Number)} />
          <Input label="Amenities (comma-separated)" name="amenities" value={propertyForm.amenities} onChange={updateField(setPropertyForm, "amenities")} placeholder="Pool, Gym, Security, Parking" />
          <Input label="Image URLs (comma-separated)" name="images" value={propertyForm.images} onChange={updateField(setPropertyForm, "images")} placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg" />
          {editingProperty && (
            <Select label="Status" name="status" value={propertyForm.status} onChange={updateField(setPropertyForm, "status")} options={[{ value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "flagged", label: "Flagged" }]} />
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => { setPropertyModal(false); setEditingProperty(null); resetForm(); }}>Cancel</Button>
            <Button type="submit" variant="bronze" disabled={saving}>{saving ? "Saving..." : editingProperty ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => handleDelete(deleteConfirm)}
        title="Delete Listing"
        message="Are you sure you want to delete this listing? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />

      <Modal
        isOpen={!!moderateModal}
        onClose={() => setModerateModal(null)}
        title="Moderate Listing"
        size="sm"
      >
        <p className="text-textSecondary mb-6">Change status to <strong className="text-textPrimary capitalize">{moderateModal?.newStatus}</strong>?</p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setModerateModal(null)}>Cancel</Button>
          <Button variant={moderateModal?.newStatus === "flagged" ? "destructive" : "bronze"} onClick={() => handleModerate(moderateModal.propertyId, moderateModal.newStatus)}>
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-textSecondary text-sm">{label}</p>
          <p className="font-display text-3xl font-medium text-textPrimary mt-1">{value ?? 0}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl ${color}/10 flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );
}





