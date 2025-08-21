// scripts/setupDatabase.js
import fs from "fs";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/recipes_db";
const JSON_FILE_PATH = process.env.JSON_FILE_PATH || "./US_recipes.json";

async function setupDatabase() {
  const client = new MongoClient(MONGODB_URI);

  try {
    console.log("Connecting to MongoDB...");
    await client.connect();
    console.log("Connected to MongoDB successfully");

    const db = client.db();
    const collection = db.collection("recipes");

    console.log("Reading JSON file...");
    let raw = fs.readFileSync(JSON_FILE_PATH, "utf-8");

    // Replace NaN with null (valid JSON)
    raw = raw.replace(/\bNaN\b/g, "null");

    let parsed = JSON.parse(raw);

    // If JSON is object with numeric keys → convert to array
    let recipes = [];
    if (Array.isArray(parsed)) {
      recipes = parsed;
    } else if (typeof parsed === "object" && parsed !== null) {
      recipes = Object.values(parsed);
    } else {
      throw new Error("Invalid JSON format: Expected array or object with numeric keys");
    }

    console.log(`Cleaning ${recipes.length} recipes...`);

    recipes = recipes.map((r) => ({
      cuisine: r.cuisine || null,
      title: r.title || "Untitled",
      rating: isNaN(r.rating) ? null : Number(r.rating),
      prep_time: isNaN(r.prep_time) ? null : Number(r.prep_time),
      cook_time: isNaN(r.cook_time) ? null : Number(r.cook_time),
      total_time: isNaN(r.total_time) ? null : Number(r.total_time),
      description: r.description || "",
      serves: r.serves || null,
      nutrients: {
        calories: r.nutrients?.calories
          ? parseInt(r.nutrients.calories)
          : null,
        carbohydrateContent: r.nutrients?.carbohydrateContent
          ? parseInt(r.nutrients.carbohydrateContent)
          : null,
        cholesterolContent: r.nutrients?.cholesterolContent
          ? parseInt(r.nutrients.cholesterolContent)
          : null,
        fiberContent: r.nutrients?.fiberContent
          ? parseInt(r.nutrients.fiberContent)
          : null,
        proteinContent: r.nutrients?.proteinContent
          ? parseInt(r.nutrients.proteinContent)
          : null,
        saturatedFatContent: r.nutrients?.saturatedFatContent
          ? parseInt(r.nutrients.saturatedFatContent)
          : null,
        sodiumContent: r.nutrients?.sodiumContent
          ? parseInt(r.nutrients.sodiumContent)
          : null,
        sugarContent: r.nutrients?.sugarContent
          ? parseInt(r.nutrients.sugarContent)
          : null,
        fatContent: r.nutrients?.fatContent
          ? parseInt(r.nutrients.fatContent)
          : null,
      },
    }));

    console.log(`Inserting ${recipes.length} recipes into MongoDB...`);
    await collection.deleteMany({});
    await collection.insertMany(recipes);

    console.log("✅ Database setup completed successfully!");
  } catch (error) {
    console.error("Error setting up database:", error);
  } finally {
    await client.close();
  }
}

setupDatabase();
