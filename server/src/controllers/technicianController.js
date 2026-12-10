import { updateAvailability } from "../services/technicianService.js";
import { userProfile } from "../utils/userProfile.js";

export async function setAvailability(req, res) {
    const user = await updateAvailability(req.user._id, req.body);
    return res.json({ user: userProfile(user) });
}
