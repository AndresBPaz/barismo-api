// src/schemas/variedad.js
const { z } = require("zod");
const { ESPECIES, PROCESOS } = require("../models/variedad");
const { alMenosUno } = require("./comunes");

const campos = {
  nombre: z
    .string({ error: "El nombre es obligatorio y debe ser texto" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(60, "El nombre puede tener máximo 60 caracteres"),
  especie: z.enum(ESPECIES, { error: `La especie debe ser una de: ${ESPECIES.join(", ")}` }),
  origen: z
    .string({ error: "El origen es obligatorio y debe ser texto" })
    .trim()
    .min(2, "El origen debe tener al menos 2 caracteres")
    .max(80, "El origen puede tener máximo 80 caracteres"),
  proceso: z.enum(PROCESOS, { error: `El proceso debe ser uno de: ${PROCESOS.join(", ")}` }),
  altitudMsnm: z
    .number({ error: "La altitud debe ser un número" })
    .int("La altitud debe ser un número entero")
    .min(0, "La altitud no puede ser negativa")
    .max(3000, "La altitud máxima es 3000 msnm"),
  notasSabor: z
    .array(z.string().trim().min(1, "Las notas de sabor no pueden estar vacías"), {
      error: "notasSabor debe ser una lista de textos"
    })
    .max(10, "Se permiten máximo 10 notas de sabor"),
  puntajeSca: z
    .number({ error: "El puntaje SCA debe ser un número" })
    .min(0, "El puntaje mínimo es 0")
    .max(100, "El puntaje máximo es 100")
};

// POST y PUT: nombre, especie, origen y proceso obligatorios. strictObject rechaza campos desconocidos.
const crearVariedadSchema = z.strictObject({
  nombre: campos.nombre,
  especie: campos.especie,
  origen: campos.origen,
  proceso: campos.proceso,
  altitudMsnm: campos.altitudMsnm.optional(),
  notasSabor: campos.notasSabor.default([]),
  puntajeSca: campos.puntajeSca.optional()
});

// PATCH
const actualizarVariedadSchema = z
  .strictObject(campos)
  .partial()
  .refine(alMenosUno, "Envía al menos un campo para actualizar");

// Filtros de GET /api/variedades?especie=arabica&proceso=lavado&origen=huila
const filtroVariedadSchema = z.object({
  especie: z.enum(ESPECIES, { error: `especie debe ser una de: ${ESPECIES.join(", ")}` }).optional(),
  proceso: z.enum(PROCESOS, { error: `proceso debe ser uno de: ${PROCESOS.join(", ")}` }).optional(),
  origen: z.string().trim().min(1, "origen no puede estar vacío").max(80).optional()
});

module.exports = { crearVariedadSchema, actualizarVariedadSchema, filtroVariedadSchema };
