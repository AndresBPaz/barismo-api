// src/utils/token.js
const jwt = require("jsonwebtoken");
const env = require("../config/env");

// El payload lleva solo lo necesario para decidir permisos: quién es (sub) y su rol.
// Nunca contraseñas ni datos sensibles: el payload se puede leer sin la clave.
const firmarToken = (usuario) =>
  jwt.sign({ sub: String(usuario._id), rol: usuario.rol }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN
  });

// Lanza TokenExpiredError o JsonWebTokenError si el token no sirve
const verificarToken = (token) => jwt.verify(token, env.JWT_SECRET);

module.exports = { firmarToken, verificarToken };
