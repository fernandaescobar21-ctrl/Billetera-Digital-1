/* === SEGURIDAD Y SESIÓN === */
function login() {
    const user = document.getElementById("user").value.trim();
    const pass = document.getElementById("pass").value.trim();
    const msg = document.getElementById("msg");

    if (user === "admin" && pass === "1234") {
        localStorage.setItem("logueado", "true");
        // Saldo inicial si no existe
        if (!localStorage.getItem("balance")) localStorage.setItem("balance", "60000");
        window.location.href = "menu.html";
    } else {
        msg.textContent = "❌ Credenciales incorrectas (admin/1234)";
        msg.className = "text-danger text-center mt-2";
    }
}

function protect() {
    if (localStorage.getItem("logueado") !== "true") {
        window.location.href = "login.html";
    }
}

function logout() {
    localStorage.removeItem("logueado");
    window.location.href = "login.html";
}

/* === GESTIÓN DE SALDO === */
function updateBalanceUI() {
    const balance = parseFloat(localStorage.getItem("balance")) || 0;
    const el = document.getElementById("balance");
    if (el) el.textContent = `$${balance.toLocaleString('es-CL')}`;
}

function deposit() {
    const amount = parseFloat(document.getElementById("amount").value);
    if (amount > 0) {
        let balance = parseFloat(localStorage.getItem("balance")) || 0;
        balance += amount;
        localStorage.setItem("balance", balance);
        saveTransaction(`Depósito realizado`, amount, "positive");
        window.location.href = "menu.html";
    } else {
        alert("Ingresa un monto válido");
    }
}

function sendMoney() {
    const amount = parseFloat(document.getElementById("sendAmount").value);
    const contactIdx = document.getElementById("contactSelect").value;
    let balance = parseFloat(localStorage.getItem("balance")) || 0;

    if (contactIdx === "" || isNaN(amount) || amount <= 0) {
        alert("Selecciona un contacto e ingresa un monto válido");
        return;
    }
    if (amount > balance) {
        alert("Saldo insuficiente");
        return;
    }

    balance -= amount;
    localStorage.setItem("balance", balance);
    saveTransaction(`Envío de dinero`, amount, "negative");
    window.location.href = "menu.html";
}

/* === CONTACTOS ACTUALIZADOS === */
function loadContacts() {
    const contacts = JSON.parse(localStorage.getItem("contacts")) || [];
    const select = document.getElementById("contactSelect");
    if (!select) return;

    select.innerHTML = '<option value="">Seleccionar destinatario...</option>';
    contacts.forEach((c, i) => {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = `${c.name} | ${c.bank} | RUT: ${c.rut}`;
        select.appendChild(opt);
    });
}

function saveContact() {
    const name = document.getElementById("cName").value.trim();
    const rut = document.getElementById("cRut").value.trim();
    const bank = document.getElementById("cBank").value.trim();
    const account = document.getElementById("cAccount").value.trim();

    if (name && rut && bank && account) {
        const contacts = JSON.parse(localStorage.getItem("contacts")) || [];
        contacts.push({ name, rut, bank, account });
        localStorage.setItem("contacts", JSON.stringify(contacts));
        
        loadContacts(); // Recargar lista
        
        // Cerrar modal (Bootstrap 5)
        const modalEl = document.getElementById('contactModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
        
        // Limpiar campos
        document.getElementById("cName").value = "";
        document.getElementById("cRut").value = "";
        document.getElementById("cBank").value = "";
        document.getElementById("cAccount").value = "";
    } else {
        alert("Completa todos los campos: Nombre, RUT, Banco y Cuenta");
    }
}

/* === HISTORIAL === */
function saveTransaction(type, amount, classType) {
    let txs = JSON.parse(localStorage.getItem("transactions")) || [];
    txs.unshift({
        desc: type,
        amount: (classType === "positive" ? "+$" : "-$") + amount.toLocaleString('es-CL'),
        color: classType,
        date: new Date().toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })
    });
    localStorage.setItem("transactions", JSON.stringify(txs));
}

function loadTransactions() {
    const list = document.getElementById("transactionList");
    const txs = JSON.parse(localStorage.getItem("transactions")) || [];
    if (!list) return;

    list.innerHTML = txs.map(t => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            <div>
                <small class="text-muted d-block">${t.date}</small>
                <strong>${t.desc}</strong>
            </div>
            <span class="${t.color === 'positive' ? 'text-success' : 'text-danger'} fw-bold">
                ${t.amount}
            </span>
        </li>
    `).join("");
}