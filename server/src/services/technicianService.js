import User from "../models/User.js";
import { httpError } from "../utils/httpError.js";

export async function updateAvailability(id, input) {
    if (!input || typeof input.isAvailable !== "boolean" || Object.keys(input).length !== 1) {
        throw httpError(400, "Provide only a Boolean isAvailable value.");
    }

    const technician = await User.findOne({ _id: id, role: "technician" });
    if (!technician) throw httpError(404, "Technician not found.");
    technician.isAvailable = input.isAvailable;
    await technician.save();
    return technician;
}
