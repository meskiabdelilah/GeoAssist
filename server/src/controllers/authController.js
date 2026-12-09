import { login } from "../services/authService.js";

export const loginController = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        const result = await login(email, password);

        return res.status(200).json(result);

    } catch (error) {
        if (error.message === "Invalid email or password") {
            return res.status(401).json({
                message: error.message,
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
};


export const meController = (req, res) => {
    const user = req.user;

    return res.status(200).json({
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    });
};