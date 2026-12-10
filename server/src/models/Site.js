import mongoose from "mongoose";
import PointSchema from "../schemas/pointSchema.js";
const { Schema } = mongoose;

const siteSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        address: {
            type: String,
            required: true,
            trim: true,
        },
        client: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        sector: {
            type: Schema.Types.ObjectId,
            ref: "Sector",
            required: true,
        },
        hasReports: {
            type: Boolean,
            default: false,
        },
        pendingReport: {
            type: Schema.Types.ObjectId,
            select: false,
        },
        location: {
            type: PointSchema,
            required: true,
        },
    },
    { timestamps: true },
);

const Site = mongoose.model("Site", siteSchema);
export default Site;
