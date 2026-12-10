import { z } from "zod";

function coordinate(min, max, label) {
    return z.string().trim().min(1, `Enter a ${label}.`)
        .transform(Number)
        .pipe(z.number().min(min).max(max));
}

export const siteSchema = z.object({
    name: z.string().trim().min(1, "Enter the site name."),
    address: z.string().trim().min(1, "Enter the address."),
    sector: z.string().min(1, "Select a sector."),
    longitude: coordinate(-180, 180, "longitude"),
    latitude: coordinate(-90, 90, "latitude"),
});
