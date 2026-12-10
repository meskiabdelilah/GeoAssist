import express from "express";
import  cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import sectorRoutes from "./routes/sectorRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";
import interventionRoutes from "./routes/interventionRoutes.js";

const app = express();

app.use(express.json());
app.use(cors({
    origin: "http://localhost:5173"
}));

app.get("/api/health", (req, res)=> {
    res.json({
        status: "ok"
    })
});

app.use("/api/auth", authRoutes);
app.use("/api/sectors", sectorRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/interventions", interventionRoutes);



export default app;
