import request from "supertest";
import app from "../src/app.js";

test("requires authentication to change availability", async () => {
    expect((await request(app).patch("/api/technicians/me/availability")).status).toBe(401);
});
