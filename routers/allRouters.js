import express from "express";
const router = express.Router();
import data from "../controllers/auth.controller.js";
import users from "../controllers/userController.js";
import authUser from "../middleware/authMiddleware.js";

router.get("/getdata", data.getData);
router.post("/signup", data.signUpController);
router.post("/login", data.loginController);
router.post("/googlelogin", data.googleLoginController);
router.post("/logout", data.logoutController);
router.get("/me", authUser, data.getMe);

router.get("/user/:id", users.getUserById);
router.put("/useredit/:id", authUser, users.updateUser);
router.delete("/userdelete/:id", authUser, users.deleteUser);
router.post("/follow/:id", authUser, users.followUser);
router.delete("/unfollow/:id", authUser, users.unfollowUser);
router.get("/isfollowing/:id", authUser, users.isFollowing);
router.get("/followers/:id", authUser, users.getFollowers);
router.get("/following/:id", authUser, users.getFollowing);
router.get("/followcounts/:id", authUser, users.getFollowCounts);


export default router;
