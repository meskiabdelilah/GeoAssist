import Sector from "../src/models/Sector.js";

test("normalizes a valid sector and activates it by default", async () => {
    const sector = new Sector({ code: " casa-centre ", label: " Casablanca Centre " });

    await expect(sector.validate()).resolves.toBeUndefined();
    expect(sector.code).toBe("CASA-CENTRE");
    expect(sector.label).toBe("Casablanca Centre");
    expect(sector.isActive).toBe(true);
});

test.each(["code", "label"])("rejects missing or blank %s", async (field) => {
    const values = { code: "CASA-CENTRE", label: "Casablanca Centre" };

    for (const value of [undefined, "   "]) {
        const sector = new Sector({ ...values, [field]: value });
        await expect(sector.validate()).rejects.toHaveProperty(`errors.${field}.kind`, "required");
    }
});
