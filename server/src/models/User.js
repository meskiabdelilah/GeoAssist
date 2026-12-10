import mongoose from "mongoose";
import PointSchema from "../schemas/pointSchema.js";
const {Schema} = mongoose;

function isTechnician() {
    return this.role === "technician";
}

const userSchema = new  Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },       
         password: {
            type: String,
            required: true,
            select: false,
        },
        role: {
            type: String,
            enum: ['client', 'technician'],
            required: true,
        },
        isAvailable: {
            type: Boolean,
            default: function (){
               return this.role === 'technician' ?  false :  undefined
            },
            validate: {
               validator: isTechnician,
                message: "Availability is only allowed for technicians",
            }
        },
        
        location: {
            type: PointSchema,
            validate: {
                validator: isTechnician,
                message: "Location is only allowed for technicians"
            }
        },
        positionUpdatedAt: {
            type: Date,
            validate: {
                validator: isTechnician,
                message: "Position update date is only allowed for technicians"
            }
        }
    },
    {
        timestamps: true
    }
)

userSchema.pre("validate", function() {
    if (this.location && !this.positionUpdatedAt) {
        // invalidate it accepts two parameters {(fialdName):the field where the problem are and (message): error message}
        this.invalidate(
            "positionUpdatedAt",
            "Position update date is required when location is provided"
        );
    }
    if (!this.location && this.positionUpdatedAt) {
        this.invalidate(
            "location",
        "Location is required when position update date is provided"
        )
    }
})

const User = mongoose.model('User', userSchema);
export default User;