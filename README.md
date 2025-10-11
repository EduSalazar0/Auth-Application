# Auth App — Login + CRUD (Node.js MVC + React + Prisma + PostgreSQL)

Aplicación **full-stack** con **login (JWT)** y **CRUD de usuarios**.  
Back-end en **Node.js + Express** (patrón **MVC**) con **Prisma** (PostgreSQL) y validación con **Zod**.  
Front-end en **React (Vite)** con UI responsive (HTML/CSS + media queries) y **toasts** de confirmación.

> **LOPDP (Ecuador)**: mínimos datos personales, contraseñas **hasheadas** con `bcrypt`, control de acceso por token y configuración sensible en `.env` (no versionado).

---

## Tabla de contenidos
- [Características](#características)
- [Stack](#stack)
- [Arquitectura](#arquitectura)
- [Requisitos](#requisitos)
- [Configuración (.env)](#configuración-env)
- [Instalación y arranque](#instalación-y-arranque)
- [Probar el flujo completo](#probar-el-flujo-completo)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Explicación por módulos (por qué existe cada archivo)](#explicación-por-módulos-por-qué-existe-cada-archivo)
- [Endpoints REST](#endpoints-rest)
- [Validar datos en PostgreSQL](#validar-datos-en-postgresql)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)
- [Seguridad y cumplimiento LOPDP](#seguridad-y-cumplimiento-lopdp)
- [Extensiones sugeridas](#extensiones-sugeridas)
- [Licencia](#licencia)

---

## Características
- Autenticación con **JWT** (expiración configurable).
- **CRUD de usuarios** protegido por middleware `requireAuth`.
- **Prisma** para migraciones y acceso a datos con tipado fuerte.
- **Clean Code + MVC**: rutas → controladores → servicios → persistencia.
- **React + Vite** con **Login**, **Register** y **Dashboard** (UserForm, UserTable).
- **Toasts** de éxito/error para Create/Update/Delete.
- **CORS** con whitelist (admite `localhost` y `127.0.0.1`).

---

## Stack
**Server:** Node.js 18+, Express, Prisma, Zod, Bcrypt, JSON Web Tokens, TypeScript  
**Client:** React 18 (Vite), React Router  
**DB:** PostgreSQL

---

## Arquitectura
Client (Vite/React) → API Express (/api) → Servicios → Prisma → PostgreSQL
JWT en localStorage (Authorization: Bearer <token>)


---

## Requisitos
- Node.js LTS 18+ (con `npm`)
- PostgreSQL 13+ (pgAdmin 4 opcional)
- Puertos por defecto:
  - **API**: `4001`
  - **Vite**: `5173`
  - **PostgreSQL**: el proyecto usa **4000** (personalizado). Ajusta en `DATABASE_URL` si el tuyo es distinto (p. ej. 5432).

---

## Configuración (.env)

### `server/.env`
```env
# Puerto de la API Express
PORT=4001

# Orígenes permitidos (CORS). Separa por comas si usas localhost y 127.0.0.1
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# Conexión a PostgreSQL (ajusta usuario/clave/puerto). En este proyecto la BD corre en 4000.
DATABASE_URL="postgresql://postgres:TU_PASSWORD@localhost:4000/auth_db?schema=public"

# Clave para firmar tokens (cámbialo por uno seguro)
JWT_SECRET="cambia-esto-por-uno-aleatorio-seguro"

##  Instalación y arranque

#Back-end (API)
cd server
npm install

# Generar cliente Prisma y crear tablas según el schema
npx prisma generate --schema prisma/schema.prisma
npx prisma migrate dev --name init --schema prisma/schema.prisma

# Arrancar en desarrollo
npm run dev
# → http://localhost:4001/api/health  debe responder {"ok": true}

#Front-end (Vite)
cd ../client
npm install
npm run dev
# Abre la URL que imprime Vite, típicamente http://localhost:5173
