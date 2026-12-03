# MiControl - Pruebas Automatizadas con Selenium

## 1. Descripción del proyecto

MiControl es una aplicación web para la gestión de finanzas personales. Permite registrar, consultar, editar y eliminar ingresos y gastos, facilitando el control de los movimientos financieros.

Esta versión incorpora un módulo de autenticación de demostración y pruebas automatizadas utilizando Selenium WebDriver.

## 2. Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Node.js
- Selenium WebDriver
- Mocha
- Mochawesome

## 3. Requisitos previos

- Node.js instalado.
- Google Chrome instalado.
- Git para clonar el repositorio.

## 4. Instalación del proyecto

Clonar el repositorio:

```bash
git clone https://github.com/Diana-tejeda/MiControl-Selenium.git
```

Entrar en la carpeta:

```bash
cd MiControl-Selenium
```

Instalar las dependencias:

```bash
npm install
```

## 5. Ejecución de la aplicación

Abrir el archivo `index.html` con Google Chrome.

### Credenciales de demostración

- **Usuario:** admin
- **Contraseña:** Admin123*

Nota: las credenciales se utilizan exclusivamente para demostración y pruebas académicas. La autenticación implementada no está diseñada para producción.

## 6. Ejecución de las pruebas automatizadas

Para ejecutar todas las pruebas:

```bash
npx mocha "tests/*.test.js"
```

Para generar el reporte HTML:

```bash
npx mocha "tests/*.test.js" --reporter mochawesome --reporter-options reportDir=reports,reportFilename=final-report,html=true,json=false
```

## 7. Escenarios de prueba implementados

Se desarrollaron 8 pruebas automatizadas:

1. Rechazar credenciales incorrectas.
2. Permitir el acceso con credenciales correctas.
3. Cerrar sesión y regresar al inicio de sesión.
4. Registrar un ingreso correctamente.
5. Buscar un movimiento por descripción.
6. Editar un movimiento existente.
7. Eliminar un movimiento con confirmación.
8. Rechazar movimientos con fecha futura.

## 8. Evidencias de las pruebas

El proyecto contiene:

- **Reporte HTML:** `reports/final-report.html`
- **Capturas de pantalla:** carpeta `screenshots/`
- **Pruebas automatizadas:** carpeta `tests/`

Las capturas se generan automáticamente durante la ejecución de los escenarios de prueba.

## 9. Autora

**Diana Tejeda Zapata**

Proyecto académico de pruebas automatizadas de software.
