import { findActiveSectors } from "../services/sectorService.js";

export async function getActiveSectors(req, res) {
    try {
        const sectors = await findActiveSectors();
        return res.status(200).json({ sectors });
    } catch (error) {
        console.error("Could not list active sectors:", error.name);
        return res.status(500).json({ message: "Internal server error" });
    }
}
