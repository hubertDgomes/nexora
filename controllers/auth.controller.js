import { con } from "../config/dbConnector.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const getData = async (req, res) => {
  try {
    const result = await con.query("select * from userinfo");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const signUpController = async (req, res) => {
  const { email, password, username } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await con.query(
      "INSERT INTO users (email, password_hash, username,) VALUES ($1, $2, $3, $4) RETURNING *",
      [email, hashedPassword, username],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const loginController = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const user = await con.query("SELECT * FROM users WHERE email = $1", [email]);
  if (user.rows.length === 0) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const isMatch = await bcrypt.compare(password, user.rows[0].password_hash);
  if (!isMatch) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = jwt.sign(
    { id: user.rows[0].id, email: user.rows[0].email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.json({ user: user.rows[0], token });
};

const googleLoginController = async (req, res) => {
  try {
    const { credential } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { sub, email, name, picture, email_verified } = ticket.getPayload();
    if (!email_verified) {
      return res.status(400).json({ message: "Google email not verified" });
    }

    let user = await con.query("select * from users where email : $1", [email]);

    if (!user) {
      const newUser = await con.query(
        `insert into users(username, email, google_id,avatar_url)
      values($1 , $2 ,$3 ,$4) returning *`[(name, email, sub, picture)],
      );
      user = newUser.rows[0];
    } else if (!user.google_id) {
      const updated = await con.query(
        `UPDATE users
         SET google_id = $1,
             avatar_url = COALESCE(avatar_url, $2),
             is_verified = true,
             updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [sub, picture || null, user.id],
      );
      user = updated.rows[0];
    }
    const token = jwt.sign(
      { id: user.id, name: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    return res.status(200).json({
      message: "Login Successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
        is_verified: user.is_verified,
      },
      token,
    });
  } catch (err) {
    res.status(401).json({ message: "Invalid Google token" });
  }
};

const logoutController = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
  });
  return res.status(200).json({ message: "Logout Successfully!" });
};

const getMe = async (req, res) => {
  const checkUser = await con.query(
    `SELECT id,
     username,
     email,
     google_id,
     display_name,
     bio,
     avatar_url,
     is_verified,
     is_private,
     created_at,
     updated_at FROM users WHERE id = $1`,
    [req.user.id],
  );
  return res.status(200).json(checkUser.rows[0]);
};

export default {
  getData,
  signUpController,
  loginController,
  googleLoginController,
  logoutController,
  getMe,
};
