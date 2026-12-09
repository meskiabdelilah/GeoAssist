import mongoose from "mongoose";
const {Schema} = mongoose;

const PointSchema = new Schema(
    {
        type: {
            type: String,
            required: true,
            enum: ["Point"],
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: function (value) {
                    // Number is finite for evete null on longtitude and latitude
                    return (
                        // Check the number of coordinates
                        value.length === 2 &&

                        // Check if coordinates are finite numbers
                        Number.isFinite(value[0]) && 
                        Number.isFinite(value[1]) && 
                    
                        // Validate longitude range
                        value[0] >= -180 && 
                        value[0]<= 180  &&
                        
                        // validate latitude range
                        value[1] >= -90 &&
                        value[1]<= 90
                    );
                },
                message: "Invalid geographic coordinates",            
            }
        },
    },
    {
        _id: false
    }
) 

export default PointSchema;