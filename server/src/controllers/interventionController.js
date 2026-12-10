import { listInterventions, getIntervention, createIntervention } from "../services/interventionService.js";

export async function listClientInterventions(req, res) {
    const interventions = await listInterventions(req.user._id, req.query);
    return res.json({ interventions });
}

export async function getClientIntervention(req, res) {
    const intervention = await getIntervention(req.user._id, req.params.id);
    return res.json({ intervention });
}

export async function createClientIntervention(req, res) {
    const intervention = await createIntervention(req.user._id, req.body);
    return res.status(201).json({ intervention });
}
