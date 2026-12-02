// src/app.js
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const env = require("./config/env");
const authRoutes = require("./routes/auth");
const variedadesRoutes = require("./routes/variedades");
const recetasRoutes = require("./routes/recetas");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/error");

const app = express();

app.use(cors());
if (env.NODE_ENV !== "test") app.use(morgan("dev"));
app.use(express.json({ limit: "10kb" }));

app.get("/api/salud", (req, res) => {
  res.status(200).json({ estado: "ok", servicio: "barismo-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/variedades", variedadesRoutes);
app.use("/api/recetas", recetasRoutes);

// Siempre al final y en este orden: primero el 404, después el manejador de errores
app.use(notFound);
app.use(errorHandler);

module.exports = app;
