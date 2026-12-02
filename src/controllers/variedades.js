// src/controllers/variedades.js
// Express 5 envía al middleware de errores cualquier excepción de una función async:
// no hace falta try/catch en cada controlador.
const Variedad = require("../models/variedad");
const Receta = require("../models/receta");
const AppError = require("../utils/AppError");

// Escapa caracteres especiales para usar texto del usuario dentro de una RegExp
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/variedades?especie=&proceso=&origen=
const listar = async (req, res) => {
  const { especie, proceso, origen } = req.validado.query;
  const filtro = {};
  if (especie) filtro.especie = especie;
  if (proceso) filtro.proceso = proceso;
  // origen: búsqueda parcial y sin distinguir mayúsculas ("huila" encuentra "Huila, Colombia")
  if (origen) filtro.origen = { $regex: escaparRegex(origen), $options: "i" };

  const variedades = await Variedad.find(filtro).sort({ nombre: 1 });
  res.status(200).json(variedades);
};

// GET /api/variedades/:id
const obtenerPorId = async (req, res) => {
  const variedad = await Variedad.findById(req.validado.params.id);
  if (!variedad) throw new AppError("Variedad no encontrada", 404);
  res.status(200).json(variedad);
};

// GET /api/variedades/:id/recetas  (relación: recetas que usan esta variedad)
const recetasDeVariedad = async (req, res) => {
  const variedad = await Variedad.findById(req.validado.params.id);
  if (!variedad) throw new AppError("Variedad no encontrada", 404);
  const recetas = await Receta.find({ variedad: variedad._id }).sort({ nombre: 1 });
  res.status(200).json({ variedad, recetas });
};

// POST /api/variedades
const crear = async (req, res) => {
  const nueva = await Variedad.create(req.validado.body);
  res.status(201).json(nueva);
};

// PUT /api/variedades/:id  (reemplazo completo)
const reemplazar = async (req, res) => {
  const variedad = await Variedad.findById(req.validado.params.id);
  if (!variedad) throw new AppError("Variedad no encontrada", 404);

  // PUT reemplaza el recurso: los campos opcionales que no lleguen se borran
  variedad.set({ altitudMsnm: undefined, puntajeSca: undefined, ...req.validado.body });
  await variedad.save();
  res.status(200).json(variedad);
};

// PATCH /api/variedades/:id  (actualización parcial)
const actualizar = async (req, res) => {
  const actualizada = await Variedad.findByIdAndUpdate(req.validado.params.id, req.validado.body, {
    new: true,
    runValidators: true
  });
  if (!actualizada) throw new AppError("Variedad no encontrada", 404);
  res.status(200).json(actualizada);
};

// DELETE /api/variedades/:id  (solo admin)
const eliminar = async (req, res) => {
  const { id } = req.validado.params;
  const variedad = await Variedad.findById(id);
  if (!variedad) throw new AppError("Variedad no encontrada", 404);

  // No dejamos recetas "huérfanas": si alguna receta usa la variedad, no se borra
  const enUso = await Receta.countDocuments({ variedad: id });
  if (enUso > 0) {
    throw new AppError(`No se puede eliminar: ${enUso} receta(s) usan esta variedad`, 409);
  }

  await variedad.deleteOne();
  res.status(200).json({ mensaje: "Variedad eliminada" });
};

module.exports = { listar, obtenerPorId, recetasDeVariedad, crear, reemplazar, actualizar, eliminar };
