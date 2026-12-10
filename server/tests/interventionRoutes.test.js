import request from "supertest";
import app from "../src/app.js";

test("requires authentication to list or create intervention reports", async () => {
    expect((await request(app).get("/api/interventions")).status).toBe(401);
    expect((await request(app).post("/api/interventions")).status).toBe(401);
});
