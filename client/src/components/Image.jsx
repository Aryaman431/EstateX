import { forwardRef, useState } from "react";

export const Image = forwardRef(function Image({ 
  src, alt = "", className = "", fallback = "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=800&q=80", ...props 
}, ref) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  return (
    <img
      ref={ref}
      src={error ? fallback : src}
      alt={alt}
      className={`${className} ${loading ? "opacity-0" : "opacity-100"} transition-opacity duration-300`}
      onLoad={() => setLoading(false)}
      onError={() => { if (!error) setError(true); }}
      {...props}
    />
  );
});

export const ImageGallery = ({ images, currentIndex, onIndexChange, className = "" }) => {
  if (!images?.length) return <div className={`aspect-[4/3] bg-surface ${className}`} />;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {images.map((src, i) => (
          <Image key={i} src={src} alt={`Image ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" />
        ))}
      </div>
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => onIndexChange?.(i)}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${i === currentIndex ? "bg-white w-6" : "bg-white/50 hover:bg-white"}`}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
