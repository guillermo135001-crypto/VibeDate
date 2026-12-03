// DEPLOYMENT.md
# Guía de Despliegue en la Nube y Conexión a Base de Datos Externa

Esta guía detalla cómo desplegar el backend de **Tinder Free Premium** en un servicio en la nube (como **Railway**, **Render** o **Fly.io**) y conectarlo a una base de datos externa en la nube (**MongoDB Atlas**).

---

## 1. Configuración de Base de Datos Externa (MongoDB Atlas)

1. Ve a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) y crea un cluster gratuito (o dedicado).
2. Crea un usuario de base de datos con permisos de lectura y escritura.
3. En **Network Access**, permite el acceso desde cualquier IP (`0.0.0.0/0`) para que tu servidor en la nube pueda conectarse.
4. Obtén tu cadena de conexión (Connection String), que se ve así:
   `mongodb+srv://<usuario>:<password>@cluster.xxxx.mongodb.net/tinder-free?retryWrites=true&w=majority`

---

## 2. Despliegue del Backend en la Nube

Hemos preparado los archivos de configuración necesarios (`Dockerfile`, `railway.json` y `.env.example`) en la carpeta `/workspace/tinder-backend/`.

### Opción A: Despliegue en Railway (Recomendado)
1. Sube tu código a un repositorio de GitHub (`tinder-backend`).
2. Entra en [Railway.app](https://railway.app/) y selecciona **New Project** -> **Deploy from GitHub repo**.
3. Selecciona tu repositorio. Railway detectará automáticamente el `Dockerfile` o Node.js.
4. En la sección **Variables de Entorno** de Railway, configura:
   - `MONGO_URI`: Tu cadena de conexión de MongoDB Atlas.
   - `JWT_SECRET`: Una clave secreta robusta para los tokens.
   - `JUMIO_WEBHOOK_SECRET`: El secreto compartido proporcionado por Jumio para validar los webhooks de verificación.
   - `PORT`: `5000` (Railway asigna un puerto dinámico mediante `process.env.PORT`).

### Opción B: Despliegue en Render
1. En [Render.com](https://render.com/), crea un nuevo **Web Service** conectado a tu repositorio de GitHub.
2. Configura los siguientes parámetros:
   - **Environment:** `Docker` (usará el `Dockerfile` incluido) o `Node`.
   - **Build Command:** `npm install`
   - **Start Command:** `node src/index.js`
3. Añade las variables de entorno (`MONGO_URI`, `JWT_SECRET`, `JUMIO_WEBHOOK_SECRET`) en el panel de Render.

---

## 3. Configuración del Webhook en Jumio
Una vez que tu backend esté desplegado en la nube (por ejemplo, `https://tu-api.up.railway.app`), configura esa URL en el panel de desarrolladores de Jumio:
- **Callback URL:** `https://tu-api.up.railway.app/api/webhooks/jumio`
- **Secret:** El mismo valor que configuraste en `JUMIO_WEBHOOK_SECRET`.

---

## 4. Conexión de la App Móvil (React Native)
En tu app móvil React Native (`/workspace/tinder-mobile/App.js`), actualiza la URL base de la API para que apunte a tu servidor en la nube:
```javascript
const API_URL = 'https://tu-api.up.railway.app/api';
```
