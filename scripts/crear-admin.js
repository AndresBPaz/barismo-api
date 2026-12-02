// scripts/crear-admin.js  ·  npm run crear-admin -- admin@barismo.com Clave12345
// El rol "admin" nunca se pide por la API: lo asigna quien administra el servidor con este script.
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const env = require("../src/config/env");
const Usuario = require("../src/models/usuario");

const [email, password] = process.argv.slice(2);

(async () => {
  if (!email || !password || password.length < 8) {
    console.error("Uso: npm run crear-admin -- correo@ejemplo.com ClaveDeAlMenos8");
    process.exit(1);
  }

  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  // Si el correo ya existe se le sube el rol; si no, se crea
  const usuario = await Usuario.findOneAndUpdate(
    { email: email.toLowerCase().trim() },
    { $set: { rol: "admin", passwordHash }, $setOnInsert: { nombre: "Administrador" } },
    { upsert: true, new: true, runValidators: true }
  );

  console.log(`Listo: ${usuario.email} ahora es admin`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error("No se pudo crear el administrador:", error.message);
  process.exit(1);
});
