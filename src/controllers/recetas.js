// src/controllers/recetas.js
const Receta = require("../models/receta");
const Variedad = require("../models/variedad");
const AppError = require("../utils/AppError");

// Datos de las colecciones relacionadas que se muestran dentro de cada receta
const POBLAR = [
  { path: "variedad", select: "nombre especie origen proceso" },
  { path: "creadoPor", select: "nombre email" }
];

// La variedad enviada debe existir en la colección "variedades"
const verificarVariedad = async (idVariedad) => {
  if (!idVariedad) return;
  const existe = await Variedad.exists({ _id: idVariedad });
  if (!existe) {
    throw new AppError("Datos inválidos", 400, [{ campo: "variedad", mensaje: "La variedad indicada no existe" }]);
  }
};

// GET /api/recetas?metodo=&variedad=
const listar = async (req, res) => {
  const { metodo, variedad } = req.validado.query;
  const filtro = {};
  if (metodo) filtro.metodo = metodo;
  if (variedad) filtro.variedad = variedad;

  const recetas = await Receta.find(filtro).populate(POBLAR).sort({ createdAt: -1 });
  res.status(200).json(recetas);
};

// GET /api/recetas/:id
const obtenerPorId = async (req, res) => {
  const receta = await Receta.findById(req.validado.params.id).populate(POBLAR);
  if (!receta) throw new AppError("Receta no encontrada", 404);
  res.status(200).json(receta);
};

// POST /api/recetas
const crear = async (req, res) => {
  await verificarVariedad(req.validado.body.variedad);
  // creadoPor sale del token, no del cuerpo de la petición
  const nueva = await Receta.create({ ...req.validado.body, creadoPor: req.usuario.id });
  await nueva.populate(POBLAR);
  res.status(201).json(nueva);
};

// PUT /api/recetas/:id  (reemplazo completo)
const reemplazar = async (req, res) => {
  const receta = await Receta.findById(req.validado.params.id);
  if (!receta) throw new AppError("Receta no encontrada", 404);
  await verificarVariedad(req.validado.body.variedad);

  // PUT reemplaza el recurso: los campos opcionales que no lleguen se borran
  receta.set({ temperaturaC: undefined, tiempoSegundos: undefined, molienda: undefined, ...req.validado.body });
  await receta.save();
  await receta.populate(POBLAR);
  res.status(200).json(receta);
};

// PATCH /api/recetas/:id  (actualización parcial)
const actualizar = async (req, res) => {
  await verificarVariedad(req.validado.body.variedad);
  const actualizada = await Receta.findByIdAndUpdate(req.validado.params.id, req.validado.body, {
    new: true,
    runValidators: true
  }).populate(POBLAR);
  if (!actualizada) throw new AppError("Receta no encontrada", 404);
  res.status(200).json(actualizada);
};

// DELETE /api/recetas/:id  (solo admin)
const eliminar = async (req, res) => {
  const eliminada = await Receta.findByIdAndDelete(req.validado.params.id);
  if (!eliminada) throw new AppError("Receta no encontrada", 404);
  res.status(200).json({ mensaje: "Receta eliminada" });
};

module.exports = { listar, obtenerPorId, crear, reemplazar, actualizar, eliminar };
