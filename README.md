# MiAPI Foro (REST + JWT)

API REST de un foro donde se pueden listar, crear, actualizar y eliminar topicos.

## Requisitos

- Node.js 18+

## Instalacion

```bash
npm install
```

## Configuracion

1. Copia `.env.example` a `.env`
2. Ajusta variables si lo deseas:

```env
PORT=8080
JWT_SECRET=super_secret_change_me
JWT_EXPIRES_IN=2h
```

## Ejecutar

```bash
npm run dev
```

O en modo normal:

```bash
npm start
```

## Endpoints

- `POST /login` (publico)
- `GET /topicos` (publico)
- `GET /topicos/:id` (publico)
- `POST /topicos` (requiere Bearer token)
- `PUT /topicos/:id` (requiere Bearer token)
- `DELETE /topicos/:id` (requiere Bearer token)

## Usuario semilla

Se crea automaticamente en la base de datos local `foro.db`:

- `email`: `admin@foro.com`
- `password`: `123456`

## Ejemplos para Insomnia

### 1) Login

`POST http://localhost:8080/login`

```json
{
  "email": "admin@foro.com",
  "password": "123456"
}
```

Respuesta esperada `200` con token Bearer.

### 2) Listar topicos

`GET http://localhost:8080/topicos`

Respuesta esperada `200`.

### 3) Crear topico

`POST http://localhost:8080/topicos`

Auth: `Bearer <token>`

```json
{
  "usuarioId": 1,
  "titulo": "Nuevo topico",
  "mensaje": "Tengo una duda de JWT",
  "nombreCurso": "Seguridad"
}
```

Respuesta esperada `201`.

### 4) Eliminar topico

`DELETE http://localhost:8080/topicos/5`

Auth: `Bearer <token>`

Respuesta esperada `200`.
