// src/models/usuario.js
const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: [true, "El nombre es obligatorio"], trim: true },
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true
    },
    // Se guarda el HASH de bcrypt, nunca la contraseña. select:false: no sale en las consultas.
    passwordHash: { type: String, required: true, select: false },
    // El rol lo asigna el servidor (script crear-admin); el cliente no puede enviarlo
    rol: { type: String, enum: ["usuario", "admin"], default: "usuario" }
  },
  { timestamps: true }
);

usuarioSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model("Usuario", usuarioSchema);
