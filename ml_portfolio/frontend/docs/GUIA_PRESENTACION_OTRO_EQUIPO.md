# Guía de Despliegue y Presentación en Otro Equipo — Plataforma M&L

Esta guía explica paso a paso cómo llevar, configurar y ejecutar la **Plataforma Web Integral M&L · Seguridad & Telecomunicaciones** en **otro computador** (aula SENA, portátil del jurado o entorno diferente al equipo de desarrollo) sin fallos de rutas ni credenciales.

---

## 1. Estructura Organizada del Proyecto

El proyecto quedó separado en **dos carpetas principales** para mantener el orden arquitectónico:

```text
ml_portfolio/
├── backend/                          # API REST Java 17 + Spring Boot 3.2 + SQL
│   ├── iniciar-presentacion.bat      # Lanzador rápido para Windows en modo presentación
│   ├── pom.xml                       # Empaqueta también ../frontend dentro del JAR final
│   └── src/main/
│       ├── java/com/myl/seguridad/   # Controladores, Modelos JPA, Repositorios, Utils, Excepciones
│       └── resources/
│           ├── application.properties              # Configuración equipo actual (variables de entorno)
│           ├── application-presentacion.properties # Perfil portable para otro PC (root sin clave)
│           ├── schema.sql            # DDL normalizado (26 tablas en 3FN)
│           └── data.sql              # Datos iniciales + hashes SHA-256 con salt
│
└── frontend/                         # Portal Web Público + Sistema Interno SPA
    ├── index.html                    # Sitio público web (catálogo sin precios, formulario Ley 1581)
    ├── app.html                      # Sistema interno por roles (Admin y Técnico)
    ├── robots.txt / sitemap.xml      # Posicionamiento SEO
    ├── css/                          # styles.css, app.css, print.css
    ├── js/                           # db.js (API cliente + offline), script.js, app.js
    ├── img/                          # logo.png, tech_hero_bg.jpg
    └── docs/                         # DOCUMENTO_SUSTENTACION_ML.md y esta guía
```

> **Ventaja clave:** Spring Boot está configurado en `CorsConfig.java` y `pom.xml` para **servir automáticamente la carpeta `frontend/`** desde el propio servidor Java (`http://localhost:8080/`). Nunca dependes de Live Server ni de rutas absolutas de tu computador.

---

## 2. Requisitos en el Computador de Sustentación

Antes de presentar, confirma que el equipo destino tenga instalado:

1. **Java JDK 17 o superior**
   * Verifica en CMD o PowerShell:
     ```powershell
     java -version
     ```
2. **MySQL Server 8.0+ (o XAMPP / Laragon con MySQL activo)** en el puerto `3306`.
3. **Navegador moderno** (Google Chrome o Microsoft Edge).
4. *(Opcional)* IntelliJ IDEA, VS Code, NetBeans o Apache Maven solo si usarás la **Opción B** (código fuente abierto).

---

## 3. Opción A (Recomendada para SENA): Archivo Único Portable `.jar`

Es el método más rápido y profesional porque **no necesita instalar IDE ni Maven en el otro computador** ni descargar librerías por internet el día de la sustentación.

### Paso 1: Generar el `.jar` en TU computador (antes de ir a sustentar)
Abre una terminal dentro de la carpeta `backend/` y ejecuta:
```powershell
mvn clean package -DskipTests
```
Esto compilará todo el proyecto Java e **incrustará automáticamente toda la carpeta `frontend/`** dentro de un único archivo:
`backend/target/ml-plataforma.jar`

### Paso 2: Copiar a USB
Lleva en tu memoria USB:
1. El archivo `backend/target/ml-plataforma.jar`
2. El archivo `backend/iniciar-presentacion.bat`
3. *(Opcional como respaldo de código)* La carpeta completa `ml_portfolio/` (sin necesidad de copiar `backend/target` duplicado).

