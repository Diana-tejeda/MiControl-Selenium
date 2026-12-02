
// MICONTROL - CONTROL DE FINANZAS

// Obtener los elementos HTML

// AUTENTICACIÓN DE DEMOSTRACIÓN

const loginScreen = document.getElementById("login-screen");
const appContainer = document.querySelector(".app-container");
const loginForm = document.getElementById("login-form");
const loginUsername = document.getElementById("login-username");
const loginPassword = document.getElementById("login-password");
const loginError = document.getElementById("login-error");
const logoutButton = document.getElementById("logout-button");

// Credenciales destinadas exclusivamente a las pruebas
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "Admin123*";

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionIdInput = document.getElementById("transaction-id");

const transactionList = document.getElementById("transaction-list");
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const savingsRateElement = document.getElementById("savings-rate");

const searchInput = document.getElementById("search");
const filterTypeInput = document.getElementById("filter-type");
const filterCategoryInput = document.getElementById("filter-category");

const submitButton = document.getElementById("submit-button");
const cancelButton = document.getElementById("cancel-edit");
const formTitle = document.getElementById("form-title");

// Categorías disponibles según el tipo de movimiento
const categoryOptions = {
    income: [
        "Salario",
        "Freelance",
        "Negocio",
        "Regalos",
        "Otros ingresos"
    ],
    expense: [
        "Alimentación",
        "Transporte",
        "Vivienda",
        "Servicios",
        "Salud",
        "Educación",
        "Entretenimiento",
        "Otros gastos"
    ]
};

// Actualizar las categorías según el tipo seleccionado
function updateCategoryOptions(selectedCategory = "") {
    const categories = categoryOptions[typeInput.value];

    categoryInput.innerHTML =
        '<option value="">Selecciona una categoría</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryInput.appendChild(option);
    });

    // Mantener categorías anteriores al editar registros existentes
    if (
        selectedCategory &&
        !categories.includes(selectedCategory)
    ) {
        const option = document.createElement("option");
        option.value = selectedCategory;
        option.textContent = selectedCategory;
        categoryInput.appendChild(option);
    }

    categoryInput.value = selectedCategory;
}

// Cargar movimientos guardados
let transactions = JSON.parse(
    localStorage.getItem("micontrol_transactions") || "[]"
);

// Actualizar las opciones del filtro de categorías
function updateCategoryFilter() {
    const selectedCategory = filterCategoryInput.value;

    const categories = [
        ...new Set(
            transactions.map(item => item.category)
        )
    ].sort();

    filterCategoryInput.innerHTML =
        '<option value="all">Todas las categorías</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        filterCategoryInput.appendChild(option);
    });

    filterCategoryInput.value =
        categories.includes(selectedCategory)
            ? selectedCategory
            : "all";
}

// Obtener la fecha local
function getLocalDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Mostrar fecha actual
document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("es-DO", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Establecer fecha inicial y máxima del formulario
dateInput.value = getLocalDate();
dateInput.max = getLocalDate();

// Formatear cantidades en pesos dominicanos
function formatMoney(amount) {
    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP"
    }).format(amount);
}

// Guardar información en LocalStorage
function saveTransactions() {
    localStorage.setItem(
        "micontrol_transactions",
        JSON.stringify(transactions)
    );

    updateCategoryFilter();
}

// Actualizar el resumen financiero
function updateSummary() {
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = totalIncome - totalExpense;

    // Calcular el porcentaje de ahorro
    const savingsRate = totalIncome > 0
        ? (balance / totalIncome) * 100
        : 0;

    balanceElement.textContent = formatMoney(balance);
    incomeElement.textContent = formatMoney(totalIncome);
    expenseElement.textContent = formatMoney(totalExpense);

    // Mostrar la tasa de ahorro con dos decimales
    savingsRateElement.textContent =
        `${savingsRate.toFixed(2)}%`;

    // Cambiar el color según el resultado
    savingsRateElement.classList.toggle(
        "positive",
        savingsRate >= 0
    );

    savingsRateElement.classList.toggle(
        "negative",
        savingsRate < 0
    );
}

