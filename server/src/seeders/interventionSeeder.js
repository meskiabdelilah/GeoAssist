import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";
import { createIntervention } from "../services/interventionService.js";

const reports = [
    ["Intermittent network access", "The wired terminal loses its connection during the morning shift."],
    ["Entry reader unresponsive", "The badge reader at the main entrance no longer responds."],
    ["Workshop console offline", "The maintenance console does not start after a normal reboot."],
    ["Damaged equipment cabinet", "The cabinet door no longer closes properly."],
    ["Unstable local Wi-Fi", "Staff lose connectivity in the meeting room."],
    ["Loading dock sensor fault", "The dock sensor intermittently reports that the gate is open."],
    ["Printer error", "The administration printer displays an error and stops printing."],
    ["Power supply warning", "The equipment rack battery reports a replace-soon warning."],
    ["Cooling control alert", "The equipment room shows a recurring temperature control warning."],
    ["Intercom audio issue", "The reception intercom has no sound at the visitor entrance."],
];

try {
    await connectDB();
    for (const [index, [title, description]] of reports.entries()) {
        const id = `6300000000000000000000${String(index + 1).padStart(2, "0")}`;
        if (await Intervention.exists({ _id: id })) {
            console.log(`Skipped: ${title}`);
            continue;
        }

        const siteId = `62000000000000000000000${index % 6 + 1}`;
        const site = await Site.findById(siteId);
        if (!site) throw new Error("Run the site seeder first.");
        await createIntervention(site.client, { title, description, site: siteId }, id);
        console.log(`Created: ${title}`);
    }
} catch (error) {
    console.error("Intervention seeding failed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
