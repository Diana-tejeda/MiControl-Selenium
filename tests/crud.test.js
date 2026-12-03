const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

describe("MiControl - Pruebas CRUD", function () {
    this.timeout(60000);

    let driver;

    function localDate(offset = 0) {
        const date = new Date();
        date.setDate(date.getDate() + offset);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    async function login() {
        await driver.findElement(By.id("login-username")).sendKeys("admin");
        await driver.findElement(By.id("login-password")).sendKeys("Admin123*");
        await driver.findElement(By.id("login-button")).click();
        await driver.wait(
            until.elementIsVisible(driver.findElement(By.css(".app-container"))),
            5000
        );
    }

async function chooseOption(id, pattern = null) {
    await driver.wait(async () => {
        return await driver.executeScript(
            "return document.getElementById(arguments[0]).options.length > 1",
            id
        );
    }, 5000);

    const regex = pattern ? pattern.source : null;
    const selected = await driver.executeScript(
        `const el = document.getElementById(arguments[0]);
         const options = [...el.options].filter(o => o.value !== "");
         const option = arguments[1]
           ? options.find(o => new RegExp(arguments[1], "i").test(o.value + " " + o.text))
           : options[0];
         if (!option) return false;
         el.value = option.value;
         el.dispatchEvent(new Event("change", { bubbles: true }));
         return true;`,
        id,
        regex
    );

assert.equal(selected, true, `No se encontró una opción válida para ${id}`);
}

    async function addTransaction(description) {
        await driver.findElement(By.id("description")).sendKeys(description);
        await driver.findElement(By.id("amount")).sendKeys("1250");

        await chooseOption("type", /income|ingreso/i);
        await chooseOption("category");

const validDate = localDate(-1);

await driver.executeScript(
    `const input = document.getElementById("date");
     input.value = arguments[0];
     input.dispatchEvent(new Event("input", { bubbles: true }));
     input.dispatchEvent(new Event("change", { bubbles: true }));`,
    validDate
);

const actualDate = await driver.findElement(By.id("date")).getAttribute("value");

assert.equal(actualDate, validDate, "La fecha válida no se estableció correctamente");
        await driver.findElement(By.id("submit-button")).click();

        const alert = await driver.switchTo().alert();
        await alert.accept();

        await driver.wait(
            until.elementLocated(By.css("#transaction-list tr")),
            5000
        );
    }

    beforeEach(async function () {
        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(new chrome.Options())
            .build();

        await driver.get(
            pathToFileURL(path.resolve(__dirname, "../index.html")).href
        );

        await login();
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

    it("Debe registrar un ingreso correctamente", async function () {
        await addTransaction("Ingreso Selenium");

        const rows = await driver.findElements(By.css("#transaction-list tr"));
        const pageText = await driver.findElement(By.id("transaction-list")).getText();

        assert.ok(rows.length > 0);
        assert.ok(pageText.includes("Ingreso Selenium"));
    });

    it("Debe buscar un movimiento por descripción", async function () {
        await addTransaction("Busqueda Selenium");

        const search = driver.findElement(By.id("search"));
        await search.sendKeys("Busqueda Selenium");

        const table = await driver.findElement(By.id("transaction-list"));
        await driver.wait(
            until.elementTextContains(table, "Busqueda Selenium"),
            5000
        );

        assert.ok((await table.getText()).includes("Busqueda Selenium"));
    });

    it("Debe editar un movimiento existente", async function () {
        await addTransaction("Movimiento Original");

        await driver.findElement(By.css("#transaction-list .edit-button")).click();

        const description = driver.findElement(By.id("description"));
        await description.clear();
        await description.sendKeys("Movimiento Editado");

        await driver.findElement(By.id("submit-button")).click();
        await (await driver.switchTo().alert()).accept();

        const table = await driver.findElement(By.id("transaction-list"));
        await driver.wait(
            until.elementTextContains(table, "Movimiento Editado"),
            5000
        );

        assert.ok((await table.getText()).includes("Movimiento Editado"));
    });

    it("Debe eliminar un movimiento con confirmación", async function () {
        await addTransaction("Movimiento Para Eliminar");

        await driver.findElement(By.css("#transaction-list .delete-button")).click();

        const confirmation = await driver.switchTo().alert();
        await confirmation.accept();

        const success = await driver.switchTo().alert();
        await success.accept();

        const table = await driver.findElement(By.id("transaction-list"));
        await driver.wait(
            until.elementTextIs(table, ""),
            5000
        ).catch(() => {});

        assert.ok(!(await table.getText()).includes("Movimiento Para Eliminar"));
    });

    it("Debe rechazar movimientos con fecha futura", async function () {
        await driver.findElement(By.id("description")).sendKeys("Fecha Invalida");
        await driver.findElement(By.id("amount")).sendKeys("500");

        await chooseOption("type", /income|ingreso/i);
        await chooseOption("category");

const futureDate = localDate(1);

await driver.executeScript(
    `const input = document.getElementById("date");
     input.value = arguments[0];
     input.dispatchEvent(new Event("input", { bubbles: true }));
     input.dispatchEvent(new Event("change", { bubbles: true }));`,
    futureDate
);

const actualDate = await driver.findElement(By.id("date")).getAttribute("value");

assert.equal(actualDate, futureDate, "La fecha futura no se estableció correctamente");

await driver.executeScript(`
    document.getElementById("transaction-form").noValidate = true;
`);

await driver.findElement(By.id("submit-button")).click();
        const alert = await driver.switchTo().alert();
        const message = await alert.getText();

        assert.ok(message.includes("fecha no puede ser futura"));
        await alert.accept();

const tableText = await driver.findElement(By.id("transaction-list")).getText();

assert.ok(
    !tableText.includes("Fecha Invalida"),
    "El movimiento con fecha futura no debió registrarse"
);    });
});
