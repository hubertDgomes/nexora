import express from "express";
import dbConnector from "./config/dbConnector.js";
import authRouter from "./routers/allRouters.js";
import cookieParser from "cookie-parser";
const app = express();

dbConnector()
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({ message: "Hello World!" });
});

app.use("/api", authRouter)


app.listen(3000, () => {
  console.log("Server is running on port 3000");
});