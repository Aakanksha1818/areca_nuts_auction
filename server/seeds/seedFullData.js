import mongoose from "mongoose";
import { env } from "../config/env.config.js";
import Variety from "../models/variety.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import bcrypt from "bcrypt";

// Sample images - using picsum.photos with different seeds for variety
const sampleImages = [
  "https://images.openai.com/static-rsc-4/tE5i8Q3k62XXSX7a9jLT60id4u2aWVV3Pnj-b4ZPFUNivceIriN9GVdaaZ5kP1Z1SMjSYkKozSaljRvwM3bqcsMMa-m3ZZ9_8XumW-jKiucA-BrD9gRoM1eAhN04-1zdFNZGjezsxXrFRZmfysHOL0XnQqcRvKJWP7fGVP65wRo?purpose=inline",
  "https://images.openai.com/static-rsc-4/J-ls3O9ZqiTLyvFqarG3MzYSjrBFRgTHjNvMc34wHdKzU7tyATlHwWEDdHffuq33xvWXswPMZRTLNcUSpv2CQx6_WrNOS9CPJ5tykQj_z1CImIBoUWbwwmRJeUsYjJEcbIBpVe2EJ2IdThJn4xj3Yz8IoEZb3bp508GxP12jVfw?purpose=inline",
  "https://images.openai.com/static-rsc-4/Rnbdl5JVvGVKlwXVUH8_I8SOimjmj2OE78WHmH76cHdHb15S3z7wyjU7so0mgmjSgtbg03ULXuZ7chQThqLlJBDjdLVtrIwHp5xfafgqYH7BSFs5k4j_Jsw33U2r9aW4JSNlEu8eIK8Z8ntay7lDH-KiRqD0HSQ2ky3kWTUGj0w?purpose=inline",
  "https://images.openai.com/static-rsc-4/_bmVR5-sVBUNf4ugNQ7bYCCzQWdLbv_L8oygST8Z32TC39dgePNK8bvvXQ6pCWD-1mAxPqA2_vshmouzs68_tuQ6YL28E9OKqJnMx15Rn-VpkvZaOrgfxAoUElvR2bJCggEZ07fKZxuV0oavbjSE7CI9jDecwO4uqy1FgP3qjDq_IGHHSsEL_zdE4oiXtm1J?purpose=inline",
  "https://images.openai.com/static-rsc-4/ORgclaIYiZBcrx4LeYxkaxSBp3-tJmXcdGR5-P8pHAt8ngrBtJ5_wmT2XgAK35WJ813cSTQTcJZkyO6DSwoXdRInRvFiZsvlY-BRrGQzQdzZRDgEWdD5WbMlKq1zE1D24LNSQ4CuKN2f8LV79IKkAuBTiqept0mZdyPFUfZFqHc?purpose=inline",
  "https://images.openai.com/static-rsc-4/W1PWjFxLVfbJkQX93yduyITxfoGCIl0fTa0LY461NMAp5FK7ZP271RYoSSolfzI1aWcEA93fzxpwJaYmJudlMgx9wbppWZsoTBF1wqlbFU62u9kDhA9qSJBKT08eIc6r3FDJEVIv4ub7H41W9DhGc99_nyNjTeWgZObFGxUOsls?purpose=inline",
];

