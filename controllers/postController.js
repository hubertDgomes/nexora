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

export default { createPost };
