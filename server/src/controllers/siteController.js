import { listSites, getSite, createSite, updateSite } from "../services/siteService.js";

export async function listClientSites(req, res) {
    const sites = await listSites(req.user._id);
    return res.json({ sites });
}

export async function getClientSite(req, res) {
    const site = await getSite(req.user._id, req.params.id);
    return res.json({ site });
}

export async function createClientSite(req, res) {
    const site = await createSite(req.user._id, req.body);
    return res.status(201).json({ site });
}

export async function updateClientSite(req, res) {
    const site = await updateSite(req.user._id, req.params.id, req.body);
    return res.json({ site });
}
