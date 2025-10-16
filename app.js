const express = require("express");

const { mongoConnect } = require("./connection/db");

const app = express();
const routes = require("./routes/userGet");
const postRoutes = require("./routes/userPost");
const dashboardRoutes = require("./routes/dashboadGet");
require("dotenv").config();

mongoConnect("mongodb://localhost:27017/offer-fraud-detector");

// ============================================================================
// EXPRESS ROUTES
// ============================================================================
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.use(routes);
app.use(postRoutes);
app.use(dashboardRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
