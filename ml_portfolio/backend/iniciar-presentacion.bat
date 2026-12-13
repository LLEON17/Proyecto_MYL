@echo off
chcp 65001 >nul
title Plataforma M^&L - Lanzador de Sustentacion

echo ============================================================================
echo   PLATAFORMA INTEGRAL M^&L - SEGURIDAD ^& TELECOMUNICACIONES
echo   Modo Presentacion Portable (Spring Boot + Frontend + MySQL)
echo ============================================================================
echo.

where java >nul 2>nul
if errorlevel 1 (
    echo [ERROR] No se encontro Java instalado en este equipo. Instala JDK 17+.
    pause
    exit /b 1
)

echo [1/3] Verificando configuracion de MySQL (puerto 3306 por defecto)...
if "%DB_HOST%"=="" set DB_HOST=localhost
if "%DB_PORT%"=="" set DB_PORT=3306
if "%DB_NAME%"=="" set DB_NAME=ml_seguridad_db
if "%DB_USER%"=="" set DB_USER=root
if "%SERVER_PORT%"=="" set SERVER_PORT=8080

echo       Host MySQL   : %DB_HOST%:%DB_PORT%
echo       Base de datos: %DB_NAME%
echo       Usuario MySQL: %DB_USER%
echo       Puerto Web   : %SERVER_PORT%
echo.

set JAR_PATH=
if exist "%~dp0ml-plataforma.jar" set JAR_PATH=%~dp0ml-plataforma.jar
if "%JAR_PATH%"=="" if exist "%~dp0target\ml-plataforma.jar" set JAR_PATH=%~dp0target\ml-plataforma.jar

if not "%JAR_PATH%"=="" (
    echo [2/3] Iniciando paquete portable: %JAR_PATH%
    echo [3/3] Cuando finalice el arranque, abre http://localhost:%SERVER_PORT%/
    echo.
    java -jar "%JAR_PATH%" --spring.profiles.active=presentacion
    goto :end
)

where mvn >nul 2>nul
if not errorlevel 1 (
    echo [2/3] No se encontro ml-plataforma.jar; ejecutando desde codigo fuente Maven...
    echo [3/3] Cuando finalice el arranque, abre http://localhost:%SERVER_PORT%/
    echo.
    cd /d "%~dp0"
    mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=presentacion"
    goto :end
)

echo [ERROR] No se encontro ni 'ml-plataforma.jar' ni Maven ('mvn').
echo Genera primero el paquete ejecutando 'mvn clean package -DskipTests' en la carpeta backend
echo o abre la carpeta backend desde IntelliJ / VS Code con el perfil 'presentacion'.

:end
echo.
pause
