// src/routes/auth.js
const { Router } = require("express");
const controlador = require("../controllers/auth");
const validar = require("../middlewares/validar");
const { autenticar } = require("../middlewares/auth");
const { registroSchema, loginSchema } = require("../schemas/usuario");

const router = Router();

router.post("/registro", validar("body", registroSchema), controlador.registrar);
router.post("/login", validar("body", loginSchema), controlador.login);
router.get("/perfil", autenticar, controlador.perfil);

module.exports = router;