// Mostrar los movimientos en la tabla
function renderTransactions() {
    transactionList.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const filter = filterTypeInput.value;
    const categoryFilter = filterCategoryInput.value;

    const filteredTransactions = transactions
        .filter(item => {
            const matchesSearch =
                item.description.toLowerCase().includes(search) ||
                item.category.toLowerCase().includes(search);

            const matchesType =
                filter === "all" || item.type === filter;

            const matchesCategory =
                categoryFilter === "all" ||
                item.category === categoryFilter;

            return matchesSearch &&
                matchesType &&
                matchesCategory;
        })
        .sort((a, b) => {
            return b.date.localeCompare(a.date) ||
                b.id - a.id;
        });

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No se encontraron movimientos.
                </td>
            </tr>
        `;
    }

    filteredTransactions.forEach(item => {
        const row = document.createElement("tr");

        const amountClass =
            item.type === "income"
                ? "amount-income"
                : "amount-expense";

        const sign =
            item.type === "income" ? "+" : "-";

        const formattedDate = new Date(
            item.date + "T12:00:00"
        ).toLocaleDateString("es-DO");

        // Crear celdas de manera segura
        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = item.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = formattedDate;

        const amountCell = document.createElement("td");
        amountCell.className = amountClass;
        amountCell.textContent =
            sign + formatMoney(item.amount);

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Editar";
        editButton.className = "action-button edit-button";
        editButton.addEventListener("click", () => {
            editTransaction(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Eliminar";
        deleteButton.className = "action-button delete-button";
        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        actionsCell.append(editButton, deleteButton);

        row.append(
            descriptionCell,
            categoryCell,
            dateCell,
            amountCell,
            actionsCell
        );

        transactionList.appendChild(row);
    });

    document.getElementById("transaction-count").textContent =
        `${filteredTransactions.length} movimiento(s)`;
}

// Crear o actualizar un movimiento
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validar la descripción
    if (description.length < 3) {
        alert("La descripción debe tener al menos 3 caracteres.");
        descriptionInput.focus();
        return;
    }

    // Validar la cantidad
    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount < 0.01
    ) {
        alert("La cantidad debe ser de 0.01 o mayor.");
        amountInput.focus();
        return;
    }

    // Validar el tipo de movimiento
    if (!type) {
        alert("Selecciona el tipo de movimiento.");
        typeInput.focus();
        return;
    }

    // Validar la categoría
    if (!category) {
        alert("Selecciona una categoría.");
        categoryInput.focus();
        return;
    }

    // Validar la fecha
    if (!date) {
        alert("Selecciona una fecha.");
        dateInput.focus();
        return;
    }

    if (date > getLocalDate()) {
        alert("La fecha no puede ser futura.");
        dateInput.focus();
        return;
    }

    const existingId = Number(transactionIdInput.value);

    if (transactionIdInput.value) {
        const index = transactions.findIndex(
            item => item.id === existingId
        );

        if (index !== -1) {
            transactions[index] = {
                ...transactions[index],
                description,
                amount,
                type,
                category,
                date
            };

            alert("Movimiento actualizado correctamente.");
        }
    } else {
        const newTransaction = {
            id: Date.now(),
            description,
            amount,
            type,
            category,
            date
        };

        transactions.push(newTransaction);

        alert("Movimiento registrado correctamente.");
    }

    saveTransactions();
    updateSummary();
    renderTransactions();
    resetForm();
});

// Editar un movimiento
function editTransaction(id) {
    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) return;

    transactionIdInput.value = transaction.id;
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    updateCategoryOptions(transaction.category);
    dateInput.value = transaction.date;

    formTitle.textContent = "Editar movimiento";
    submitButton.textContent = "Actualizar movimiento";
    cancelButton.classList.remove("hidden");

    document.querySelector(".form-panel").scrollIntoView({
        behavior: "smooth"
    });
}

// Eliminar un movimiento
function deleteTransaction(id) {
    const confirmed = confirm(
        "¿Estás segura de que deseas eliminar este movimiento?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    updateSummary();
    renderTransactions();

    if (Number(transactionIdInput.value) === id) {
        resetForm();
    }

    alert("Movimiento eliminado correctamente.");
}

// Limpiar el formulario
function resetForm() {
    form.reset();

    transactionIdInput.value = "";
    dateInput.value = getLocalDate();
    dateInput.max = getLocalDate();
    updateCategoryOptions();

    formTitle.textContent = "Agregar movimiento";
    submitButton.textContent = "Guardar movimiento";
    cancelButton.classList.add("hidden");
}

// Cancelar una edición
cancelButton.addEventListener("click", resetForm);

// Buscar movimientos
searchInput.addEventListener("input", renderTransactions);

// Filtrar por tipo
filterTypeInput.addEventListener("change", renderTransactions);

// Filtrar por categoría
filterCategoryInput.addEventListener("change", renderTransactions);

// Actualizar categorías al cambiar el tipo de movimiento
typeInput.addEventListener("change", () => {
    updateCategoryOptions();
});

// Exportar movimientos a un archivo CSV
function exportTransactionsCSV() {
    if (transactions.length === 0) {
        alert("No hay movimientos para exportar.");
        return;
    }

    const headers = [
        "Descripción",
        "Tipo",
        "Categoría",
        "Fecha",
        "Cantidad"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.type === "income" ? "Ingreso" : "Gasto",
        item.category,
        item.date,
        item.amount.toFixed(2)
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(";")
        )
        .join("\n");

    // Agregar BOM para facilitar la lectura de caracteres especiales en Excel
    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "micontrol_movimientos.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Archivo CSV exportado correctamente.");
}

// Evento del botón de exportación
document.getElementById("export-csv").addEventListener(
    "click",
    exportTransactionsCSV
);


// CONTROL DE ACCESO - LOGIN

// Comprobar si existe una sesión activa
function checkLogin() {
    const isAuthenticated =
        sessionStorage.getItem("micontrol_authenticated") === "true";

    loginScreen.classList.toggle("hidden", isAuthenticated);
    appContainer.classList.toggle("hidden", !isAuthenticated);
}

// Cerrar sesión
logoutButton.addEventListener("click", function() {
    sessionStorage.removeItem("micontrol_authenticated");
    loginForm.reset();
    loginError.classList.add("hidden");
    checkLogin();
}); 

// Procesar inicio de sesión
loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    if (
        username === DEMO_USERNAME &&
        password === DEMO_PASSWORD
    ) {
        sessionStorage.setItem("micontrol_authenticated", "true");
        loginError.classList.add("hidden");
        loginForm.reset();

        checkLogin();
    } else {
        loginError.textContent = "Usuario o contraseña incorrectos.";
        loginError.classList.remove("hidden");
        loginPassword.value = "";
        loginPassword.focus();
    }
});

// Inicializar el estado de acceso
checkLogin();


// Inicializar aplicación
updateCategoryOptions();
updateCategoryFilter();
updateSummary();
renderTransactions();

