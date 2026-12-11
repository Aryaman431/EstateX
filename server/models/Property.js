import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  locality: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  propertyType: { type: String, enum: ["Villa", "Penthouse", "Apartment", "Studio"], required: true },
  listingType: { type: String, enum: ["Buy", "Rent"], required: true },
  price: { type: Number, required: true, min: 0 },
  areaSqFt: { type: Number, required: true, min: 0 },
  bedrooms: { type: Number, required: true, min: 0 },
  bathrooms: { type: Number, required: true, min: 0 },
  floor: { type: Number, default: 0 },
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
  status: { type: String, enum: ["pending", "approved", "flagged"], default: "pending" },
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
