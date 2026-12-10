import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Sector from "../models/Sector.js";

const sectors = [
    { code: "CASA-CENTRE", label: "Casablanca Centre", isActive: true },
    { code: "CASA-ANFA", label: "Casablanca Anfa", isActive: true },
    { code: "CASA-HAY-HASSANI", label: "Casablanca Hay Hassani", isActive: false },
];

async function seedSectors() {
    try {
        await connectDB();
        await Sector.createIndexes();

        for (const sector of sectors) {
            const now = new Date();
            const result = await Sector.updateOne(
                { code: sector.code },
                { $setOnInsert: { ...sector, createdAt: now, updatedAt: now } },
                { upsert: true, timestamps: false },
            );

            console.log(`${result.upsertedCount ? "Created" : "Skipped"}: ${sector.code}`);
        }
    } catch (error) {
        console.error("Sector seeding failed:", error.name, error.code ?? "");
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

await seedSectors();
