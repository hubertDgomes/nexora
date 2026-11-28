import express from "express";
const router = express.Router();
import data from "../controllers/auth.controller.js";

router.get("/getdata", data.getData);
router.post("/signup", data.signUpController);
router.post("/login", data.loginController);
router.post("/googlelogin", data.googleLoginController);



export default router;
