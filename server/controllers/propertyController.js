import mongoose from "mongoose";
import Property from "../models/Property.js";
import Enquiry from "../models/Enquiry.js";
import User from "../models/User.js";
import {
  listFallbackProperties,
  createFallbackProperty,
  findFallbackProperty,
  updateFallbackProperty,
  deleteFallbackProperty
} from "../services/propertyFallbackStore.js";

const isDatabaseConnected = () => mongoose.connection.readyState === 1;

const matchesFallbackProperty = (property, filters) => {
  const {
    search,
    city,
    propertyType,
    listingType,
    minPrice,
    maxPrice,
    bedrooms,
    status
  } = filters;

  if (status && property.status !== status) return false;
  if (city && !property.city.toLowerCase().includes(city.toLowerCase())) return false;
  if (propertyType && property.propertyType !== propertyType) return false;
  if (listingType && property.listingType !== listingType) return false;
  if (minPrice && property.price < Number(minPrice)) return false;
  if (maxPrice && property.price > Number(maxPrice)) return false;
  if (bedrooms && property.bedrooms < Number(bedrooms)) return false;
  if (search) {
    const searchable = [property.title, property.city, property.locality, property.address].join(" ").toLowerCase();
    if (!searchable.includes(search.toLowerCase())) return false;
  }
  return true;
};

const getFallbackProperties = (filters) => {
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 12);
  const filtered = listFallbackProperties().filter(property => matchesFallbackProperty(property, filters));
  const start = (page - 1) * limit;
  return {
    properties: filtered.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total: filtered.length,
      pages: Math.ceil(filtered.length / limit)
    },
    storage: "memory"
  };
};

export const getHealth = async (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    database: states[dbState] || "unknown",
    uptime: process.uptime()
  });
};

export const getProperties = async (req, res) => {
  if (!isDatabaseConnected()) {
    return res.json(getFallbackProperties(req.query));
  }
  try {
    const {
      search,
      city,
      propertyType,
      listingType,
      minPrice,
      maxPrice,
      bedrooms,
      status,
      page = 1,
      limit = 12
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { city: { $regex: search, $options: "i" } },
        { locality: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } }
      ];
    }
    if (city) query.city = { $regex: city, $options: "i" };
    if (propertyType) query.propertyType = propertyType;
    if (listingType) query.listingType = listingType;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (bedrooms) query.bedrooms = { $gte: Number(bedrooms) };

    const skip = (Number(page) - 1) * Number(limit);
    const [properties, total] = await Promise.all([
      Property.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Property.countDocuments(query)
    ]);

    res.json({
      properties,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) }
    });
  } catch (error) {
    if (error.name !== "ValidationError") {
      return res.json(getFallbackProperties(req.query));
    }
    res.status(500).json({ error: "Failed to fetch properties", details: error.message });
  }
};

export const getPropertyById = async (req, res) => {
  if (!isDatabaseConnected()) {
    const fallbackProperty = findFallbackProperty(req.params.id);
    if (!fallbackProperty) return res.status(404).json({ error: "Property not found" });
    return res.json(fallbackProperty);
  }
  try {
    const property = await Property.findById(req.params.id).populate("ownerId", "name email role");
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.json(property);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch property", details: error.message });
  }
};

export const createProperty = async (req, res) => {
  let useFallback = !isDatabaseConnected();
  try {
    let ownerId = req.user?.id || req.body.ownerId;
    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId) || ownerId === "current") {
      if (useFallback) {
        ownerId = new mongoose.Types.ObjectId();
      } else {
        try {
          const defaultOwner = await User.findOne({ role: "owner" });
          if (defaultOwner) {
            ownerId = defaultOwner._id;
          } else {
            throw new Error("No valid owner found to assign.");
          }
        } catch (error) {
          if (error.message === "No valid owner found to assign.") throw error;
          useFallback = true;
          ownerId = new mongoose.Types.ObjectId();
        }
      }
    }
    const property = new Property({ ...req.body, ownerId, status: req.body.status || "approved" });
    if (useFallback) {
      await property.validate();
      return res.status(201).json({ ...createFallbackProperty(property), storage: "memory" });
    }
    try {
      await property.save();
      return res.status(201).json(property);
    } catch (error) {
      if (error.name === "ValidationError") throw error;
      useFallback = true;
      await property.validate();
      return res.status(201).json({ ...createFallbackProperty(property), storage: "memory" });
    }
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to create property", details: error.message });
  }
};

