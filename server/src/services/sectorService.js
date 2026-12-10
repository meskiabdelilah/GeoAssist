import Sector from "../models/Sector.js";

export async function findActiveSectors() {
    const sectors = await Sector.find({ isActive: true }, "_id code label")
        .sort({ label: 1, code: 1 })
        .lean();

    return sectors.map((sector) => ({
        id: sector._id,
        code: sector.code,
        label: sector.label,
    }));
}
