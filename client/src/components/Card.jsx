import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Image } from "./Image";

export const Card = forwardRef(function Card({ 
  children, className = "", interactive = false, onClick, ...props 
}, ref) {
  const Component = interactive ? motion.div : "div";
  const base = "bg-surfaceWhite border border-border rounded-xl overflow-hidden transition-all duration-300";
  const interactiveStyles = interactive 
    ? "cursor-pointer hover:shadow-xl hover:-translate-y-1 active:scale-[0.99]" 
    : "";
  return (
    <Component
      ref={ref}
      onClick={onClick}
      className={`${base} ${interactiveStyles} ${className}`}
      whileHover={interactive ? { y: -4, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.1)" } : undefined}
      whileTap={interactive ? { scale: 0.99 } : undefined}
      {...props}
    >
      {children}
    </Component>
  );
});

export const PropertyCard = ({ property, onClick, compareAction, favoriteAction, isInCompare, isFavorite }) => {
  const pricePerSqFt = property.areaSqFt ? Math.round(property.price / property.areaSqFt) : 0;
  return (
    <Card interactive onClick={onClick} className="group">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image 
          src={property.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=800&q=80"} 
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`badge px-2.5 py-1 ${property.listingType === "Buy" ? "badge-buy" : "badge-rent"}`}>
            {property.listingType}
          </span>
          <span className={`badge px-2.5 py-1 ${property.status === "approved" ? "badge-approved" : property.status === "pending" ? "badge-pending" : "badge-flagged"}`}>
            {property.status}
          </span>
        </div>
        <div className="absolute top-3 right-3 flex gap-1">
          <button 
            onClick={(e) => { e.stopPropagation(); favoriteAction?.(property); }}
            className={`p-2 rounded-full bg-white/90 backdrop-blur transition-all duration-200 ${isFavorite ? "text-red-500" : "text-textMuted hover:text-red-500"}`}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <svg className="w-5 h-5" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); compareAction?.(property); }}
            className={`p-2 rounded-full bg-white/90 backdrop-blur transition-all duration-200 ${isInCompare ? "text-accentBronze" : "text-textMuted hover:text-accentBronze"}`}
            aria-label={isInCompare ? "Remove from compare" : "Add to compare"}
          >
            <svg className="w-5 h-5" fill={isInCompare ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </button>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 text-sm text-textMuted mb-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <span>{property.city}, {property.locality}</span>
        </div>
        <h3 className="font-display text-xl font-medium text-textPrimary mb-2 line-clamp-1">{property.title}</h3>
        <div className="flex items-baseline gap-4 mb-3">
          <span className="price-text-lg">{property.listingType === "Buy" ? `₹${(property.price / 10000000).toFixed(2)}Cr` : `₹${(property.price / 100000).toFixed(1)}L/mo`}</span>
          <span className="text-sm text-textMuted font-mono">₹${pricePerSqFt.toLocaleString()}/sq.ft.</span>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-textSecondary">
          <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>{property.bedrooms} Beds</span>
          <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>{property.bathrooms} Baths</span>
          <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>{property.areaSqFt.toLocaleString()} sq.ft.</span>
        </div>
      </div>
    </Card>
  );
};
