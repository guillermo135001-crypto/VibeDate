// /workspace/tinder-backend/README_DEPLOY.md
# Guía de Despliegue y Conexión de Base de Datos (MongoDB Atlas + Backend)

## 1. Conectar tu base de datos a MongoDB Atlas (Externo)
Para conectar tu backend a una base de datos en la nube (MongoDB Atlas):
1. Crea una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Crea un clúster gratuito (Shared Cluster).
3. En **Database Access**, crea un usuario y contraseña.
4. En **Network Access**, permite el acceso desde cualquier IP (`0.0.0.0/0` para producción o despliegue en la nube).
5. Obtén tu cadena de conexión (Connection String) y configúrala en tu variable de entorno `MONGO_URI`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/tinder-free?retryWrites=true&w=majority
   JWT_SECRET=tu_clave_secreta_jwt_muy_segura
   JUMIO_WEBHOOK_SECRET=tu_secreto_de_jumio
   PORT=5000
   ```

---

## 2. Inicializar Git y Subir a GitHub
Ejecuta los siguientes comandos en tu terminal (Termux o tu consola local) dentro de la carpeta `tinder-backend`:

```bash
# 1. Entrar a la carpeta del backend
cd tinder-backend

# 2. Inicializar repositorio Git
git init

# 3. Agregar todos los archivos al staging
git add .

# 4. Hacer el primer commit
git commit -m "feat: initial commit - Tinder Free backend with Jumio webhook & push notifications"

# 5. Cambiar la rama principal a main
git branch -M main

# 6. Conectar con tu repositorio remoto en GitHub (reemplaza la URL con la tuya)
git remote add origin https://github.com/TU_USUARIO/tinder-backend.git

# 7. Subir el código a GitHub
git push -u origin main
```

---

## 3. Desplegar en la Nube (Railway, Render o Heroku)
Puedes desplegar este backend usando el **Dockerfile** incluido de forma automática:
- **Render / Railway / Fly.io:** Conecta tu repositorio de GitHub recién creado. Detectarán automáticamente el `Dockerfile` o `package.json`, configurarán el puerto `5000` y desplegarán tu API con las variables de entorno de MongoDB Atlas y Jumio.
