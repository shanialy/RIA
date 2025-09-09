import { Router } from "express";
import {
  getProfile,
  login,
  forgotPassword,
  signup,
  updateProfile,
  resetPassword
} from "../controllers/authController";
import { handleMediaFilesLocal } from "../utils/Mutlipart";
import { checkAuth } from "../middleware/checkAuth";

const router = Router();

router.post("/signup", signup);
router.put(
  "/update-profile",
  checkAuth,
  handleMediaFilesLocal.single("profilePicture"),
  updateProfile
);
router.post("/login", login);
router.get("/profile", checkAuth, getProfile);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login to the application
 *     tags: [Authentication Flow]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successful login
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal Server Error
 */
