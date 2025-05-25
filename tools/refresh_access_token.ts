const refreshAccessToken = async () => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`, {
            method: "POST",
            credentials: "include", // Include cookies in the request
        });

        if (!response.ok) {
            return false;
        }
        return true;
    } catch (error) {
        console.error("Error refreshing access token:", error);
        return false;
    }
};