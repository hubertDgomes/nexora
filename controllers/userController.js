import { con } from "../config/dbConnector.js";
import imageUpload from "../middleware/cloudinaryMiddleware.js";

const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await con.query(
      `SELECT id, username, email, google_id, display_name, bio,
            avatar_url, is_verified, is_private, created_at, updated_at FROM users WHERE id = $1`,
      [id],
    );
    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { username, display_name, bio, is_private } =
    req.body;

     const imgPath = req.file.path
    const imgUrl = await imageUpload(imgPath)

  try {
    const updatedUser = await con.query(
      `UPDATE users
       SET username = COALESCE($1, username),
           display_name = COALESCE($2, display_name),
           bio = COALESCE($3, bio),
           avatar_url = COALESCE($4, avatar_url),
           is_private = COALESCE($5, is_private),
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [username, display_name, bio, imgUrl.secure_url, is_private, id],
    );

    if (updatedUser.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(updatedUser.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const deletedUser = await con.query(
      `DELETE FROM users WHERE id = $1 RETURNING *`,
      [id],
    );

    if (deletedUser.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const followUser = async (req, res) => {
  const { id } = req.params;
  try {
    const addFollower = await con.query(
      `insert into follows (follower_id , following_id) values($1 , $2) returning * `,
      [req.user.id, id],
    );

    return res
      .status(201)
      .json({ message: "User followed", follow: addFollower.rows[0] });
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ message: "That person already follower that person" });
  }
};

const unfollowUser = async (req, res) => {
  const { id } = req.params;
  try {
    const removeFollower = await con.query(
      `delete from follows where follower_id = $1 and following_id = $2 returning * `,
      [req.user.id, id],
    );
    return res.status(200).json({ message: "Unfollowed successfully" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const isFollowing = async (req, res) => {
  const { id } = req.params;
  try {
    const checkIfFollows = await con.query(
      `select * from follow where follower_id = $1 AND following_id = $1`,
      [req.user.id, id],
    );
    return res.status(200).json({ isFollowing: checkIfFollows.rowCount > 0 });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const getFollowers = async (req, res) => {
  const { id } = req.params;
  try {
    const followers = await con.query(
      `select u.id, u.username, u.avatar_url from users u
       join follows f on u.id = f.follower_id
       where f.following_id = $1
        ORDER BY f.created_at DESC`,
      [id],
    );
    res.json(followers.rows);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const getFollowing = async (req, res) => {
  const { id } = req.params;
  try {
    const following = await con.query(
      `select u.id, u.username, u.avatar_url from users u
       join follows f on u.id = f.following_id
         where f.follower_id = $1
        ORDER BY f.created_at DESC`,
      [id],
    );
    res.json(following.rows);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const getFollowCounts = async (req, res) => {
  const { id } = req.params;
  try {
    const followersCount = await con.query(
      `select count(*) as count from follows where following_id = $1`,
      [id]
    );

    const followingCount = await con.query(
      `select count(*) as count from follows where follower_id = $1`,
      [id]
    );

    res.json({
      followers: parseInt(followersCount.rows[0].count),
      following: parseInt(followingCount.rows[0].count)
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export default {
  getUserById,
  updateUser,
  deleteUser,
  followUser,
  unfollowUser,
  isFollowing,
  getFollowers,
  getFollowing,
  getFollowCounts
};
