// src/models/variedad.js
// Variedad de café (por ejemplo: Caturra, Geisha, Castillo, Bourbon Rosado)
const mongoose = require("mongoose");

const ESPECIES = ["arabica", "robusta", "liberica"];
const PROCESOS = ["lavado", "natural", "honey", "anaerobico"];

const variedadSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      unique: true,
      trim: true,
      minlength: [2, "El nombre debe tener al menos 2 caracteres"]
    },
    especie: {
      type: String,
      required: [true, "La especie es obligatoria"],
      enum: { values: ESPECIES, message: "Especie no válida" }
    },
    origen: {
      type: String,
      required: [true, "El origen es obligatorio"],
      trim: true
    },
    proceso: {
      type: String,
      required: [true, "El proceso es obligatorio"],
      enum: { values: PROCESOS, message: "Proceso no válido" }
    },
    altitudMsnm: {
      type: Number,
      min: [0, "La altitud no puede ser negativa"],
      max: [3000, "La altitud máxima es 3000 msnm"]
    },
    notasSabor: {
      type: [String],
      default: []
    },
    puntajeSca: {
      type: Number,
      min: [0, "El puntaje mínimo es 0"],
      max: [100, "El puntaje máximo es 100"]
    }
  },
  { timestamps: true }
);

variedadSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model("Variedad", variedadSchema, "variedades");
module.exports.ESPECIES = ESPECIES;
module.exports.PROCESOS = PROCESOS;
