// scripts/generar-secreto.js  ·  npm run generar-secreto
// Imprime una clave aleatoria de 96 caracteres para usar como JWT_SECRET.
const crypto = require("crypto");

console.log("Copia esta línea en tu archivo .env:\n");
console.log(`JWT_SECRET=${crypto.randomBytes(48).toString("hex")}`);
