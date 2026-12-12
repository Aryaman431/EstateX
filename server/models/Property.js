import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, default: "Untitled Listing" },
  city: { type: String, required: true, trim: true, default: "Bengaluru" },
  locality: { type: String, required: true, trim: true, default: "Central" },
  address: { type: String, required: true, trim: true, default: "Bengaluru" },
  coordinates: {
    lat: { type: Number, required: true, default: 0 },
    lng: { type: Number, required: true, default: 0 }
  },
  propertyType: { type: String, enum: ["Villa", "Penthouse", "Apartment", "Studio"], required: true, default: "Apartment" },
  listingType: { type: String, enum: ["Buy", "Rent", "Sale"], required: true, default: "Sale" },
  price: { type: Number, required: true, min: 0, default: 1000000 },
  areaSqFt: { type: Number, required: true, min: 0, default: 1000 },
  bedrooms: { type: Number, required: true, min: 0, default: 2 },
  bathrooms: { type: Number, required: true, min: 0, default: 2 },
  floor: { type: Number, default: 1 },
  amenities: [{ type: String }],
  images: [{ type: String }],
  tour360Scenes: [{
    room: { type: String, required: true },
    imageUrl: { type: String, required: true },
    hotspots: [{
      yaw: Number,
      pitch: Number,
      targetRoom: String,
      label: String
    }]
  }],
  status: { type: String, enum: ["pending", "approved", "flagged"], default: "approved" },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

propertySchema.index({ city: 1, locality: 1 });
propertySchema.index({ propertyType: 1, listingType: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ ownerId: 1 });
propertySchema.index({ "coordinates.lat": 1, "coordinates.lng": 1 });

export default mongoose.model("Property", propertySchema);
