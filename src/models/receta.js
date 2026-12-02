// src/models/receta.js
// Receta de preparación. Se relaciona con la colección "variedades" (variedad)
// y con "usuarios" (creadoPor).
const mongoose = require("mongoose");

const METODOS = ["espresso", "v60", "chemex", "prensa-francesa", "aeropress", "moka", "cold-brew", "sifon"];
const MOLIENDAS = ["extrafina", "fina", "media", "media-gruesa", "gruesa"];

const recetaSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
      minlength: [3, "El nombre debe tener al menos 3 caracteres"]
    },
    metodo: {
      type: String,
      required: [true, "El método es obligatorio"],
      enum: { values: METODOS, message: "Método no válido" }
    },
    variedad: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Variedad",
      required: [true, "La variedad es obligatoria"]
    },
    gramosCafe: {
      type: Number,
      required: [true, "Los gramos de café son obligatorios"],
      min: [1, "Mínimo 1 g de café"]
    },
    mlAgua: {
      type: Number,
      required: [true, "Los ml de agua son obligatorios"],
      min: [1, "Mínimo 1 ml de agua"]
    },
    temperaturaC: {
      type: Number,
      min: [0, "La temperatura mínima es 0 °C"],
      max: [100, "La temperatura máxima es 100 °C"]
    },
    tiempoSegundos: {
      type: Number,
      min: [1, "El tiempo mínimo es 1 segundo"]
    },
    molienda: {
      type: String,
      enum: { values: MOLIENDAS, message: "Molienda no válida" }
    },
    pasos: {
      type: [String],
      default: []
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario"
    }
  },
  { timestamps: true }
);

// Ratio café:agua calculado (no se guarda en la base). Ej.: 1:16
recetaSchema.virtual("ratio").get(function () {
  if (!this.gramosCafe || !this.mlAgua) return undefined;
  return `1:${(this.mlAgua / this.gramosCafe).toFixed(1)}`;
});

recetaSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model("Receta", recetaSchema, "recetas");
module.exports.METODOS = METODOS;
module.exports.MOLIENDAS = MOLIENDAS;
