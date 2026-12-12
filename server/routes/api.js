import { Router } from "express";
import { body, param, query } from "express-validator";
import * as propertyController from "../controllers/propertyController.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/health", propertyController.getHealth);

router.get("/properties", [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("minPrice").optional().isFloat({ min: 0 }),
  query("maxPrice").optional().isFloat({ min: 0 }),
  query("bedrooms").optional().isInt({ min: 0 }),
  query("status").optional().isIn(["pending", "approved", "flagged"])
], validate, propertyController.getProperties);

router.get("/properties/:id", [
  param("id").isMongoId()
], validate, propertyController.getPropertyById);

router.post("/properties", [
  body("title").trim().notEmpty(),
  body("city").trim().notEmpty(),
  body("locality").trim().notEmpty(),
  body("address").trim().notEmpty(),
  body("coordinates.lat").isFloat({ min: -90, max: 90 }),
  body("coordinates.lng").isFloat({ min: -180, max: 180 }),
  body("propertyType").isIn(["Villa", "Penthouse", "Apartment", "Studio"]),
  body("listingType").isIn(["Buy", "Rent"]),
  body("price").isFloat({ min: 0 }),
  body("areaSqFt").isFloat({ min: 0 }),
  body("bedrooms").isInt({ min: 0 }),
  body("bathrooms").isInt({ min: 0 }),
  body("status").optional().isIn(["pending", "approved", "flagged"]),
  body("ownerId").optional({ values: "falsy" }).isMongoId()
], validate, propertyController.createProperty);

router.patch("/properties/:id", [
  param("id").isMongoId(),
  body("status").optional().isIn(["pending", "approved", "flagged"])
], validate, propertyController.updateProperty);

router.delete("/properties/:id", [
  param("id").isMongoId()
], validate, propertyController.deleteProperty);

router.post("/valuation", [
  body("city").trim().notEmpty(),
  body("propertyType").isIn(["Villa", "Penthouse", "Apartment", "Studio"]),
  body("listingType").isIn(["Buy", "Rent"]),
  body("areaSqFt").isFloat({ min: 0 }),
  body("bedrooms").isInt({ min: 0 }),
  body("bathrooms").isInt({ min: 0 })
], validate, propertyController.valuation);

router.get("/enquiries", [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 })
], validate, propertyController.getEnquiries);

router.post("/enquiries", [
  body("propertyId").isMongoId(),
  body("senderName").trim().notEmpty(),
  body("senderEmail").isEmail(),
  body("message").trim().notEmpty(),
  body("type").optional().isIn(["enquiry", "visit"])
], validate, propertyController.createEnquiry);

router.get("/dashboard/summary", propertyController.getDashboardSummary);

export default router;

