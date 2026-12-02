# Barismo API

API REST para gestionar **variedades de café** y **recetas de preparación** (V60, espresso, prensa francesa, etc.). Hecha con **Node.js, Express 5, MongoDB (Mongoose), Zod, bcrypt y JWT**. No tiene frontend: se prueba con Postman o EchoAPI.

- Registro e inicio de sesión con contraseñas cifradas (bcrypt) y token JWT con caducidad.
- Leer es público; crear y editar exige token; **eliminar solo lo puede hacer un admin**.
- Cada receta está relacionada con una variedad (colección `variedades`) y con el usuario que la creó (`usuarios`).
- Filtros por parámetros de consulta en los listados.

## 👥 Integrantes

- **Andrés David Bolaños Paz**: [@AndresBPaz](https://github.com/AndresBPaz)
- **Carlos Alberto Saenz Moreno**: [@csaenz24](https://github.com/csaenz24)

## Instalación y ejecución

Requisitos: Node.js 20 o superior y MongoDB (local o Atlas).

```bash
git clone <url-del-repo>
cd barismo-api
npm install
cp .env.example .env          # luego edita .env
npm run generar-secreto       # copia el JWT_SECRET que imprime dentro de .env
npm run crear-admin -- admin@barismo.com Admin12345
npm run seed                  # opcional: 5 variedades y 4 recetas de ejemplo
npm run dev                   # o: npm start
```

La API queda en `http://localhost:3000`. Para comprobarla: `GET /api/salud`.

> El rol `admin` nunca se puede pedir por la API (el registro rechaza el campo `rol`). Se asigna con `npm run crear-admin`.

## Variables de entorno

| Variable | Ejemplo | Descripción |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production` o `test` |
| `PORT` | `3000` | Puerto del servidor |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/barismo` | Cadena de conexión (local o Atlas) |
| `BCRYPT_ROUNDS` | `10` | Costo del hash de contraseñas (4–15) |
| `JWT_SECRET` | *(96 caracteres aleatorios)* | Clave para firmar los tokens (mínimo 32) |
| `JWT_EXPIRES_IN` | `1h` | Caducidad del token |

Si falta una variable o es inválida, el servidor no arranca y dice cuál es. El archivo `.env` está en `.gitignore`; en el repositorio solo va `.env.example`.

## Endpoints

🔓 público · 🔑 requiere token (`Authorization: Bearer <token>`) · 👑 solo admin

| Método | Ruta | Acceso | Descripción | Éxito |
|---|---|---|---|---|
| GET | `/api/salud` | 🔓 | Estado del servidor | 200 |
| POST | `/api/auth/registro` | 🔓 | Crear usuario (`nombre`, `email`, `password`) | 201 |
| POST | `/api/auth/login` | 🔓 | Devuelve el token JWT | 200 |
| GET | `/api/auth/perfil` | 🔑 | Usuario dueño del token | 200 |
| GET | `/api/variedades` | 🔓 | Listar. Filtros: `?especie=&proceso=&origen=` | 200 |
| GET | `/api/variedades/:id` | 🔓 | Ver una | 200 |
| GET | `/api/variedades/:id/recetas` | 🔓 | Recetas que usan esa variedad | 200 |
| POST | `/api/variedades` | 🔑 | Crear | 201 |
| PUT | `/api/variedades/:id` | 🔑 | Reemplazar | 200 |
| PATCH | `/api/variedades/:id` | 🔑 | Editar algunos campos | 200 |
| DELETE | `/api/variedades/:id` | 👑 | Eliminar (409 si alguna receta la usa) | 200 |
| GET | `/api/recetas` | 🔓 | Listar. Filtros: `?metodo=&variedad=<id>` | 200 |
| GET | `/api/recetas/:id` | 🔓 | Ver una (incluye datos de la variedad) | 200 |
| POST | `/api/recetas` | 🔑 | Crear | 201 |
| PUT | `/api/recetas/:id` | 🔑 | Reemplazar | 200 |
| PATCH | `/api/recetas/:id` | 🔑 | Editar algunos campos | 200 |
| DELETE | `/api/recetas/:id` | 👑 | Eliminar | 200 |

### Códigos de error

| Código | Cuándo |
|---|---|
| 400 | Datos inválidos (Zod), JSON mal formado, id mal formado, variedad inexistente en una receta |
| 401 | Falta el token, token inválido o expirado, credenciales incorrectas |
| 403 | Usuario sin rol admin intenta eliminar |
| 404 | Recurso o ruta inexistente |
| 409 | Email o nombre de variedad repetido; variedad con recetas asociadas |
| 500 | Error inesperado (sin trazas; el detalle queda en `logs/app.log`) |

Todas las respuestas de error son JSON: `{ "mensaje": "...", "errores": [{ "campo": "...", "mensaje": "..." }] }`.

## Modelos

**Variedad** (`variedades`)

| Campo | Tipo | Obligatorio | Valores |
|---|---|---|---|
| `nombre` | String (único) | sí | 2–60 caracteres |
| `especie` | String | sí | `arabica`, `robusta`, `liberica` |
| `origen` | String | sí | Ej. `Huila, Colombia` |
| `proceso` | String | sí | `lavado`, `natural`, `honey`, `anaerobico` |
| `altitudMsnm` | Number | no | 0–3000 |
| `notasSabor` | [String] | no | máx. 10 |
| `puntajeSca` | Number | no | 0–100 |

**Receta** (`recetas`)

| Campo | Tipo | Obligatorio | Valores |
|---|---|---|---|
| `nombre` | String | sí | 3–80 caracteres |
| `metodo` | String | sí | `espresso`, `v60`, `chemex`, `prensa-francesa`, `aeropress`, `moka`, `cold-brew`, `sifon` |
| `variedad` | ObjectId → Variedad | sí | Debe existir |
| `gramosCafe` | Number | sí | > 0 |
| `mlAgua` | Number | sí | > 0 |
| `temperaturaC` | Number | no | 0–100 |
| `tiempoSegundos` | Number | no | entero > 0 |
| `molienda` | String | no | `extrafina`, `fina`, `media`, `media-gruesa`, `gruesa` |
| `pasos` | [String] | no | máx. 20 |
| `creadoPor` | ObjectId → Usuario | — | Lo pone el servidor desde el token |

Las respuestas de receta incluyen `ratio` calculado (ej. `1:16.7`).

**Usuario** (`usuarios`): `nombre`, `email` (único), `passwordHash` (nunca se devuelve), `rol` (`usuario` | `admin`).

### Ejemplos de cuerpo

```json
// POST /api/variedades
{ "nombre": "Tabi", "especie": "arabica", "origen": "Nariño, Colombia", "proceso": "lavado",
  "altitudMsnm": 1900, "notasSabor": ["naranja", "caramelo"], "puntajeSca": 86 }

// POST /api/recetas
{ "nombre": "Aeropress invertida", "metodo": "aeropress", "variedad": "<id de la variedad>",
  "gramosCafe": 17, "mlAgua": 220, "temperaturaC": 88, "tiempoSegundos": 120, "molienda": "media" }
```

## Pruebas con Postman / EchoAPI

Importa `postman/barismo-api.postman_collection.json`. La carpeta **1. Demo** sigue el guion de la presentación: registro → login (guarda el token) → crear con token (201) → sin token (401) → eliminar con usuario normal (403) → login admin → eliminar con admin (200). Los tokens y los ids se guardan solos en las variables de la colección.

## Estructura

```
src/
  app.js            configuración de Express, rutas, 404 y errores
  server.js         conexión a MongoDB y arranque
  config/           env.js (validación del .env), db.js
  models/           usuario, variedad, receta (Mongoose)
  schemas/          validaciones Zod
  controllers/      lógica de cada endpoint
  routes/           definición de rutas
  middlewares/      auth (autenticar/autorizar), validar, error, notFound
  utils/            AppError, logger, token (JWT)
scripts/            generar-secreto, crear-admin, seed
postman/            colección para pruebas
```

## Despliegue (opcional): MongoDB Atlas + Render

1. En Atlas: crear un clúster gratuito, un usuario de base de datos y permitir el acceso desde `0.0.0.0/0`. Copiar la cadena `mongodb+srv://...` (con `/barismo` como base de datos).
2. En Render: **New → Web Service**, conectar el repositorio. Build: `npm install`. Start: `npm start`.
3. En *Environment* de Render, agregar `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS` (Render asigna `PORT` solo).
4. Crear el admin desde tu equipo apuntando a Atlas: pon la URI de Atlas en tu `.env` y ejecuta `npm run crear-admin -- admin@barismo.com Admin12345`.
5. En Postman, cambiar la variable `baseUrl` por la URL de Render.

## Autores

- Andrés David Bolaños Paz
- *Carlos Alberto Saenz Moreno*
