const express = require("express");
const cors = require("cors");

const usersRoutes = require("./routes/users.routes");
const itemsRoutes = require("./routes/items.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", usersRoutes);
app.use("/api", itemsRoutes);

app.get("/", (req, res) => res.send("API OK ✅"));

module.exports = app;
