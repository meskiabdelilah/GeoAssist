import mongoose from "mongoose";

export function httpError(status, message) {
    return Object.assign(new Error(message), { status });
}

export function requireObjectId(value, label) {
    if (typeof value !== "string" || !mongoose.isObjectIdOrHexString(value)) {
        throw httpError(400, `Invalid ${label}.`);
    }
}

export function resourceError(error, req, res, next) {
    if (res.headersSent) return next(error);
    if (error.name === "ValidationError") {
        return res.status(400).json({ message: Object.values(error.errors)[0].message });
    }
    if ([400, 401, 403, 404, 409].includes(error.status)) {
        return res.status(error.status).json({ message: error.message });
    }
    console.error("Resource request failed:", error.name);
    return res.status(500).json({ message: "Internal server error" });
}
