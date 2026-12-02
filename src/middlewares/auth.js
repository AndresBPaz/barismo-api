// src/middlewares/auth.js
const { verificarToken } = require("../utils/token");
const AppError = require("../utils/AppError");

// ¿Quién eres? Lee "Authorization: Bearer <token>", lo verifica y deja los datos en req.usuario
const autenticar = (req, res, next) => {
  const cabecera = req.headers.authorization || "";
  const [esquema, token] = cabecera.split(" ");

  if (esquema !== "Bearer" || !token) {
    return next(new AppError("Falta el token. Envía Authorization: Bearer <token>", 401));
  }

  try {
    const payload = verificarToken(token);
    req.usuario = { id: payload.sub, rol: payload.rol };
    next();
  } catch (error) {
    // Mensajes distintos para que el cliente sepa qué hacer: renovar el token o iniciar sesión de nuevo
    if (error.name === "TokenExpiredError") return next(new AppError("El token expiró. Inicia sesión de nuevo", 401));
    return next(new AppError("Token inválido", 401));
  }
};

// ¿Qué puedes hacer? Se usa DESPUÉS de autenticar: deja pasar solo a los roles indicados
const autorizar = (...rolesPermitidos) => (req, res, next) => {
  if (!rolesPermitidos.includes(req.usuario.rol)) {
    return next(new AppError("No tienes permiso para esta acción", 403));
  }
  next();
};

module.exports = { autenticar, autorizar };
