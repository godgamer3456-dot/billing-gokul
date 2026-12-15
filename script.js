
let foods = JSON.parse(localStorage.getItem("restaurantFoods")) || [
    {id: 1, name: "Chicken Biriyani", price: 180},
    {id: 2, name: "Mutton Biriyani", price: 280},
    {id: 3, name: "Parotta", price: 40},
    {id: 4, name: "Chicken 65", price: 120},
    {id: 5, name: "Dosa", price: 50}
];

let bills = JSON.parse(localStorage.getItem("restaurantBills")) || [];
let cart = [];

function saveData() {
    localStorage.setItem("restaurantFoods", JSON.stringify(foods));
    localStorage.setItem("restaurantBills", JSON.stringify(bills));
}

function money(value) {
    return "₹" + Number(value).toFixed(2);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ADD FOOD

function addFood() {
    let name = document.getElementById("foodName").value.trim();
    let price = Number(document.getElementById("foodPrice").value);

    if (!name || !Number.isFinite(price) || price <= 0) {
        alert("Enter a valid food name and price!");
        return;
    }

    foods.push({
        id: Date.now(),
        name: name,
        price: price
    });

    saveData();

    document.getElementById("foodName").value = "";
    document.getElementById("foodPrice").value = "";

    renderAll();
}

// DELETE FOOD

function deleteFood(id) {
    if (!confirm("Delete this food item?")) return;

    foods = foods.filter(food => food.id !== id);

    // Remove deleted food from current cart
    cart = cart.filter(item => item.id !== id);

    saveData();
    renderAll();
}

// CHANGE FOOD PRICE

function editFood(id) {
    let food = foods.find(item => item.id === id);
    if (!food) return;

    let newPrice = prompt(
        "Enter new price for " + food.name,
        food.price
    );

    if (newPrice === null || newPrice.trim() === "") return;

    let price = Number(newPrice);

    if (!Number.isFinite(price) || price <= 0) {
        alert("Enter a valid price!");
        return;
    }

    food.price = price;

    // Update current cart price too
    cart.forEach(item => {
        if (item.id === id) item.price = price;
    });

    saveData();
    renderAll();
}

// DISPLAY FOOD MENU

function renderFoods() {
    let list = document.getElementById("foodList");
    let select = document.getElementById("foodSelect");

    list.innerHTML = "";
    select.innerHTML = "";

    if (foods.length === 0) {
        list.innerHTML = "<p>No food items available.</p>";
        select.innerHTML = "<option value=''>No food items</option>";
    }

    foods.forEach(food => {
        list.innerHTML += `
            <div class="food-item">
                <div>
                    <strong>${escapeHTML(food.name)}</strong>
                    <span>${money(food.price)}</span>
                </div>
                <div class="actions">
                    <button class="edit"
                        onclick="editFood(${food.id})">Edit</button>
                    <button class="delete"
                        onclick="deleteFood(${food.id})">Delete</button>
                </div>
            </div>
        `;

        select.innerHTML += `
            <option value="${food.id}">
                ${escapeHTML(food.name)} - ${money(food.price)}
            </option>
        `;
    });
}

// ADD FOOD TO CART

function addToCart() {
    let id = Number(document.getElementById("foodSelect").value);
    let quantity = Number(document.getElementById("quantity").value);

    let food = foods.find(item => item.id === id);

    if (!food || !Number.isSafeInteger(quantity) ||
        quantity < 1 || quantity > 1000) {
        alert("Select food and enter a valid quantity!");
        return;
    }

    let existing = cart.find(item => item.id === id);

    if (existing) {
        if (existing.quantity + quantity > 1000) {
            alert("Maximum quantity is 1000.");
            return;
        }
        existing.quantity += quantity;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            quantity: quantity
        });
    }

    document.getElementById("quantity").value = 1;

    renderCart();
}

// REMOVE CART ITEM

function removeCart(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

// DISPLAY CART

function renderCart() {
    let list = document.getElementById("cartList");
    let total = 0;

    list.innerHTML = "";

    cart.forEach(item => {
        let subtotal = item.price * item.quantity;
        total += subtotal;

        list.innerHTML += `
            <div class="cart-item">
                <span>
                    ${escapeHTML(item.name)}
                    (${item.quantity} × ${money(item.price)})
                </span>
                <strong>${money(subtotal)}</strong>
                <button class="delete"
                    onclick="removeCart(${item.id})">Remove</button>
            </div>
        `;
    });

    if (cart.length === 0) {
        list.innerHTML = "<p>No items selected.</p>";
    }

    document.getElementById("grandTotal").textContent = money(total);
}

// GENERATE BILL

function generateBill() {
    let customer = document.getElementById("customerName")
        .value.trim();

    if (!customer) {
        alert("Enter customer name!");
        return;
    }

    if (cart.length === 0) {
        alert("Please add food items!");
        return;
    }

    let items = cart.map(item => ({...item}));
    let total = items.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    let bill = {
        id: "BILL-" + Date.now(),
        customer: customer,
        date: new Date().toLocaleString(),
        items: items,
        total: total
    };

    bills.unshift(bill);
    saveData();

    showReceipt(bill);

    cart = [];
    document.getElementById("customerName").value = "";

    renderAll();

    // Open browser print dialog
    window.print();
}

// PRINT RECEIPT

function showReceipt(bill) {
    let receipt = document.getElementById("receipt");

    let rows = bill.items.map(item => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${item.quantity}</td>
            <td>${money(item.price)}</td>
            <td>${money(item.price * item.quantity)}</td>
        </tr>
    `).join("");

    receipt.innerHTML = `
        <h2>RESTAURANT</h2>
        <p>Thank you for visiting!</p>
        <hr>
        <p><strong>Bill ID:</strong> ${escapeHTML(bill.id)}</p>
        <p><strong>Customer:</strong> ${escapeHTML(bill.customer)}</p>
        <p><strong>Date:</strong> ${escapeHTML(bill.date)}</p>

        <table>
            <thead>
                <tr>
                    <th>Food</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>

        <h2>Total: ${money(bill.total)}</h2>
        <p>Visit Again!</p>
    `;
}

// BILL HISTORY

function renderHistory() {
    let list = document.getElementById("historyList");
    let search = document.getElementById("historySearch")
        .value.toLowerCase();

    list.innerHTML = "";

    let filtered = bills.filter(bill =>
        bill.customer.toLowerCase().includes(search) ||
        bill.id.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        list.innerHTML = "<p>No bills found.</p>";
        return;
    }

    filtered.forEach(bill => {
        list.innerHTML += `
            <div class="history-item">
                <div>
                    <strong>${escapeHTML(bill.customer)}</strong>
                    <p>${escapeHTML(bill.id)}</p>
                    <small>${escapeHTML(bill.date)}</small>
                </div>
                <strong>${money(bill.total)}</strong>
                <button onclick="printOldBill('${bill.id}')">
                    Print
                </button>
            </div>
        `;
    });
}

// PRINT OLD BILL

function printOldBill(id) {
    let bill = bills.find(item => item.id === id);

    if (!bill) return;

    showReceipt(bill);
    window.print();
}

// DASHBOARD

function renderDashboard() {
    let sales = bills.reduce((sum, bill) => sum + bill.total, 0);

    document.getElementById("sales").textContent = money(sales);
    document.getElementById("billCount").textContent = bills.length;
    document.getElementById("foodCount").textContent = foods.length;
}

// REFRESH ALL SECTIONS

function renderAll() {
    renderFoods();
    renderCart();
    renderHistory();
    renderDashboard();
}

// INITIALIZE WEBSITE

renderAll();
