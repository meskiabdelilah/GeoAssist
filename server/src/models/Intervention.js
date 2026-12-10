import mongoose from "mongoose";
import PointSchema from "../schemas/pointSchema.js";
const { Schema } = mongoose;

export const INTERVENTION_STATUSES = ["pending", "assigned", "in_progress", "completed"];

const noteSchema = new Schema({
    text: { type: String, required: true, trim: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: { type: Date, default: Date.now },
});

const historySchema = new Schema({
    status: { type: String, enum: INTERVENTION_STATUSES, required: true },
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: { type: Date, required: true },
});

const interventionSchema = new Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    site: { type: Schema.Types.ObjectId, ref: "Site", required: true },
    sector: { type: Schema.Types.ObjectId, ref: "Sector", required: true },
    technician: { type: Schema.Types.ObjectId, ref: "User", default: null },
    location: { type: PointSchema, required: true },
    status: { type: String, enum: INTERVENTION_STATUSES, default: "pending", required: true },
    closedAt: { type: Date, default: null },
    notes: [noteSchema],
    history: {
        type: [historySchema],
        validate: {
            validator: (events) => events.length > 0,
            message: "An initial history event is required.",
        },
    },
}, { timestamps: true });

export default mongoose.model("Intervention", interventionSchema);
