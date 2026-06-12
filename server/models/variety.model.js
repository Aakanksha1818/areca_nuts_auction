import mongoose from "mongoose";

const varietySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    origin: { type: String, required: true },
    characteristics: { type: String },
    image: { type: String, default: "" },
    basePrice: { type: Number, required: true },
    priceUnit: { type: String, default: "per kg" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Variety = mongoose.model("Variety", varietySchema);
export default Variety;
