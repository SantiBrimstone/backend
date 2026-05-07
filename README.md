# Backend NodeJS + Express + MongoDB Atlas + Cloudinary

Proyecto backend para practicar NodeJS, Express, MongoDB Atlas, autenticación con JWT, roles, subida de imágenes con Cloudinary, relaciones entre colecciones y CRUD completo.

## Tecnologías utilizadas

- NodeJS
- Express
- MongoDB Atlas
- Mongoose
- JWT
- Bcrypt
- Cloudinary
- Multer
- Multer Storage Cloudinary
- Dotenv
- Cors

## Requisitos cubiertos

- Mínimo 2 modelos: `User` e `Item`.
- Relación entre colecciones: cada usuario tiene un array `items` relacionado con la colección `Item`.
- Roles: `user` y `admin`.
- Middleware de autenticación con JWT.
- Middleware de autorización para administradores.
- Registro de usuarios únicamente con rol `user`.
- Los administradores pueden cambiar el rol de otros usuarios.
- Un usuario normal no puede cambiar roles.
- Un usuario puede eliminar su propia cuenta.
- Un administrador puede eliminar cualquier usuario.
- Un usuario normal no puede eliminar cuentas ajenas.
- Subida de imagen de usuario con Cloudinary.
- Eliminación de imagen de Cloudinary al eliminar usuario.
- CRUD completo de usuarios.
- CRUD completo de items.
- Semilla para insertar datos en la colección `items`.
- Se evitan duplicados en el array `items` del usuario usando `$addToSet`.
- Al añadir nuevos items al usuario no se pisan los anteriores.

## Instalación

```bash
npm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto. Para la corrección puedes subirlo al repositorio si el proyecto es solo académico.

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

## Endpoints de usuarios

### Registrar usuario

`POST /api/users/register`

Tipo: `form-data`

Campos:

- `userName`: string
- `email`: string
- `password`: string
- `image`: archivo opcional

El usuario siempre se crea con rol `user`.

### Login

`POST /api/users/login`

Body JSON:

```json
{
  "email": "user@email.com",
  "password": "123456"
}
```

Devuelve usuario y token JWT.

### Obtener todos los usuarios

`GET /api/users`

Requiere token y rol `admin`.

Header:

```txt
Authorization: Bearer TOKEN
```

### Obtener usuario por ID

`GET /api/users/:id`

Requiere token.

### Actualizar usuario

`PUT /api/users/:id`

Requiere token.

Permisos:

- El propio usuario puede actualizarse.
- Un administrador puede actualizar usuarios.
- No permite cambiar `role`, `password` ni `items` desde este endpoint.

Tipo: `form-data` o JSON.

### Cambiar rol de usuario

`PATCH /api/users/:id/role`

Requiere token y rol `admin`.

Body JSON:

```json
{
  "role": "admin"
}
```

Un administrador no puede cambiarse su propio rol desde este endpoint.

### Añadir items al usuario sin duplicados

`PATCH /api/users/:id/items`

Requiere token.

Permisos:

- El propio usuario puede añadir items a su cuenta.
- Un administrador puede añadir items a cualquier usuario.

Body JSON con un item:

```json
{
  "itemId": "ID_DEL_ITEM"
}
```

Body JSON con varios items:

```json
{
  "items": ["ID_ITEM_1", "ID_ITEM_2"]
}
```

Este endpoint usa `$addToSet`, por lo que no duplica items y conserva los anteriores.

### Eliminar item del usuario

`DELETE /api/users/:id/items/:itemId`

Requiere token.

### Eliminar usuario

`DELETE /api/users/:id`

Requiere token.

Permisos:

- El propio usuario puede eliminar su cuenta.
- Un administrador puede eliminar cualquier usuario.
- Un usuario normal no puede eliminar otra cuenta.

Al eliminar el usuario también se elimina su imagen de Cloudinary.

## Endpoints de items

### Obtener todos los items

`GET /api/items`

Público.

### Obtener item por ID

`GET /api/items/:id`

Público.

### Crear item

`POST /api/items`

Requiere token y rol `admin`.

Tipo: `form-data`

Campos:

- `name`: string
- `description`: string
- `category`: string
- `price`: number
- `image`: archivo opcional

### Actualizar item

`PUT /api/items/:id`

Requiere token y rol `admin`.

### Eliminar item

`DELETE /api/items/:id`

Requiere token y rol `admin`.

Al eliminar un item:

- Se elimina su imagen de Cloudinary si existe.
- Se elimina su referencia del array `items` de todos los usuarios.

## Pruebas recomendadas en Postman / Insomnia

1. Ejecutar `npm run seed`.
2. Registrar usuario con imagen.
3. Cambiar manualmente su rol a `admin` en MongoDB Atlas.
4. Hacer login y copiar token.
5. Crear items como admin.
6. Registrar otro usuario normal.
7. Intentar cambiar rol como usuario normal: debe fallar.
8. Cambiar rol desde admin: debe funcionar.
9. Añadir items al usuario varias veces: no deben duplicarse.
10. Eliminar usuario: debe eliminar también la imagen en Cloudinary.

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
