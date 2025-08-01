import UserRole from "../models/UserRole.js";
import { verifyToken } from "../utils/jwt.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Token Required" });
    }

    const decoded = verifyToken(token, process.env.JWT_SECRET);
    req.user = { _id: decoded.id };
    next();
  } catch (error) {
    res.status(403).json({ message: error.message });
  }
};

export const isAdmin = async (req, res, next) => {
  try {
    const userRole = await UserRole.findOne({
      UtenteID: req.user._id,
    }).populate("RoleID");
    if (!userRole || userRole.RoleID.Nome !== "ADMIN") {
      return res.status(403).json({ message: "Access Denied, Must Be: ADMIN" });
    }
    next();
  } catch (error) {
    next(error);
  }
};
