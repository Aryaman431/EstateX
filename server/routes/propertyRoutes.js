import { Router } from "express";
import * as propertyController from "../controllers/propertyController.js";

const router = Router();

router.post("/", async (req, res) => {
  const body = req.body || {};

  req.body = {
    ...body,
    status: body.status || "approved",
    title: body.title || "Untitled Listing",
    city: body.city || "Bengaluru",
    locality: body.locality || "Central",
    address: body.address || body.locality || "Bengaluru",
    coordinates: body.coordinates || { lat: 0, lng: 0 },
    price: Number(body.price) || 1000000,
    areaSqFt: Number(body.areaSqFt) || 1000,
    bedrooms: Number(body.bedrooms) || 2,
    bathrooms: Number(body.bathrooms) || 2,
    floor: Number(body.floor) || 1,
    propertyType: body.propertyType || "Apartment",
    listingType: body.listingType || "Sale",
    amenities: Array.isArray(body.amenities) ? body.amenities : [],
    images: Array.isArray(body.images)
      ? body.images
      : body.image ? [body.image] : []
  };

  try {
    await propertyController.createProperty(req, res);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message, details: err.errors || null });
  }
});

export default router;
