import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "../models/User.js";

dotenv.config();

const users = [
    {
        name: "Client 1",
        email: "client1@geoassist.test",
        password: "Client123!",
        role: "client",
    },
    {
        name: "Client 2",
        email: "client2@geoassist.test",
        password: "Client123!",
        role: "client",
    },
    {
        name: "Technician 1",
        email: "tech1@geoassist.test",
        password: "Tech123!",
        role: "technician",
    },
    {
        name: "Technician 2",
        email: "tech2@geoassist.test",
        password: "Tech123!",
        role: "technician",
    },
];

async function seedUsers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        for (const user of users) {
            const existingUser = await User.findOne({
                email: user.email,
            });

            if (existingUser) {
                console.log(`Skipped: ${user.email}`);
                continue;
            }

            const hashedPassword = await bcrypt.hash(
                user.password,
                12
            );

            await User.create({
                ...user,
                password: hashedPassword,
            });

            console.log(`Created: ${user.email}`);
        }

        console.log("User seeding completed");
    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedUsers();