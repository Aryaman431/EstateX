import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema({
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  senderName: { type: String, required: true, trim: true },
  senderEmail: { type: String, required: true, lowercase: true, trim: true },
  message: { type: String, required: true, trim: true },
  visitDate: { type: Date },
  type: { type: String, enum: ["enquiry", "visit"], default: "enquiry" },
  status: { type: String, enum: ["new", "contacted", "scheduled", "completed", "cancelled"], default: "new" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

enquirySchema.index({ propertyId: 1 });
enquirySchema.index({ senderEmail: 1 });
enquirySchema.index({ status: 1 });
enquirySchema.index({ createdAt: -1 });

export default mongoose.model("Enquiry", enquirySchema);
