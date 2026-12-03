import { con } from "../config/dbConnector";

const createComment = async (req, res) => {
  const { id } = req.params;
  const { body } = req.body;
  if (!body) {
    return res.status(400).json({ message: "Comment is required" });
  }
  try {
    const newComment = await con.query(
      `insert into comments (user_id, post_id, body) values ($1, $2, $3) returning *`,
      [req.user.id, id, body],
    );
    res.status(201).json(newComment.rows[0]);
  } catch (err) {
    console.error("Error creating comment:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getCommentsByPost = async (req, res) => {
  const { id } = req.params;
  try {
    const comments = await con.query(
      `select c.*, u.username from comments as c INNER JOIN users as u ON c.user_id = u.id where c.post_id = $1 order by c.created_at desc`,
      [id],
    );
    res.status(200).json(comments.rows);
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteComment = async (req, res) => {
  const { id } = req.params;
  try {
    const deleteComment = await con.query(
      `delete from comments where id = $1 and user_id = $2 returning *`,
      [id, req.user.id],
    );
    if (deleteComment.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "Comment not found or unauthorized" });
    }
    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("Error deleting comment:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

export default {
  createComment,
  getCommentsByPost,
  deleteComment,
};
