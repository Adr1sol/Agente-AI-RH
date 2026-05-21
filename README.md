# Garnier & Garnier — HR Intelligent Platform

Plataforma corporativa de RRHH con IA conversacional.

## Stack
- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express
- **Base de datos**: MySQL
- **IA**: Gemini 2.0 Flash (gratis en aistudio.google.com)
- **Charts**: Chart.js + react-chartjs-2

## Estructura
```
garnier-hr/
├── .env               ← Una sola config para todo
├── .gitignore
├── package.json       ← Scripts raíz
├── backend/           ← Node.js + Express + MySQL
│   ├── config/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── scripts/
│   └── package.json
└── frontend/          ← React + Vite
    ├── src/
    │   ├── components/
    │   │   ├── chat/ChatBot.jsx
    │   │   ├── semaforo/Semaforo.jsx
    │   │   ├── ui/GarnierLogo.jsx
    │   │   ├── Navbar.jsx
    │   │   └── Footer.jsx
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Bienestar.jsx
    │   │   ├── Talento.jsx
    │   │   ├── Analiticos.jsx
    │   │   └── OtherPages.jsx
    │   ├── services/api.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## Instalación

### 1. Configurar .env
Editá el archivo `.env` con tus datos:
```
DB_PASSWORD=tu_password_mysql
VITE_GEMINI_API_KEY=tu_key_de_gemini  # gratis en aistudio.google.com
```

### 2. Crear base de datos en MySQL
```sql
CREATE DATABASE garnier_bienestar CHARACTER SET utf8mb4;
```

### 3. Instalar dependencias
```bash
npm run install:all
```

### 4. Crear tablas (solo primera vez)
```bash
npm run db:setup
```

### 5. Correr todo junto
```bash
npm run dev
```
- Backend:  http://localhost:3000
- Frontend: http://localhost:5173

## Usuarios de prueba
| Email | Contraseña | Rol | Ve |
|-------|-----------|-----|----|
| rh@garnier.com | garnier123 | RH | Todo |
| jefe.ventas@garnier.com | garnier123 | Jefatura | Dashboard + Talento |
| ana@garnier.com | garnier123 | Colaborador | Solo Bienestar + Consultas |
