import { Router } from "express";
import {
  register,
  login,
  refresh,
  getProfile,
  adminAccess,
} from "../controllers/authcontrollers.js";
import { authMiddleware, isAdmin } from "../middleware/authmiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.get("/profile", authMiddleware, getProfile);
router.get("/admin", authMiddleware, isAdmin, adminAccess);

export default router;
