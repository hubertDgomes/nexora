import { Client } from "pg";

const con = new Client({
  host: "localhost",
  user: "postgres",
  password: "hubert",
  database: "nexora datas",
});

const dbConnector = () => {
  con
    .connect()
    .then(() => console.log("Database connected successfully"))
    .catch((err) => console.log(err));
};

export { con };
export default dbConnector;