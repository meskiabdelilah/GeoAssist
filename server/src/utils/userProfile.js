export function userProfile(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...(user.role === "technician" ? { isAvailable: user.isAvailable ?? false } : {}),
    };
}
