// src/middlewares/error.js
// Middleware global de errores: siempre responde JSON y nunca muestra trazas (stack) al cliente.
const AppError = require("../utils/AppError");
const logger = require("../utils/logger");

// Convierte errores conocidos (Express, Mongoose, MongoDB o nuestros) en AppError.
// Devuelve null si el error no se reconoce: es un fallo inesperado (500).
const traducirError = (err) => {
  if (err instanceof AppError) return err;

  if (err.type === "entity.parse.failed") {
    return new AppError("El cuerpo de la petición no es un JSON válido", 400);
  }
  if (err.type === "entity.too.large") {
    return new AppError("El cuerpo de la petición es demasiado grande", 413);
  }
  if (err.name === "ValidationError" && err.errors) {
    const errores = Object.values(err.errors).map((e) => ({ campo: e.path, mensaje: e.message }));
    return new AppError("Datos inválidos", 400, errores);
  }
  if (err.name === "CastError") {
    return new AppError(`El valor enviado para "${err.path}" no es válido`, 400);
  }
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0];
    return new AppError(campo ? `Ya existe un registro con ese ${campo}` : "Ya existe un registro con esos datos", 409);
  }
  return null;
};

// Se reconoce como middleware de errores por tener CUATRO parámetros
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const conocido = traducirError(err);

  if (!conocido) {
    // El detalle va al log del servidor, nunca al cliente
    logger.error("Error inesperado", { ruta: `${req.method} ${req.originalUrl}`, ...logger.detalle(err) });
    return res.status(500).json({ mensaje: "Error interno del servidor" });
  }

  const cuerpo = { mensaje: conocido.message };
  if (conocido.errores) cuerpo.errores = conocido.errores;
  res.status(conocido.statusCode).json(cuerpo);
};

module.exports = errorHandler;
