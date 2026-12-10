import mongoose from "mongoose";
import Site from "../src/models/Site.js";

const validSite = {
    name: " Workshop ",
    address: " 10 Example Street ",
    client: new mongoose.Types.ObjectId(),
    sector: new mongoose.Types.ObjectId(),
    location: { type: "Point", coordinates: [-7.6, 33.6] },
};

test("accepts a GeoJSON Point and trims the site's text fields", async () => {
    const site = new Site(validSite);

    await expect(site.validate()).resolves.toBeUndefined();
    expect(site.name).toBe("Workshop");
    expect(site.address).toBe("10 Example Street");
    expect(site.location.coordinates).toEqual([-7.6, 33.6]);
});

test.each(["name", "address", "client", "sector", "location"])(
    "rejects a site without %s",
    async (field) => {
        const site = new Site({ ...validSite, [field]: undefined });
        await expect(site.validate()).rejects.toHaveProperty(`errors.${field}.kind`, "required");
    },
);

test.each([
    [[-181, 33.6]],
    [[-7.6, 91]],
    [[-7.6]],
    [[null, 33.6]],
])("rejects invalid coordinates %j", async (coordinates) => {
    const site = new Site({ ...validSite, location: { type: "Point", coordinates } });
    await expect(site.validate()).rejects.toHaveProperty(["errors", "location.coordinates"]);
});
