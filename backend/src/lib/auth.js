const jwt = require("jsonwebtoken");


/* 
 Auth middleware, return jwt=> req.user
*/
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    
    // Check if header exists and starts with Bearer
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            reason: "No token provided or invalid format"
        });
    }

    const token = authHeader.split(" ")[1]; // Get the actual token part

    try {
        const jwtDecoded = jwt.verify(token, process.env.JWT_KEY);
        req.user = jwtDecoded;
        next();
    } catch (err) {
        console.log("JWT Verification Failed:", err.message);
        return res.status(401).json({
            success: false,
            reason: "Invalid or expired token"
        });
    }
}

module.exports = authMiddleware;