export const updateProperty = async (req, res) => {
  if (!isDatabaseConnected()) {
    const property = updateFallbackProperty(req.params.id, req.body);
    if (!property) return res.status(404).json({ error: "Property not found" });
    return res.json(property);
  }
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.json(property);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to update property", details: error.message });
  }
};

export const deleteProperty = async (req, res) => {
  if (!isDatabaseConnected()) {
    const property = deleteFallbackProperty(req.params.id);
    if (!property) return res.status(404).json({ error: "Property not found" });
    return res.json({ message: "Property deleted successfully" });
  }
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) return res.status(404).json({ error: "Property not found" });
    res.json({ message: "Property deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete property", details: error.message });
  }
};

export const valuation = async (req, res) => {
  try {
    const { city, locality, propertyType, listingType, areaSqFt, bedrooms, bathrooms, floor, amenities } = req.body;

    const comparableQuery = { status: "approved" };
    if (city) comparableQuery.city = { $regex: city, $options: "i" };
    if (locality) comparableQuery.locality = { $regex: locality, $options: "i" };
    if (propertyType) comparableQuery.propertyType = propertyType;

    const comparables = await Property.find(comparableQuery).limit(50);
    
    let basePricePerSqFt = 8000;
    if (comparables.length > 0) {
      const prices = comparables.map(p => p.price / p.areaSqFt);
      basePricePerSqFt = prices.reduce((a, b) => a + b, 0) / prices.length;
    }

    let multiplier = 1;
    if (propertyType === "Villa") multiplier *= 1.3;
    else if (propertyType === "Penthouse") multiplier *= 1.25;
    else if (propertyType === "Studio") multiplier *= 0.85;
    
    if (listingType === "Rent") multiplier *= 0.008;
    
    if (bedrooms >= 4) multiplier *= 1.15;
    else if (bedrooms >= 3) multiplier *= 1.08;
    else if (bedrooms === 1) multiplier *= 0.95;
    
    if (floor > 10) multiplier *= 1.1;
    else if (floor > 5) multiplier *= 1.05;
    
    const premiumAmenities = ["pool", "gym", "security", "parking", "garden", "balcony"];
    const amenityBoost = (amenities || []).filter(a => premiumAmenities.includes(a.toLowerCase())).length * 0.02;
    multiplier += amenityBoost;

    const estimatedPricePerSqFt = Math.round(basePricePerSqFt * multiplier);
    const estimatedPrice = Math.round(estimatedPricePerSqFt * (areaSqFt || 1000));
    const confidence = Math.min(95, 60 + comparables.length * 0.7);
    const band = Math.round(estimatedPrice * 0.1);
    
    const comparableBenchmark = comparables.slice(0, 5).map(p => ({
      title: p.title,
      price: p.price,
      pricePerSqFt: Math.round(p.price / p.areaSqFt),
      city: p.city,
      locality: p.locality
    }));

    res.json({
      estimatedPrice,
      estimatedPricePerSqFt,
      confidence: Math.round(confidence),
      priceRange: { min: estimatedPrice - band, max: estimatedPrice + band },
      comparableCount: comparables.length,
      comparableBenchmark,
      factors: {
        basePricePerSqFt: Math.round(basePricePerSqFt),
        propertyTypeMultiplier: propertyType === "Villa" ? 1.3 : propertyType === "Penthouse" ? 1.25 : propertyType === "Studio" ? 0.85 : 1,
        listingTypeMultiplier: listingType === "Rent" ? 0.008 : 1,
        bedroomMultiplier: bedrooms >= 4 ? 1.15 : bedrooms >= 3 ? 1.08 : bedrooms === 1 ? 0.95 : 1,
        floorMultiplier: floor > 10 ? 1.1 : floor > 5 ? 1.05 : 1,
        amenityBoost: Math.round(amenityBoost * 100) / 100
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Valuation failed", details: error.message });
  }
};

export const getEnquiries = async (req, res) => {
  if (!isDatabaseConnected()) {
    return res.json({
      enquiries: [],
      pagination: {
        page: Number(req.query.page || 1),
        limit: Number(req.query.limit || 20),
        total: 0,
        pages: 0
      }
    });
  }
  try {
    const { propertyId, status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (propertyId) query.propertyId = propertyId;
    if (status) query.status = status;
    
    const skip = (Number(page) - 1) * Number(limit);
    const [enquiries, total] = await Promise.all([
      Enquiry.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate("propertyId", "title city"),
      Enquiry.countDocuments(query)
    ]);
    
    res.json({ enquiries, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch enquiries", details: error.message });
  }
};

export const createEnquiry = async (req, res) => {
  try {
    const enquiry = new Enquiry(req.body);
    await enquiry.save();
    res.status(201).json(enquiry);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to create enquiry", details: error.message });
  }
};

export const getDashboardSummary = async (req, res) => {
  if (!isDatabaseConnected()) {
    const fallbackProperties = listFallbackProperties();
    const totalProperties = fallbackProperties.length;
    const approvedProperties = fallbackProperties.filter(property => property.status === "approved").length;
    const pendingProperties = fallbackProperties.filter(property => property.status === "pending").length;
    const flaggedProperties = fallbackProperties.filter(property => property.status === "flagged").length;
    const summary = {
      totalProperties,
      approvedProperties,
      pendingProperties,
      flaggedProperties,
      totalEnquiries: 0,
      totalUsers: 0,
      admin: {
        totalProperties,
        pendingApproval: pendingProperties,
        totalUsers: 0
      }
    };

    if (req.query.role === "owner" || req.query.role === "agent") {
      summary.owner = {
        listingsCount: totalProperties,
        enquiriesReceived: 0,
        totalViews: 0
      };
    } else if (req.query.role === "seeker") {
      summary.seeker = {
        shortlistedCount: 0,
        enquiriesCount: 0,
        visitsCount: 0
      };
    }

    return res.json(summary);
  }
  try {
    const role = req.query.role || "seeker";
    let userId = req.user?.id || req.query.userId;
    if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
      userId = null;
    }
    
    const [totalProperties, approvedProperties, pendingProperties, flaggedProperties, totalEnquiries, totalUsers] = await Promise.all([
      Property.countDocuments().catch(() => 0),
      Property.countDocuments({ status: "approved" }).catch(() => 0),
      Property.countDocuments({ status: "pending" }).catch(() => 0),
      Property.countDocuments({ status: "flagged" }).catch(() => 0),
      Enquiry.countDocuments().catch(() => 0),
      User.countDocuments().catch(() => 0)
    ]);

    let summary = {
      totalProperties,
      approvedProperties,
      pendingProperties,
      flaggedProperties,
      totalEnquiries,
      totalUsers,
      admin: {
        totalProperties,
        pendingApproval: pendingProperties,
        totalUsers
      }
    };

    if (role === "owner" || role === "agent") {
      let myProperties = 0;
      let myEnquiries = 0;
      if (userId) {
        try {
          myProperties = await Property.countDocuments({ ownerId: userId });
          const myPropIds = await Property.find({ ownerId: userId }).distinct("_id");
          myEnquiries = await Enquiry.countDocuments({ propertyId: { $in: myPropIds } });
        } catch (e) {
          // fallback safely
        }
      }
      summary = {
        ...summary,
        owner: {
          listingsCount: myProperties,
          enquiriesReceived: myEnquiries,
          totalViews: 0
        }
      };
    } else if (role === "seeker") {
      let savedCount = 0;
      let myEnquiries = 0;
      if (userId) {
        try {
          const userDoc = await User.findById(userId);
          savedCount = userDoc?.savedProperties?.length || 0;
          if (userDoc?.email) {
            myEnquiries = await Enquiry.countDocuments({ senderEmail: userDoc.email });
          }
        } catch (e) {
          // fallback safely
        }
      }
      summary = {
        ...summary,
        seeker: {
          shortlistedCount: savedCount,
          enquiriesCount: myEnquiries,
          visitsCount: 0
        }
      };
    }

    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard summary", details: error.message });
  }
};

