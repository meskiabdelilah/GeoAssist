import mongoose from "mongoose";
import Intervention, { INTERVENTION_STATUSES } from "../models/Intervention.js";
import Site from "../models/Site.js";
import Sector from "../models/Sector.js";
import { httpError, requireObjectId } from "../utils/httpError.js";

const reportReferences = [
    { path: "site", select: "name" },
    { path: "sector", select: "code label isActive" },
];

export function listInterventions(client, query) {
    const filter = { client };
    if (query.status !== undefined) {
        if (!INTERVENTION_STATUSES.includes(query.status)) throw httpError(400, "Invalid intervention status.");
        filter.status = query.status;
    }
    for (const field of ["site", "sector"]) {
        if (query[field] !== undefined) {
            requireObjectId(query[field], `${field} ID`);
            filter[field] = query[field];
        }
    }

    return Intervention.find(filter)
        .select("title site sector status createdAt")
        .sort({ createdAt: -1, _id: -1 })
        .populate(reportReferences);
}

export async function getIntervention(client, id) {
    requireObjectId(id, "intervention ID");
    const intervention = await Intervention.findOne({ _id: id, client }).populate(reportReferences);
    if (!intervention) throw httpError(404, "Intervention not found.");
    return intervention;
}

export async function createIntervention(client, input, seedId) {
    if (!input || typeof input !== "object" || Array.isArray(input) ||
        Object.keys(input).some((key) => !["title", "description", "site"].includes(key))) {
        throw httpError(400, "Provide only a title, description and site.");
    }
    if (typeof input.title !== "string" || !input.title.trim() ||
        typeof input.description !== "string" || !input.description.trim()) {
        throw httpError(400, "Title and description are required.");
    }
    requireObjectId(input.site, "site ID");

    const reportId = seedId ?? new mongoose.Types.ObjectId();
    const siteFilter = { _id: input.site, client };
    const site = await Site.findOneAndUpdate(
        { ...siteFilter, pendingReport: { $exists: false } },
        { $set: { pendingReport: reportId } },
        { returnDocument: "after", timestamps: false },
    );
    if (!site) {
        if (!await Site.exists(siteFilter)) throw httpError(404, "Site not found.");
        throw httpError(409, "A report is already being prepared for this site. Try again later.");
    }

    const claim = { ...siteFilter, pendingReport: reportId };
    let insertStarted = false;
    try {
        if (!await Sector.exists({ _id: site.sector, isActive: true })) {
            throw httpError(400, "This site's sector is inactive or unavailable.");
        }

        const now = new Date();
        insertStarted = true;
        const intervention = await Intervention.create({
            _id: reportId,
            title: input.title,
            description: input.description,
            site: site._id,
            client,
            sector: site.sector,
            location: site.location,
            status: "pending",
            createdAt: now,
            history: [{ status: "pending", actor: client, createdAt: now }],
        });
        await Site.updateOne(
            claim,
            { $set: { hasReports: true }, $unset: { pendingReport: "" } },
            { timestamps: false },
        );
        return intervention.populate(reportReferences);
    } catch (error) {
        // Once the insert starts, a DB error may arrive after the report was saved.
        if (!insertStarted || error.name === "ValidationError" || error.code === 11000) {
            await Site.updateOne(claim, { $unset: { pendingReport: "" } }, { timestamps: false });
        }
        throw error;
    }
}
