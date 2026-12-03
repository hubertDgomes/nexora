import express from "express";
const router = express.Router();
import data from "../controllers/auth.controller.js";
import users from "../controllers/userController.js";
import authUser from "../middleware/authMiddleware.js";
import post from "../controllers/postController.js"
import comment from "../controllers/comment.controller.js"
import multer from "multer";



const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

const upload = multer({ storage });

router.get("/getdata", data.getData);
router.post("/signup", data.signUpController);
router.post("/login", data.loginController);
router.post("/googlelogin", data.googleLoginController);
router.post("/logout", data.logoutController);
router.get("/me", authUser, data.getMe);


router.get("/user/:id", users.getUserById);
router.put("/useredit/:id", authUser, upload.single("avatar_url"), users.updateUser);
router.delete("/userdelete/:id", authUser, users.deleteUser);
router.post("/follow/:id", authUser, users.followUser);
router.delete("/unfollow/:id", authUser, users.unfollowUser);
router.get("/isfollowing/:id", authUser, users.isFollowing);
router.get("/followers/:id", authUser, users.getFollowers);
router.get("/following/:id", authUser, users.getFollowing);
router.get("/followcounts/:id", authUser, users.getFollowCounts);


router.post("/uploadPost", authUser , upload.array("media",10), post.createPost)
router.get("/getpostbyid/:id", authUser, post.getPostById)
router.get("/getpostbyuser/:id", authUser, post.getPostsByUser)
router.delete("/deletepost/:id", authUser, post.deletePost)
router.post("/savepost/:id", authUser, post.savePost)
router.delete("/unsavepost/:id", authUser, post.unsavePost)
router.get("/getsavedposts", authUser, post.getSavedPosts)

router.post("/createcomment/:id", authUser, comment.createComment)
router.get("/getcomments/:id", authUser, comment.getCommentsByPost)
router.delete("/deletecomment/:id", authUser, comment.deleteComment)




export default router;
