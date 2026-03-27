import mongoose from "mongoose";
import dotenv from "dotenv";
import { Category } from "./models/categorySchema.js";
import { User } from "./models/userSchema.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

async function testCategories() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected!");

    // Find all merchants
    const merchants = await User.find({ role: "merchant" });
    console.log(`\n📊 Found ${merchants.length} merchant(s):`);
    merchants.forEach((m, i) => {
      console.log(`  ${i + 1}. ${m.name} (${m.email}) - ID: ${m._id}`);
    });

    if (merchants.length === 0) {
      console.log("\n❌ No merchants found! Please create a merchant account first.");
      process.exit(0);
    }

    // Check categories for each merchant
    for (const merchant of merchants) {
      const categories = await Category.find({ merchant: merchant._id });
      console.log(`\n📂 Categories for ${merchant.name}:`);
      console.log(`   Count: ${categories.length}`);
      
      if (categories.length > 0) {
        categories.forEach((cat, i) => {
          console.log(`   ${i + 1}. ${cat.name} - "${cat.description}"`);
          console.log(`      Image: ${cat.image ? 'Yes' : 'No'}`);
          console.log(`      Created: ${cat.createdAt}`);
        });
      } else {
        console.log(`   ⚠️  No categories found for this merchant`);
      }
    }

    // Show all categories in database
    const allCategories = await Category.find().populate('merchant', 'name email');
    console.log(`\n📋 ALL categories in database (${allCategories.length}):`);
    allCategories.forEach((cat, i) => {
      console.log(`  ${i + 1}. ${cat.name} | Merchant: ${cat.merchant?.name || 'Unknown'} | ID: ${cat._id}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

testCategories();
