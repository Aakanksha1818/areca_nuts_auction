import mongoose from "mongoose";
import { env } from "../config/env.config.js";
import Variety from "../models/variety.model.js";

const varieties = [
  {
    name: "White Supari (Safed)",
    slug: "white-supari",
    description:
      "Premium white areca nut prized for its clean appearance and mild taste. Widely used in religious ceremonies and paan preparation across North India.",
    origin: "Gujarat / Rajasthan",
    characteristics: "Light white color, smooth texture, mild flavor, low moisture",
    basePrice: 450,
  },
  {
    name: "Red Supari (Lal)",
    slug: "red-supari",
    description:
      "Traditional red-hued betel nut with a rich, earthy flavor. Popular across Maharashtra and southern states for daily consumption and cultural use.",
    origin: "Maharashtra",
    characteristics: "Deep red color, firm texture, strong earthy flavor",
    basePrice: 380,
  },
  {
    name: "Roasted Areca Nut",
    slug: "roasted-areca-nut",
    description:
      "Fire-roasted areca nuts with a distinctive smoky flavor and crunchy texture. Processed using traditional roasting methods from Northeast India.",
    origin: "Assam",
    characteristics: "Dark brown, smoky aroma, crunchy, enhanced shelf life",
    basePrice: 520,
  },
  {
    name: "Raw Areca Nut (Kaccha)",
    slug: "raw-areca-nut",
    description:
      "Freshly harvested unprocessed areca nuts with high moisture content. Best for buyers who prefer to process and dry the nuts themselves.",
    origin: "Karnataka",
    characteristics: "Green-yellow, high moisture, soft, fresh harvest aroma",
    basePrice: 280,
  },
  {
    name: "Dried Areca Nut (Chali)",
    slug: "dried-areca-nut",
    description:
      "Sun-dried areca nuts that are the most widely traded variety in India. Known for long shelf life and consistent quality across batches.",
    origin: "Karnataka",
    characteristics: "Hard texture, brown color, low moisture, long shelf life",
    basePrice: 420,
  },
  {
    name: "Tender Areca Nut",
    slug: "tender-areca-nut",
    description:
      "Young, soft areca nuts harvested early. Prized in Kerala cuisine and traditional Ayurvedic preparations for their delicate flavor.",
    origin: "Kerala",
    characteristics: "Soft, pale green, mild sweet flavor, high water content",
    basePrice: 350,
  },
  {
    name: "Malabar Areca Nut",
    slug: "malabar-areca-nut",
    description:
      "Premium variety from the Malabar coast of Kerala. Known for superior quality, larger size, and rich taste favored in export markets.",
    origin: "Kerala (Malabar Coast)",
    characteristics: "Large size, premium quality, rich taste, export grade",
    basePrice: 580,
  },
  {
    name: "Mangala Variety",
    slug: "mangala",
    description:
      "High-yield commercial areca nut variety developed for large-scale cultivation. Consistent quality makes it ideal for industrial processing.",
    origin: "Karnataka",
    characteristics: "Uniform size, high yield, commercial grade, consistent quality",
    basePrice: 400,
  },
  {
    name: "Sumangala Variety",
    slug: "sumangala",
    description:
      "Disease-resistant areca nut variety popular among farmers. Developed for tropical climates with good resistance to common areca diseases.",
    origin: "Karnataka",
    characteristics: "Disease resistant, medium size, good yield, hardy",
    basePrice: 390,
  },
  {
    name: "Swarnamukhi",
    slug: "swarnamukhi",
    description:
      "Golden premium grade areca nut from Andhra Pradesh. Named for its golden hue, this variety commands premium pricing in domestic markets.",
    origin: "Andhra Pradesh",
    characteristics: "Golden color, premium grade, aromatic, medium moisture",
    basePrice: 550,
  },
  {
    name: "Mohitnagar Variety",
    slug: "mohitnagar",
    description:
      "Distinctive areca nut variety from Northeast India. Adapted to the unique climate of the region with a characteristic bold flavor profile.",
    origin: "West Bengal / Northeast India",
    characteristics: "Bold flavor, medium size, adapted to Northeast climate",
    basePrice: 360,
  },
  {
    name: "Hirehalli Dwarf",
    slug: "hirehalli-dwarf",
    description:
      "Compact dwarf areca palm variety from Karnataka that produces early. Popular among small-scale farmers for its space efficiency and early bearing.",
    origin: "Karnataka",
    characteristics: "Small palm, early bearing, compact, good for small farms",
    basePrice: 410,
  },
];

const seedVarieties = async () => {
  try {
    await mongoose.connect(env.mongo_uri);
    console.log("Connected to MongoDB");

    for (const v of varieties) {
      await Variety.findOneAndUpdate({ slug: v.slug }, v, { upsert: true, new: true });
    }

    console.log("Seeded 12 areca nut varieties successfully");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding varieties:", error.message);
    process.exit(1);
  }
};

seedVarieties();
