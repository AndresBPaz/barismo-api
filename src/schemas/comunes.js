// src/schemas/comunes.js
const { z } = require("zod");

const objectId = (nombre = "id") =>
  z.string({ error: `${nombre} es obligatorio` }).regex(/^[0-9a-fA-F]{24}$/, `${nombre} no es un id válido`);

// Parámetro de ruta :id
const idParamSchema = z.object({ id: objectId("id") });

// PATCH: todos los campos opcionales, pero debe venir al menos uno
const alMenosUno = (datos) => Object.keys(datos).length > 0;

module.exports = { objectId, idParamSchema, alMenosUno };
