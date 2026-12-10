import { z } from "zod";

export const interventionSchema = z.object({
    title: z.string().trim().min(1, "Enter a title."),
    description: z.string().trim().min(1, "Describe the issue."),
    site: z.string().min(1, "Select a site."),
});
