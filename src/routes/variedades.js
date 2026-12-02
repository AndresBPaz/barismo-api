// src/routes/variedades.js
const { Router } = require("express");
const controlador = require("../controllers/variedades");
const validar = require("../middlewares/validar");
const { autenticar, autorizar } = require("../middlewares/auth");
const { idParamSchema } = require("../schemas/comunes");
const { crearVariedadSchema, actualizarVariedadSchema, filtroVariedadSchema } = require("../schemas/variedad");

const router = Router();

// Leer es público
router.get("/", validar("query", filtroVariedadSchema), controlador.listar);
router.get("/:id", validar("params", idParamSchema), controlador.obtenerPorId);
router.get("/:id/recetas", validar("params", idParamSchema), controlador.recetasDeVariedad);

// Crear y editar exigen token
router.post("/", autenticar, validar("body", crearVariedadSchema), controlador.crear);
router.put("/:id", autenticar, validar("params", idParamSchema), validar("body", crearVariedadSchema), controlador.reemplazar);
router.patch("/:id", autenticar, validar("params", idParamSchema), validar("body", actualizarVariedadSchema), controlador.actualizar);

// Eliminar: solo admin
router.delete("/:id", autenticar, autorizar("admin"), validar("params", idParamSchema), controlador.eliminar);

module.exports = router;