const varieties = [
  {
    name: "White Supari (Safed)",
    slug: "white-supari",
    description: "Premium white areca nut prized for its clean appearance and mild taste. Widely used in religious ceremonies and paan preparation across North India.",
    origin: "Gujarat / Rajasthan",
    characteristics: "Light white color, smooth texture, mild flavor, low moisture",
    basePrice: 450,
    image: sampleImages[0],
  },
  {
    name: "Red Supari (Lal)",
    slug: "red-supari",
    description: "Traditional red-hued betel nut with a rich, earthy flavor. Popular across Maharashtra and southern states for daily consumption and cultural use.",
    origin: "Maharashtra",
    characteristics: "Deep red color, firm texture, strong earthy flavor",
    basePrice: 380,
    image: sampleImages[1],
  },
  {
    name: "Malabar Areca Nut",
    slug: "malabar-areca-nut",
    description: "Premium variety from the Malabar coast of Kerala. Known for superior quality, larger size, and rich taste favored in export markets.",
    origin: "Kerala (Malabar Coast)",
    characteristics: "Large size, premium quality, rich taste, export grade",
    basePrice: 580,
    image: sampleImages[2],
  },
  {
    name: "Dried Areca Nut (Chali)",
    slug: "dried-areca-nut",
    description: "Sun-dried areca nuts that are the most widely traded variety in India. Known for long shelf life and consistent quality across batches.",
    origin: "Karnataka",
    characteristics: "Hard texture, brown color, low moisture, long shelf life",
    basePrice: 420,
    image: sampleImages[3],
  },
  {
    name: "Swarnamukhi",
    slug: "swarnamukhi",
    description: "Golden premium grade areca nut from Andhra Pradesh. Named for its golden hue, this variety commands premium pricing in domestic markets.",
    origin: "Andhra Pradesh",
    characteristics: "Golden color, premium grade, aromatic, medium moisture",
    basePrice: 550,
    image: sampleImages[4],
  },
  {
    name: "Roasted Areca Nut",
    slug: "roasted-areca-nut",
    description: "Fire-roasted areca nuts with a distinctive smoky flavor and crunchy texture. Processed using traditional roasting methods from Northeast India.",
    origin: "Assam",
    characteristics: "Dark brown, smoky aroma, crunchy, enhanced shelf life",
    basePrice: 520,
    image: sampleImages[5],
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(env.mongo_uri);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await Variety.deleteMany({});
    await Product.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Create varieties
    const createdVarieties = [];
    for (const v of varieties) {
      const variety = await Variety.create(v);
      createdVarieties.push(variety);
    }
    console.log(`✅ Created ${createdVarieties.length} varieties`);

    // Create a demo seller user
    const hashedPassword = await bcrypt.hash("demo123", 10);
    let seller = await User.findOne({ email: "demo@arecabid.com" });
    if (!seller) {
      seller = await User.create({
        name: "Demo Seller",
        email: "demo@arecabid.com",
        password: hashedPassword,
        role: "user",
        isVerified: true,
      });
      console.log("✅ Created demo seller user");
    }

    // Create sample auctions with different end times
    const now = new Date();
    const sampleAuctions = [
      {
        itemName: "Premium White Supari - 100kg Lot",
        itemDescription: "High quality white supari from Gujarat. Perfect for paan making and religious ceremonies. Low moisture content, clean appearance.",
        itemCategory: "White Supari (Safed)",
        itemPhoto: sampleImages[0],
        startingPrice: 450,
        currentPrice: 475,
        itemStartDate: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
        itemEndDate: new Date(now.getTime() + 22 * 60 * 60 * 1000), // 22 hours from now
        seller: seller._id,
        variety: createdVarieties[0]._id,
        quantity: 100,
        grade: "Premium",
        origin: "Gujarat",
        moistureContent: 12,
        harvestDate: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        isSold: false,
      },
      {
        itemName: "Red Supari Premium Grade - 50kg",
        itemDescription: "Traditional red supari with rich earthy flavor. Ideal for daily consumption. Fresh harvest from Maharashtra.",
        itemCategory: "Red Supari (Lal)",
        itemPhoto: sampleImages[1],
        startingPrice: 380,
        currentPrice: 420,
        itemStartDate: new Date(now.getTime() - 5 * 60 * 60 * 1000),
        itemEndDate: new Date(now.getTime() + 43 * 60 * 60 * 1000), // 43 hours
        seller: seller._id,
        variety: createdVarieties[1]._id,
        quantity: 50,
        grade: "Premium",
        origin: "Maharashtra",
        moistureContent: 14,
        harvestDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        isSold: false,
      },
      {
        itemName: "Malabar Export Quality - 200kg",
        itemDescription: "Premium Malabar variety suitable for export. Large size, excellent quality. Bulk lot for serious traders.",
        itemCategory: "Malabar Areca Nut",
        itemPhoto: sampleImages[2],
        startingPrice: 580,
        currentPrice: 625,
        itemStartDate: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        itemEndDate: new Date(now.getTime() + 47 * 60 * 60 * 1000), // 47 hours
        seller: seller._id,
        variety: createdVarieties[2]._id,
        quantity: 200,
        grade: "Premium",
        origin: "Kerala",
        moistureContent: 11,
        harvestDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        isSold: false,
      },
      {
        itemName: "Dried Chali Areca Nut - 150kg",
        itemDescription: "Sun-dried chali variety with long shelf life. Most traded variety in Karnataka. Consistent quality.",
        itemCategory: "Dried Areca Nut (Chali)",
        itemPhoto: sampleImages[3],
        startingPrice: 420,
        currentPrice: 445,
        itemStartDate: new Date(now.getTime() - 8 * 60 * 60 * 1000),
        itemEndDate: new Date(now.getTime() + 16 * 60 * 60 * 1000), // 16 hours
        seller: seller._id,
        variety: createdVarieties[3]._id,
        quantity: 150,
        grade: "Grade A",
        origin: "Karnataka",
        moistureContent: 10,
        harvestDate: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        isSold: false,
      },
      {
        itemName: "Swarnamukhi Golden Grade - 75kg",
        itemDescription: "Premium golden Swarnamukhi variety from Andhra Pradesh. Aromatic and high quality. Limited stock available.",
        itemCategory: "Swarnamukhi",
        itemPhoto: sampleImages[4],
        startingPrice: 550,
        currentPrice: 590,
        itemStartDate: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        itemEndDate: new Date(now.getTime() + 69 * 60 * 60 * 1000), // 69 hours
        seller: seller._id,
        variety: createdVarieties[4]._id,
        quantity: 75,
        grade: "Premium",
        origin: "Andhra Pradesh",
        moistureContent: 13,
        harvestDate: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
        isSold: false,
      },
      {
        itemName: "Roasted Areca Nut Special - 30kg",
        itemDescription: "Traditional fire-roasted areca nuts with smoky flavor. Unique taste from Assam. Small batch, premium quality.",
        itemCategory: "Roasted Areca Nut",
        itemPhoto: sampleImages[5],
        startingPrice: 520,
        currentPrice: 545,
        itemStartDate: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        itemEndDate: new Date(now.getTime() + 20 * 60 * 60 * 1000), // 20 hours
        seller: seller._id,
        variety: createdVarieties[5]._id,
        quantity: 30,
        grade: "Premium",
        origin: "Assam",
        moistureContent: 8,
        harvestDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        isSold: false,
      },
    ];

    const createdAuctions = [];
    for (const auction of sampleAuctions) {
      const product = await Product.create(auction);
      createdAuctions.push(product);
    }
    console.log(`✅ Created ${createdAuctions.length} sample auctions`);

    console.log("\n🎉 Database seeded successfully!");
    console.log("\n📊 Summary:");
    console.log(`   - Varieties: ${createdVarieties.length}`);
    console.log(`   - Auctions: ${createdAuctions.length}`);
    console.log(`   - Demo User: demo@arecabid.com / demo123`);
    
    await mongoose.disconnect();
    console.log("\n✅ Disconnected from MongoDB");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
    process.exit(1);
  }
};

seedDatabase();