### Paso 3: Ejecutar en el otro computador
1. **Enciende MySQL** en el otro equipo (XAMPP Control Panel -> *Start* en MySQL, o servicio Windows *MySQL80*).
2. Coloca `ml-plataforma.jar` y `iniciar-presentacion.bat` en una carpeta del equipo (ej. `Escritorio\sustentacion_ml\`).
3. Haz doble clic en **`iniciar-presentacion.bat`** o abre terminal en esa carpeta y ejecuta:
   * **Si MySQL usa `root` sin contraseña (ej. XAMPP):**
     ```powershell
     java -jar ml-plataforma.jar --spring.profiles.active=presentacion
     ```
   * **Si MySQL en ese equipo SÍ tiene contraseña (ej. `admin123`):**
     ```powershell
     java -jar ml-plataforma.jar --spring.profiles.active=presentacion --DB_USER=root --DB_PASS=admin123
     ```
4. Espera a ver en consola: `Started MylBackendApplication`.
5. Abre Chrome/Edge y entra exactamente a:
   👉 **`http://localhost:8080/`**

> **¡Atención muy importante!** En la sustentación abre siempre **`http://localhost:8080/`** en el navegador, **NO** hagas doble clic sobre `index.html` (`file:///...`), para que cada registro nuevo (cámaras, clientes, cotizaciones) se guarde en MySQL en tiempo real y puedas mostrar las tablas en Workbench/phpMyAdmin.

---

## 4. Opción B: Abrir y Ejecutar desde Código Fuente / IDE (IntelliJ, VS Code o NetBeans)

Si el jurado te pide mostrar el código Java documentado e iniciar el proyecto desde el editor:

1. Copia la carpeta completa **`ml_portfolio/`** al otro computador (ej. `C:\ml_portfolio`).
2. Asegúrate de tener encendido **MySQL** en el puerto `3306`.
3. Abre la carpeta **`ml_portfolio/backend`** como proyecto **Maven**.
4. Configura el perfil **`presentacion`** antes de ejecutar:
   * **En IntelliJ / VS Code:** agrega `--spring.profiles.active=presentacion` en *Program Arguments* de `MylBackendApplication`, o en terminal dentro de `backend/` ejecuta:
     ```powershell
     mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=presentacion"
     ```
   * **Si MySQL del otro PC tiene usuario o clave propios:** define variables de entorno en esa terminal antes de ejecutar:
     ```powershell
     $env:DB_USER="root"
     $env:DB_PASS="clave_de_ese_pc"
     mvn spring-boot:run
     ```
5. Abre **`http://localhost:8080/`** en el navegador.

---

## 5. Opción C: Llevar tus Datos Reales Guardados en tu Casa (Respaldo SQL)

Por defecto, la primera vez que arranca Spring Boot en un equipo nuevo crea automáticamente la base `ml_seguridad_db` con las **26 tablas normalizadas (`schema.sql`)** y los **datos de ejemplo iniciales (`data.sql`)**.

Si deseas que el otro equipo tenga exactamente las mismas cámaras, clientes o cotizaciones de prueba que creaste en tu computador:

1. **En tu equipo:** exporta la base con MySQL Workbench (*Server -> Data Export -> `ml_seguridad_db` -> Export to Self-Contained File*) o por consola:
   ```powershell
   mysqldump -u Luisa_Leon -p ml_seguridad_db > respaldo_ml.sql
   ```
2. **En el equipo de sustentación:** importa el archivo en MySQL Workbench (*Server -> Data Import -> Import from Self-Contained File*) o por consola:
   ```powershell
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ml_seguridad_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   mysql -u root -p ml_seguridad_db < respaldo_ml.sql
   ```
   *(Nota: `data.sql` utiliza `INSERT IGNORE`, por lo que no sobrescribirá tus registros si la base ya existe).*

---

## 6. Lista de Verificación Previa y Solución de Problemas

### Checklist 5 minutos antes de sustentar
- [ ] MySQL encendido y escuchando en puerto `3306`.
- [ ] Consola Java mostrando `Started MylBackendApplication`.
- [ ] Pestaña del navegador abierta en `http://localhost:8080/` (icono verde / modo **API MySQL Conectada** visible en el Portal Interno).
- [ ] Ventana secundaria de **MySQL Workbench** o **phpMyAdmin** lista para demostrar persistencia con:
  ```sql
  USE ml_seguridad_db;
  SHOW TABLES;
  SELECT * FROM camaras;
  SELECT * FROM usuarios;
  ```

### Preguntas / Fallos comunes y solución inmediata
1. **El puerto `8080` ya está ocupado en el equipo del SENA:**
   Ejecuta en otro puerto (por ejemplo `8081`):
   ```powershell
   java -jar ml-plataforma.jar --spring.profiles.active=presentacion --SERVER_PORT=8081
   ```
   Y abre **`http://localhost:8081/`**. El archivo `frontend/js/db.js` detecta automáticamente cualquier puerto HTTP donde esté corriendo Spring Boot.
2. **Error `Access denied for user` en MySQL:**
   El usuario o contraseña del MySQL en ese PC no coincide. Usa `--DB_USER=... --DB_PASS=...` en el comando anterior o revisa `application-presentacion.properties`.
3. **Emergencia sin MySQL instalado en el equipo:**
   Si por fuerza mayor el computador no tiene MySQL ni permisos para iniciarlo, abre `frontend/index.html` directamente en Chrome: la plataforma cuenta con **Modo Offline de respaldo en memoria/sesión** para que nunca se caiga la demostración funcional.

### Credenciales de demostración (protegidas con SHA-256 + Salt en MySQL)
| Rol | Usuario (`correo`) | Contraseña | Acceso |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@myl.com` | `admin12345` | Control total (11 módulos + Finanzas + Auditoría + Roles) |
| **Técnico** | `tecnico@myl.com` | `tecnico12345` | Aislado (`RF-64`): Órdenes asignadas, Calendario y Reportes Técnicos |
