import { con } from "../config/dbConnector.js";
import imageUpload from "../middleware/cloudinaryMiddleware.js";

const createPost = async (req, res) => {
  const caption = req.body.caption?.trim() ?? "";
  const files = req.files ?? [];

  if (files.length === 0 && !caption) {
    return res.status(400).json({ message: "Add a caption or upload media." });
  }

  const types = files.map((file) => {
    if (file.mimetype.startsWith("image/")) return "image";
    if (file.mimetype.startsWith("video/")) return "video";
    return null;
  });

  if (types.some((type) => type === null)) {
    return res
      .status(400)
      .json({ message: "Only images or videos are allowed." });
  }

  if (new Set(types).size > 1) {
    return res
      .status(400)
      .json({ message: "Use either images or videos in one post, not both." });
  }
  const type = types[0] ?? null;

  try {
    const media = await Promise.all(
      files.map(async (file, index) => {
        const uploaded = await imageUpload(file.path, types[index]);
        return { type: types[index], url: uploaded.secure_url };
      }),
    );

    const createPost = await con.query(
      `insert into posts (user_id, type, caption, media) values ($1, $2, $3, $4::jsonb) returning *`,
      [req.user.id, type, caption, JSON.stringify(media)],
    );
    res
      .status(201)
      .json({ message: "Post created successfully", post: createPost.rows[0] });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPostById = async (req, res) => {
  const { id } = req.params;
  try {
    const getPostById = await con.query(`select * from posts where id = $1`, [
      id,
    ]);
    res.status(201).json(getPostById.rows);
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPostsByUser = async (req, res) => {
  const { id } = req.params;
  try {
    const getPostsByUser = await con.query(
      `select * from posts where user_id = $1`,
      [id],
    );
    res.status(201).json(getPostsByUser.rows);
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deletePost = async (req, res) => {
  const { id } = req.params;
  try {
    const deletPost = await con.query(
      `delete from posts where id = $1 and user_id = $2`,
      [id, req.user.id],
    );
    res.status(201).json({ message: "Post has been deleted" });
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const savePost = async (req, res) => {
  const { id } = req.params;
  try {
    const savePost = await con.query(
      `insert into saves(user_id , post_id) values($1, $2) ON CONFLICT DO NOTHING returning *`,
      [req.user.id, id],
    );
    res.status(201).json({ message: "Post has been saved", saved: savePost.rows });
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const unsavePost = async (req, res) => {
  const { id } = req.params;
  try {
    const unsavePost = await con.query(
      `DELETE FROM saves WHERE user_id = $1 AND post_id = $2`,
      [req.user.id, id],
    );
    res
      .status(201)
      .json({ message: "Post has been unsaved", unSaved: unsavePost });
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getSavedPosts = async (req, res) => {
  try {
    const savedPosts = await con.query(
      `SELECT p.* FROM posts p INNER JOIN saves s ON p.id = s.post_id WHERE s.user_id = $1`,
      [req.user.id],
    );
    res.status(201).json(savedPosts.rows);
  } catch (err) {
    console.error("Error fetching saved posts:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

export default {
  createPost,
  getPostById,
  getPostsByUser,
  deletePost,
  savePost,
  unsavePost,
  getSavedPosts,
};
