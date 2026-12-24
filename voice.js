// Must be the same name and starting products as in inventory.js
const STORAGE_KEY = "ma5zoni_inventory";
const DEFAULT_PRODUCTS = [
    { id: 1, name: "Rice 1kg",  category: "Grains", quantity: 24, minimum: 5 },
    { id: 2, name: "Sugar 1kg", category: "Grains", quantity: 3,  minimum: 5 },
    { id: 3, name: "Tea box",   category: "Drinks", quantity: 0,  minimum: 5 }
];

// Price of ONE unit of each product, used for the Sales page
const PRICES = { "rice 1kg": 30, "sugar 1kg": 30, "tea box": 45, "tomatoes": 10 };
const SALES_KEY = "ma5zoni_sales"; // script.js reads the same name

// Saves one sale so the Sales page can show it
function recordSale(name, qty) {
    const sales = JSON.parse(localStorage.getItem(SALES_KEY) || "[]");
    const now = new Date();
    sales.push({
        name: name,
        qty: qty,
        price: (PRICES[name.toLowerCase()] || 0) * qty, // total for this sale
        time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        date: now.toDateString()
    });
    localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

// Read the products that the Inventory page uses
function loadProducts() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
}

// "Rice 1kg" -> "rice", so you only need to say "rice"
function simpleName(name) {
    return name.toLowerCase().replace(/\s*\d+\s*(kg|g|ml|l)$/, "").trim();
}

// Finds a product by name (also matches tomato / tomatoes)
function findProduct(products, spoken) {
    const exact = products.find(function (p) { return p.name.toLowerCase() === spoken; });
    if (exact) return exact;

    const a = simpleName(spoken);
    return products.find(function (p) {
        const b = simpleName(p.name);
        return a === b || a + "s" === b || a + "es" === b || b + "s" === a || b + "es" === a;
    });
}

let pending = null;

// Speech recognition is built into the browser
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
    recognition.lang = "en-US";          // language to listen for
    recognition.interimResults = false;  // only give the final sentence
}

// The browser sometimes writes numbers as words
const numberWords = {
    one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5,
    six: 6, seven: 7, eight: 8, nine: 9, ten: 10
};

function $(id) {return document.getElementById(id);}

function showFeedback(text, isBad) {
    $("feedback").textContent = text;
    $("feedback").classList.remove("hidden");
    $("feedback").classList.toggle("bad", isBad);
}

function showDone(text) {
    $("done").textContent = text;
    $("done").classList.remove("hidden");
}


const playButtons = document.querySelectorAll(".playBtn");
for (let i=0; i < playButtons.length; i++) {
    playButtons[i].addEventListener("click", function () {
        showFeedback('Playing: "' + this.dataset.text + '" \u{1F50A}',false);
    });
}

// Runs when the mic (or practice) button is pressed
function listen() {
    // Forget any earlier command that was not confirmed
    pending = null;
    $("confirm").classList.add("hidden");
    $("done").classList.add("hidden");
    $("said").classList.add("hidden");

    // If something was typed, use it instead of the mic
    const typed = $("typed").value.trim();
    if (typed !== "") {
        $("typed").value = "";
        handleCommand(typed);
        return;
    }

    if (!recognition) {
        showFeedback("Voice is not supported in this browser. Please type instead.", true);
        return;
    }

    try {
        recognition.start();
        showFeedback("Listening... speak now", false);
    } catch (error) {
        // start() fails if it is already listening, so we do nothing
    }
}

// Takes a sentence (spoken or typed) and checks it
function handleCommand(text) {
    $("saidText").textContent = text;
    $("said").classList.remove("hidden");

    // lower case, remove the final dot, split into words
    const parts = text.toLowerCase().trim().replace(/[.!?]+$/, "").split(/\s+/);

    const action = parts[0];
    const qty = numberWords[parts[1]] || Number(parts[1]);
    const item = parts.slice(2).join(" ");

    const valid = (action === "add" || action === "sell" || action === "remove") &&
                  Number.isInteger(qty) && qty > 0 &&
                  item !== "";

    if (valid) {
        pending = { action: action, qty: qty, item: item };
        showFeedback("Correct!", false);
        $("question").textContent = action.charAt(0).toUpperCase() + action.slice(1) + " " + qty + " " + item + "?";
        $("confirm").classList.remove("hidden");
    } else {
        showFeedback('Try again, say "Sell 3 tomatoes"', true);
    }
}

if (recognition) {
    // The browser understood something
    recognition.onresult = function (event) {
        handleCommand(event.results[0][0].transcript);
    };

    // Something went wrong
    recognition.onerror = function (event) {
        if (event.error === "not-allowed") {
            showFeedback("Please allow the microphone, then try again.", true);
        } else if (event.error === "no-speech") {
            showFeedback("I didn't hear anything. Try again.", true);
        } else if (event.error === "network") {
            showFeedback("Voice needs an internet connection.", true);
        } else {
            showFeedback("Voice error: " + event.error, true);
        }
    };
}

$("mic").addEventListener("click", listen);
$("practice").addEventListener("click", listen);

$("okBtn").addEventListener("click", function () {
    if (pending === null) return;
    const action = pending.action;
    const item = pending.item;
    const qty = pending.qty;

    const products = loadProducts(); // always read the newest numbers
    let product = findProduct(products, item);
    let message;

    if (action === "add") {
        if (!product) {
            // a new item, so create it the same way inventory.js does
            const nextId = products.reduce(function (m, p) { return Math.max(m, p.id); }, 0) + 1;
            const name = item.charAt(0).toUpperCase() + item.slice(1);
            product = { id: nextId, name: name, category: "General", quantity: 0, minimum: 5 };
            products.push(product);
        }
        product.quantity += qty;
        message = "Done! " + qty + " " + product.name + " added (total: " + product.quantity + ")";
    } else if (!product) {
        message = item + " is not in your inventory.";
    } else if (product.quantity < qty) {
        message = "Not enough " + product.name + " in stock. You only have " + product.quantity + ".";
    } else {
        product.quantity -= qty;
        if (action === "sell") recordSale(product.name, qty); // not for "remove"
        const word = action === "sell" ? "sold" : "removed";
        message = "Done! " + qty + " " + product.name + " " + word + " (left: " + product.quantity + ")";
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); // save for the Inventory page
    showDone(message);
    $("confirm").classList.add("hidden");
    pending = null;
});

$("cancelBtn").addEventListener("click", function () {
    $("confirm").classList.add("hidden");
    showDone("Cancelled. Nothing was changed.");
    pending = null;
});