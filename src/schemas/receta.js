// src/schemas/receta.js
const { z } = require("zod");
const { METODOS, MOLIENDAS } = require("../models/receta");
const { objectId, alMenosUno } = require("./comunes");

const campos = {
  nombre: z
    .string({ error: "El nombre es obligatorio y debe ser texto" })
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(80, "El nombre puede tener máximo 80 caracteres"),
  metodo: z.enum(METODOS, { error: `El método debe ser uno de: ${METODOS.join(", ")}` }),
  variedad: objectId("variedad"),
  gramosCafe: z
    .number({ error: "gramosCafe es obligatorio y debe ser un número" })
    .positive("gramosCafe debe ser mayor que 0")
    .max(200, "gramosCafe puede ser máximo 200"),
  mlAgua: z
    .number({ error: "mlAgua es obligatorio y debe ser un número" })
    .positive("mlAgua debe ser mayor que 0")
    .max(5000, "mlAgua puede ser máximo 5000"),
  temperaturaC: z
    .number({ error: "temperaturaC debe ser un número" })
    .min(0, "La temperatura mínima es 0 °C")
    .max(100, "La temperatura máxima es 100 °C"),
  tiempoSegundos: z
    .number({ error: "tiempoSegundos debe ser un número" })
    .int("tiempoSegundos debe ser un entero")
    .positive("tiempoSegundos debe ser mayor que 0"),
  molienda: z.enum(MOLIENDAS, { error: `La molienda debe ser una de: ${MOLIENDAS.join(", ")}` }),
  pasos: z
    .array(z.string().trim().min(1, "Los pasos no pueden estar vacíos"), {
      error: "pasos debe ser una lista de textos"
    })
    .max(20, "Se permiten máximo 20 pasos")
};

// POST y PUT: nombre, metodo, variedad, gramosCafe y mlAgua obligatorios.
// creadoPor NO se acepta del cliente: lo pone el servidor a partir del token.
const crearRecetaSchema = z.strictObject({
  nombre: campos.nombre,
  metodo: campos.metodo,
  variedad: campos.variedad,
  gramosCafe: campos.gramosCafe,
  mlAgua: campos.mlAgua,
  temperaturaC: campos.temperaturaC.optional(),
  tiempoSegundos: campos.tiempoSegundos.optional(),
  molienda: campos.molienda.optional(),
  pasos: campos.pasos.default([])
});

// PATCH
const actualizarRecetaSchema = z
  .strictObject(campos)
  .partial()
  .refine(alMenosUno, "Envía al menos un campo para actualizar");

// Filtros de GET /api/recetas?metodo=v60&variedad=<id>
const filtroRecetaSchema = z.object({
  metodo: z.enum(METODOS, { error: `metodo debe ser uno de: ${METODOS.join(", ")}` }).optional(),
  variedad: objectId("variedad").optional()
});

module.exports = { crearRecetaSchema, actualizarRecetaSchema, filtroRecetaSchema };
