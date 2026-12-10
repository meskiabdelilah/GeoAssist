import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Site from "../models/Site.js";
import Sector from "../models/Sector.js";
import User from "../models/User.js";
import { createSite } from "../services/siteService.js";

const samples = [
    ["Atlas Service Center", "Boulevard Mohammed V", -7.615, 33.594],
    ["Central Maintenance Office", "Rue Allal Ben Abdellah", -7.617, 33.592],
    ["Racine Workshop", "Boulevard d’Anfa", -7.638, 33.587],
    ["Anfa Operations Hub", "Boulevard de la Corniche", -7.660, 33.599],
    ["Palmier Service Depot", "Rue de l’Atlas", -7.631, 33.579],
    ["City Support Office", "Boulevard Hassan II", -7.620, 33.585],
];

try {
    await connectDB();

    for (const [index, [name, address, longitude, latitude]] of samples.entries()) {
        const id = `62000000000000000000000${index + 1}`;
        if (await Site.exists({ _id: id })) {
            console.log(`Skipped: ${name}`);
            continue;
        }

        const email = index < 3 ? "client1@geoassist.test" : "client2@geoassist.test";
        const sectorCode = index === 2 || index === 3 ? "CASA-ANFA" : "CASA-CENTRE";
        const client = await User.findOne({ email, role: "client" });
        const sector = await Sector.findOne({ code: sectorCode, isActive: true });
        if (!client || !sector) throw new Error("Seed users and active sectors first.");

        await createSite(client._id, {
            name,
            address,
            sector: String(sector._id),
            location: { type: "Point", coordinates: [longitude, latitude] },
        }, id);
        console.log(`Created: ${name}`);
    }
} catch (error) {
    console.error("Site seeding failed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
