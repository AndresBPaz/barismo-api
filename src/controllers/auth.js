// src/controllers/auth.js
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const env = require("../config/env");
const Usuario = require("../models/usuario");
const AppError = require("../utils/AppError");
const { firmarToken } = require("../utils/token");

// Hash de mentira para comparar cuando el email no existe: así tardamos lo mismo
// y no revelamos si un correo está registrado
const HASH_FALSO = bcrypt.hashSync("contraseña-que-nadie-usa", env.BCRYPT_ROUNDS);

// POST /api/auth/registro
const registrar = async (req, res) => {
  const { nombre, email, password } = req.validado.body;
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  // Si el email ya existe, MongoDB lanza el error 11000 → 409
  const usuario = await Usuario.create({ nombre, email, passwordHash });
  res.status(201).json({ mensaje: "Usuario creado", usuario });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.validado.body;
  const usuario = await Usuario.findOne({ email }).select("+passwordHash");
  const coincide = await bcrypt.compare(password, usuario ? usuario.passwordHash : HASH_FALSO);

  // Mismo mensaje para "email no existe" y "contraseña incorrecta"
  if (!usuario || !coincide) throw new AppError("Credenciales inválidas", 401);

  const token = firmarToken(usuario);
  res.status(200).json({ mensaje: "Inicio de sesión correcto", token, expiraEn: env.JWT_EXPIRES_IN, usuario });
};

// GET /api/auth/perfil  (ruta protegida de prueba)
const perfil = async (req, res) => {
  const usuario = mongoose.isValidObjectId(req.usuario.id) ? await Usuario.findById(req.usuario.id) : null;
  if (!usuario) throw new AppError("El usuario del token ya no existe", 401);
  res.status(200).json({ usuario });
};

module.exports = { registrar, login, perfil };
