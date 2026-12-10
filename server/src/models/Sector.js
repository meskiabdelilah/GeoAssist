import mongoose from "mongoose";
const { Schema } = mongoose;

const sectorSchema = new Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
        },
        label: {
            type: String,
            required: true,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

const Sector = mongoose.model("Sector", sectorSchema);
export default Sector;
