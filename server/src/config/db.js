import mongoose from "mongoose";

async function connectDB() { 
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
        throw new Error("MONGO_URI environment variable is required");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Successfully connected to MongoDB");
}

export default connectDB