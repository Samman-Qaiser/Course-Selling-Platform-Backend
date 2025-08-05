import jwt from 'jsonwebtoken';

export const authUser = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ success: false, message: "Token missing, please login" });
    }

    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);
    
    if (!tokenDecode?.id) {
      return res.status(401).json({ success: false, message: "Invalid token structure" });
    }
 if (!req.body) {
      req.body = {};
    }

    req.body.userid = tokenDecode.id;
    next(); // Call controller
  } catch (error) {
    console.error("JWT Error:", error.message); // 👈 Logs actual error
    return res.status(400).json({ success: false, message: "Token verification failed", error: error.message });
  }
};

