import express from "express";
import dbConnector from "./config/dbConnector.js";
import authRouter from "./routers/allRouters.js";
import cookieParser from "cookie-parser";
import path from "path"
import { fileURLToPath } from "url"


const app = express();

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({ message: "Hello World!" });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

dbConnector()
app.use("/api", authRouter)


app.listen(3000, () => {
  console.log("Server is running on port 3000");
});