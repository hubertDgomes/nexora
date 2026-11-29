import express from "express";
const router = express.Router();
import data from "../controllers/auth.controller.js";
import authUser from "../middleware/authMiddleware.js";

router.get("/getdata", data.getData);
router.post("/signup", data.signUpController);
router.post("/login", data.loginController);
router.post("/googlelogin", data.googleLoginController);
router.post("/logout", data.logoutController);
router.get("/me", authUser, data.getMe);


export default router;
