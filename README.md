# Backend NodeJS + Express + MongoDB Atlas + Cloudinary

Proyecto backend para practicar NodeJS, Express, MongoDB Atlas, autenticación con JWT, roles, subida de imágenes con Cloudinary, relaciones entre colecciones y CRUD completo.

## Tecnologías utilizadas

* NodeJS
* Express
* MongoDB Atlas
* Mongoose
* JWT
* Bcrypt
* Cloudinary
* Multer
* Multer Storage Cloudinary
* Dotenv
* Cors

## Instalación

```bash
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto.

```env
PORT=3000
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/backend-school?retryWrites=true&w=majority
JWT_SECRET=change_this_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Ejecutar proyecto

```bash
npm run dev
```

O en modo normal:

```bash
npm start
```

Servidor disponible en:

```txt
http://localhost:3000
```

## Ejecutar semilla

```bash
npm run seed
```

La semilla borra los items existentes e inserta varios items de ejemplo.

## Crear primer administrador

Por seguridad, el registro siempre crea usuarios con rol `user`.

Para crear el primer administrador:

1. Registra un usuario desde `/api/users/register`.
2. Entra en MongoDB Atlas.
3. Busca ese usuario en la colección `users`.
4. Cambia manualmente `role: "user"` por `role: "admin"`.

Después, ese administrador podrá cambiar roles desde la API.

## Credenciales Admin para validación

Una vez creado el administrador en MongoDB Atlas:

```txt
email: admin@test.com
password: Admin1234
```

Para comprobar el acceso:

**POST** `/api/users/login`

```json
{
  "email": "admin@test.com",
  "password": "Admin1234"
}
```

> Importante: la contraseña debe estar almacenada en MongoDB utilizando bcrypt. Nunca debe aparecer en texto plano.

## Seguridad

Las contraseñas nunca se almacenan en texto plano.

El modelo `User` implementa un middleware `pre("save")` que realiza automáticamente el hash de la contraseña mediante bcrypt antes de guardar o actualizar el documento.

Esto permite reutilizar la misma lógica tanto durante el registro como en futuras actualizaciones de contraseña.

## Endpoints de usuarios

| Método | Endpoint                       | Descripción                | Acceso              |
| ------ | ------------------------------ | -------------------------- | ------------------- |
| POST   | `/api/users/register`          | Registrar usuario          | Público             |
| POST   | `/api/users/login`             | Iniciar sesión             | Público             |
| GET    | `/api/users`                   | Obtener todos los usuarios | Admin               |
| GET    | `/api/users/:id`               | Obtener usuario por ID     | Usuario autenticado |
| PUT    | `/api/users/:id`               | Actualizar usuario         | Propietario o Admin |
| PATCH  | `/api/users/:id/role`          | Cambiar rol de usuario     | Admin               |
| PATCH  | `/api/users/:id/items`         | Añadir items al usuario    | Propietario o Admin |
| DELETE | `/api/users/:id/items/:itemId` | Eliminar item del usuario  | Propietario o Admin |
| DELETE | `/api/users/:id`               | Eliminar usuario           | Propietario o Admin |

### Registro

**POST** `/api/users/register`

Tipo: `form-data`

Campos:

* userName
* email
* password
* image (opcional)

### Login

**POST** `/api/users/login`

```json
{
  "email": "user@email.com",
  "password": "123456"
}
```

### Actualizar usuario

**PUT** `/api/users/:id`

Permisos:

* El propio usuario puede actualizarse.
* Un administrador puede actualizar usuarios.
* No permite modificar el campo `role`.
* Sí permite modificar `password`.

Si se modifica la contraseña, será hasheada automáticamente mediante el middleware `pre("save")` del modelo `User`.

## Endpoints de items

| Método | Endpoint         | Descripción             | Acceso  |
| ------ | ---------------- | ----------------------- | ------- |
| GET    | `/api/items`     | Obtener todos los items | Público |
| GET    | `/api/items/:id` | Obtener item por ID     | Público |
| POST   | `/api/items`     | Crear item              | Admin   |
| PUT    | `/api/items/:id` | Actualizar item         | Admin   |
| DELETE | `/api/items/:id` | Eliminar item           | Admin   |

### Crear item

**POST** `/api/items`

Tipo: `form-data`

Campos:

* name
* description
* category
* price
* image (opcional)

### Eliminar item

Al eliminar un item:

* Se elimina su imagen de Cloudinary si existe.
* Se elimina su referencia del array `items` de todos los usuarios.

## Pruebas recomendadas en Postman / Insomnia

1. Ejecutar `npm run seed`.
2. Registrar usuario con imagen.
3. Cambiar manualmente su rol a `admin` en MongoDB Atlas.
4. Hacer login y copiar token.
5. Crear items como admin.
6. Registrar otro usuario normal.
7. Intentar cambiar rol como usuario normal.
8. Cambiar rol desde admin.
9. Añadir items al usuario varias veces.
10. Cambiar contraseña de usuario y verificar login.
11. Eliminar usuario y comprobar eliminación de imagen en Cloudinary.

## Estructura

```txt
src
├── app.js
├── config
│   ├── cloudinary.js
│   └── db.js
├── controllers
│   ├── items.controller.js
│   └── users.controller.js
├── data
│   └── items.js
├── middlewares
│   ├── auth.js
│   ├── isAdmin.js
│   └── upload.js
├── models
│   ├── Item.js
│   └── User.js
├── routes
│   ├── items.routes.js
│   └── users.routes.js
├── seeds
│   └── item.seed.js
└── utils
    └── deleteCloudinaryImage.js
```
