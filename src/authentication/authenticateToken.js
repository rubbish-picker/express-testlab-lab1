import { verifyToken } from "../utils/jsonWebToken";

export async function loginCheck(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).send({ message: "No token provided" });
    }
    
    try {
        const decoded = await verifyToken(token);
        if(!decoded) {
            return res.status(401).send({ message: "Invalid or expired token" });
        }

        req.body.user = decoded;
        next();
    } catch (err) {
        return res.status(500).send({ message: "Unexpected Error!" ,error: err});
    }
}