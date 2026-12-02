// scripts/seed.js  ·  npm run seed
// Carga variedades y recetas de ejemplo. BORRA las variedades y recetas existentes (no toca usuarios).
const mongoose = require("mongoose");
const env = require("../src/config/env");
const Variedad = require("../src/models/variedad");
const Receta = require("../src/models/receta");

const variedades = [
  { nombre: "Caturra", especie: "arabica", origen: "Huila, Colombia", proceso: "lavado", altitudMsnm: 1700, notasSabor: ["panela", "cítricos", "chocolate"], puntajeSca: 84 },
  { nombre: "Geisha", especie: "arabica", origen: "Boquete, Panamá", proceso: "natural", altitudMsnm: 1800, notasSabor: ["jazmín", "bergamota", "durazno"], puntajeSca: 90 },
  { nombre: "Castillo", especie: "arabica", origen: "Caldas, Colombia", proceso: "lavado", altitudMsnm: 1500, notasSabor: ["caramelo", "frutos rojos"], puntajeSca: 83 },
  { nombre: "Bourbon Rosado", especie: "arabica", origen: "Huila, Colombia", proceso: "honey", altitudMsnm: 1900, notasSabor: ["fresa", "miel", "té negro"], puntajeSca: 88 },
  { nombre: "Conilon", especie: "robusta", origen: "Espírito Santo, Brasil", proceso: "natural", altitudMsnm: 400, notasSabor: ["cacao amargo", "nuez"], puntajeSca: 78 }
];

(async () => {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await Receta.deleteMany({});
  await Variedad.deleteMany({});

  const creadas = await Variedad.insertMany(variedades);
  const id = (nombre) => creadas.find((v) => v.nombre === nombre)._id;

  await Receta.insertMany([
    { nombre: "V60 clásico", metodo: "v60", variedad: id("Caturra"), gramosCafe: 15, mlAgua: 250, temperaturaC: 93, tiempoSegundos: 180, molienda: "media", pasos: ["Enjuagar el filtro", "Bloom con 45 ml por 40 s", "Verter en espiral hasta 250 ml"] },
    { nombre: "Espresso doble", metodo: "espresso", variedad: id("Bourbon Rosado"), gramosCafe: 18, mlAgua: 36, temperaturaC: 93, tiempoSegundos: 28, molienda: "fina", pasos: ["Dosificar 18 g", "Nivelar y apisonar", "Extraer 36 g en ~28 s"] },
    { nombre: "Prensa francesa para dos", metodo: "prensa-francesa", variedad: id("Castillo"), gramosCafe: 30, mlAgua: 500, temperaturaC: 94, tiempoSegundos: 240, molienda: "gruesa", pasos: ["Agregar agua", "Reposar 4 min", "Romper la costra y presionar"] },
    { nombre: "Cold brew de Geisha", metodo: "cold-brew", variedad: id("Geisha"), gramosCafe: 100, mlAgua: 1000, temperaturaC: 4, tiempoSegundos: 57600, molienda: "gruesa", pasos: ["Mezclar café y agua fría", "Refrigerar 16 h", "Filtrar"] }
  ]);

  console.log(`Listo: ${creadas.length} variedades y 4 recetas de ejemplo`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error("No se pudo cargar el seed:", error.message);
  process.exit(1);
});
