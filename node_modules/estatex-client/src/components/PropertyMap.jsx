import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/helpers";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function PropertyMap({ properties = [], selectedId, onSelectProperty }) {
  const defaultCenter = [12.9716, 77.5946];

  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden border border-border relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={11} 
        scrollWheelZoom={false} 
        style={{ height: "100%", width: "100%", zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {properties.map((prop) => {
          const lat = prop.coordinates?.lat || 12.9716 + (Math.random() - 0.5) * 0.1;
          const lng = prop.coordinates?.lng || 77.5946 + (Math.random() - 0.5) * 0.1;

          return (
            <Marker 
              key={prop._id} 
              position={[lat, lng]}
              eventHandlers={{
                click: () => onSelectProperty && onSelectProperty(prop._id),
              }}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <img 
                    src={prop.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=400&q=80"} 
                    alt={prop.title} 
                    className="w-full h-24 object-cover rounded mb-2"
                  />
                  <h4 className="font-bold text-sm truncate">{prop.title}</h4>
                  <p className="text-xs text-gray-500 mb-1">{prop.city}, {prop.locality}</p>
                  <p className="text-sm font-semibold text-amber-600 mb-2">
                    {formatPrice(prop.price, prop.listingType)}
                  </p>
                  <Link 
                    to={`/property/${prop._id}`}
                    className="block text-center text-xs bg-slate-900 text-white py-1.5 px-2 rounded hover:bg-slate-800"
                  >
                    View Details
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
