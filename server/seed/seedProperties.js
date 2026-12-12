import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Property from "../models/Property.js";

dotenv.config();

const FALLBACK_PROPERTIES = [
  {
    title: "Surya Villa - Heritage Estate",
    city: "Bengaluru",
    locality: "Whitefield",
    address: "12 Palm Grove Road, Whitefield, Bengaluru 560066",
    coordinates: { lat: 12.9698, lng: 77.7500 },
    propertyType: "Villa",
    listingType: "Buy",
    price: 45000000,
    areaSqFt: 6200,
    bedrooms: 5,
    bathrooms: 4,
    floor: 2,
    amenities: ["Private Pool", "Garden", "Smart Home", "Security", "Parking", "Clubhouse Access", "Solar Panels"],
    images: [
      "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Room", imageUrl: "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=1200&q=80", hotspots: [] },
      { room: "Master Bedroom", imageUrl: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Azure Penthouse - Sky Residence",
    city: "Mumbai",
    locality: "Bandra West",
    address: "45 Mount Mary Road, Bandra West, Mumbai 400050",
    coordinates: { lat: 19.0596, lng: 72.8295 },
    propertyType: "Penthouse",
    listingType: "Buy",
    price: 85000000,
    areaSqFt: 4800,
    bedrooms: 4,
    bathrooms: 3,
    floor: 42,
    amenities: ["Infinity Pool", "Private Terrace", "Smart Home", "Concierge", "Security", "Parking", "Gym", "Wine Cellar"],
    images: [
      "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Area", imageUrl: "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80", hotspots: [] },
      { room: "Terrace", imageUrl: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Emerald Apartment - Urban Sanctuary",
    city: "Delhi",
    locality: "Saket",
    address: "78 Saket District Centre, Saket, New Delhi 110017",
    coordinates: { lat: 28.5245, lng: 77.2066 },
    propertyType: "Apartment",
    listingType: "Buy",
    price: 28000000,
    areaSqFt: 2400,
    bedrooms: 3,
    bathrooms: 2,
    floor: 12,
    amenities: ["Gym", "Pool", "Security", "Parking", "Clubhouse", "Power Backup", "Lift"],
    images: [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Room", imageUrl: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80", hotspots: [] },
      { room: "Bedroom", imageUrl: "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Goa Beach Villa - Coastal Paradise",
    city: "Goa",
    locality: "Calangute",
    address: "23 Calangute Beach Road, Calangute, Goa 403516",
    coordinates: { lat: 15.5430, lng: 73.7512 },
    propertyType: "Villa",
    listingType: "Buy",
    price: 32000000,
    areaSqFt: 3500,
    bedrooms: 4,
    bathrooms: 3,
    floor: 1,
    amenities: ["Private Beach Access", "Pool", "Garden", "Security", "Parking", "Outdoor Shower", "BBQ Area"],
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Room", imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80", hotspots: [] },
      { room: "Garden", imageUrl: "https://images.unsplash.com/photo-1600596542815-ff93c6213c6e?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Hyderabad Tech Villa - Innovation Hub",
    city: "Hyderabad",
    locality: "Gachibowli",
    address: "56 Financial District, Gachibowli, Hyderabad 500032",
    coordinates: { lat: 17.4401, lng: 78.3489 },
    propertyType: "Villa",
    listingType: "Buy",
    price: 38000000,
    areaSqFt: 5000,
    bedrooms: 5,
    bathrooms: 4,
    floor: 2,
    amenities: ["Smart Home", "Home Office", "Gym", "Pool", "Security", "Parking", "EV Charging", "Solar Panels"],
    images: [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Room", imageUrl: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80", hotspots: [] },
      { room: "Office", imageUrl: "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Kolkata Heritage Apartment - Colonial Charm",
    city: "Kolkata",
    locality: "Alipore",
    address: "12 Alipore Road, Alipore, Kolkata 700027",
    coordinates: { lat: 22.5278, lng: 88.3328 },
    propertyType: "Apartment",
    listingType: "Buy",
    price: 22000000,
    areaSqFt: 2800,
    bedrooms: 3,
    bathrooms: 2,
    floor: 3,
    amenities: ["High Ceilings", "Heritage Features", "Garden", "Security", "Parking", "Clubhouse", "Lift"],
    images: [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Room", imageUrl: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80", hotspots: [] },
      { room: "Dining", imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Pune Luxury Apartment - Modern Living",
    city: "Pune",
    locality: "Koregaon Park",
    address: "34 North Main Road, Koregaon Park, Pune 411001",
    coordinates: { lat: 18.5300, lng: 73.8800 },
    propertyType: "Apartment",
    listingType: "Buy",
    price: 25000000,
    areaSqFt: 2200,
    bedrooms: 3,
    bathrooms: 2,
    floor: 8,
    amenities: ["River View", "Gym", "Pool", "Security", "Parking", "Clubhouse", "Smart Home", "Lift"],
    images: [
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Room", imageUrl: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80", hotspots: [] },
      { room: "Balcony", imageUrl: "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  },
  {
    title: "Chennai Marina Penthouse - Ocean View",
    city: "Chennai",
    locality: "Besant Nagar",
    address: "67 6th Avenue, Besant Nagar, Chennai 600090",
    coordinates: { lat: 13.0067, lng: 80.2206 },
    propertyType: "Penthouse",
    listingType: "Buy",
    price: 55000000,
    areaSqFt: 4200,
    bedrooms: 4,
    bathrooms: 3,
    floor: 28,
    amenities: ["Ocean View", "Private Terrace", "Infinity Pool", "Smart Home", "Concierge", "Security", "Parking", "Wine Cellar"],
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80"
    ],
    tour360Scenes: [
      { room: "Living Area", imageUrl: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80", hotspots: [] },
      { room: "Terrace", imageUrl: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80", hotspots: [] }
    ],
    status: "approved"
  }
];

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log("No MONGO_URI set. Skipping database seed. Set MONGO_URI in .env to run seed.");
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");

    // Create demo users if they don'"'"'t exist
    const demoUsers = [
      { name: "Demo Seeker", email: "seeker@estatex.com", password: "demo1234", role: "seeker" },
      { name: "Demo Owner", email: "owner@estatex.com", password: "demo1234", role: "owner" },
      { name: "Demo Agent", email: "agent@estatex.com", password: "demo1234", role: "agent" },
      { name: "Demo Admin", email: "admin@estatex.com", password: "demo1234", role: "admin" }
    ];

    let ownerUser = null;

    for (const u of demoUsers) {
      const existing = await User.findOne({ email: u.email });
      if (!existing) {
        const hashed = await bcrypt.hash(u.password, 10);
        const created = await User.create({ ...u, passwordHash: hashed });
        console.log(`Created user: ${u.email} (${u.role})`);
        if (u.role === "owner") {
          ownerUser = created;
        }
      } else {
        console.log(`User exists: ${u.email}`);
        if (u.role === "owner") {
          ownerUser = existing;
        }
      }
    }

    if (!ownerUser) {
      console.error("Owner user not found - cannot seed properties without ownerId");
      return;
    }

    // Seed properties
    for (const p of FALLBACK_PROPERTIES) {
      const exists = await Property.findOne({ title: p.title, city: p.city });
      if (!exists) {
        await Property.create({ ...p, ownerId: ownerUser._id });
        console.log(`Created property: ${p.title}`);
      } else {
        console.log(`Property exists: ${p.title}`);
      }
    }

    console.log("Seed completed successfully");
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();


