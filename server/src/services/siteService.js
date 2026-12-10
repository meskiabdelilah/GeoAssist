import Site from "../models/Site.js";
import Sector from "../models/Sector.js";
import { httpError, requireObjectId } from "../utils/httpError.js";

const siteFields = ["name", "address", "sector", "location"];

function validateSiteInput(body, creating) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw httpError(400, "Provide a site object.");
    }

    const fields = Object.keys(body);
    if (!fields.length || fields.some((field) => !siteFields.includes(field))) {
        throw httpError(400, "Provide only name, address, sector or location.");
    }
    if (creating && siteFields.some((field) => !Object.hasOwn(body, field))) {
        throw httpError(400, "Name, address, sector and location are required.");
    }

    for (const field of ["name", "address"]) {
        if (Object.hasOwn(body, field) && (typeof body[field] !== "string" || !body[field].trim())) {
            throw httpError(400, `${field === "name" ? "Name" : "Address"} is required.`);
        }
    }

    if (Object.hasOwn(body, "sector")) requireObjectId(body.sector, "sector ID");
    if (Object.hasOwn(body, "location")) {
        const location = body.location;
        const coordinates = location?.coordinates;
        if (!location || typeof location !== "object" || Array.isArray(location) ||
            Object.keys(location).some((field) => !["type", "coordinates"].includes(field)) ||
            location.type !== "Point" || !Array.isArray(coordinates) ||
            coordinates.length !== 2 || !coordinates.every(Number.isFinite)) {
            throw httpError(400, "Location must be a Point with numeric longitude and latitude.");
        }
    }
}

async function requireActiveSector(id) {
    if (!await Sector.exists({ _id: id, isActive: true })) {
        throw httpError(400, "Select an existing active sector.");
    }
}

const sectorFields = "code label isActive";

export function listSites(client) {
    return Site.find({ client }).sort({ name: 1, _id: 1 }).populate("sector", sectorFields);
}

export async function getSite(client, id) {
    requireObjectId(id, "site ID");
    const site = await Site.findOne({ _id: id, client }).populate("sector", sectorFields);
    if (!site) throw httpError(404, "Site not found.");
    return site;
}

export async function createSite(client, input, seedId) {
    validateSiteInput(input, true);
    await requireActiveSector(input.sector);
    const site = await Site.create({ ...input, client, ...(seedId ? { _id: seedId } : {}) });
    return site.populate("sector", sectorFields);
}

export async function updateSite(client, id, input) {
    validateSiteInput(input, false);
    const site = await getSite(client, id);
    if (input.sector && String(site.sector?._id) !== input.sector.toLowerCase()) {
        await requireActiveSector(input.sector);
    }
    site.set(input);
    await site.save();
    return site.populate("sector", sectorFields);
}
