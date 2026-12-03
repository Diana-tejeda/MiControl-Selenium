const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

describe("MiControl - Pruebas de autenticación", function () {
    this.timeout(60000);

    let driver;

    beforeEach(async function () {
        const options = new chrome.Options();
        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(options)
            .build();

        const appPath = path.resolve(__dirname, "../index.html");
        await driver.get(pathToFileURL(appPath).href);
    });

    afterEach(async function () {
        if (driver) {
            try {
                const title = this.currentTest.title.replace(/[^a-z0-9]/gi, "_");
                const screenshot = await driver.takeScreenshot();

                fs.writeFileSync(
                    path.resolve(__dirname, `../screenshots/${title}.png`),
                    screenshot,
                    "base64"
                );
            } finally {
                await driver.quit();
            }
        }
    });

    it("Debe rechazar credenciales incorrectas", async function () {
        await driver.findElement(By.id("login-username")).sendKeys("admin");
        await driver.findElement(By.id("login-password")).sendKeys("incorrecta");
        await driver.findElement(By.id("login-button")).click();

        const error = await driver.findElement(By.id("login-error"));
        await driver.wait(until.elementIsVisible(error), 5000);

        assert.equal(await error.getText(), "Usuario o contraseña incorrectos.");
    });

    it("Debe permitir el acceso con credenciales correctas", async function () {
        await driver.findElement(By.id("login-username")).sendKeys("admin");
        await driver.findElement(By.id("login-password")).sendKeys("Admin123*");
        await driver.findElement(By.id("login-button")).click();

        const app = await driver.findElement(By.css(".app-container"));
        await driver.wait(until.elementIsVisible(app), 5000);

        assert.equal(await app.isDisplayed(), true);
    });

    it("Debe cerrar la sesión y regresar al login", async function () {
        await driver.findElement(By.id("login-username")).sendKeys("admin");
        await driver.findElement(By.id("login-password")).sendKeys("Admin123*");
        await driver.findElement(By.id("login-button")).click();

        const logout = await driver.findElement(By.id("logout-button"));
        await driver.wait(until.elementIsVisible(logout), 5000);
        await logout.click();

        const login = await driver.findElement(By.id("login-screen"));
        await driver.wait(until.elementIsVisible(login), 5000);

        assert.equal(await login.isDisplayed(), true);
    });
});
