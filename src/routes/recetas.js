// src/routes/recetas.js
const { Router } = require("express");
const controlador = require("../controllers/recetas");
const validar = require("../middlewares/validar");
const { autenticar, autorizar } = require("../middlewares/auth");
const { idParamSchema } = require("../schemas/comunes");
const { crearRecetaSchema, actualizarRecetaSchema, filtroRecetaSchema } = require("../schemas/receta");

const router = Router();

// Leer es público
router.get("/", validar("query", filtroRecetaSchema), controlador.listar);
router.get("/:id", validar("params", idParamSchema), controlador.obtenerPorId);

// Crear y editar exigen token
router.post("/", autenticar, validar("body", crearRecetaSchema), controlador.crear);
router.put("/:id", autenticar, validar("params", idParamSchema), validar("body", crearRecetaSchema), controlador.reemplazar);
router.patch("/:id", autenticar, validar("params", idParamSchema), validar("body", actualizarRecetaSchema), controlador.actualizar);

// Eliminar: solo admin
router.delete("/:id", autenticar, autorizar("admin"), validar("params", idParamSchema), controlador.eliminar);

module.exports = router;
