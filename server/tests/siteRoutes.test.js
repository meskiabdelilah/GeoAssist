import request from "supertest";
import app from "../src/app.js";

test.each(["get", "post", "patch"])("site %s requires authentication", async (method) => {
    const path = method === "patch" ? "/api/sites/507f1f77bcf86cd799439011" : "/api/sites";
    expect((await request(app)[method](path)).status).toBe(401);
});
