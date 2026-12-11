const stock = { tomatoes:10, potatoes: 10};

const samples = ["Add 20 tomatoes", "Sell 3 potatoes"];
let nextSample = 0;
let pending = null;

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

function listen() {
    let text = $("typed").value.trim();
    if (text === "") {
        text = samples[nextSample];
        nextSample = (nextSample + 1) % samples.length;
    }
$("saidText").textContent= text;
$("said").classList.remove("hidden");
$("done").classList.add("hidden");

const parts = text.toLowerCase().split(" ");
const valid = parts.length === 3 &&
              (parts[0] === "add" || parts[0] === "sell") &&
              !isNaN(parts[1]) && Number(parts[1]) > 0;

if (valid) {
    pending = { action: parts[0], qty: Number(parts[1]), item: parts[2] }; 
    showFeedback("Correct!", false); 
    $("question").textContent = parts[0].charAt(0).toUpperCase() + parts[0].slice(1) + " " + parts[1] + " " + parts[2] + "?";
    $("confirm").classList.remove("hidden");
} else {
    pending = null;
    showFeedback('Try again, say "Sell 3 tomatoes"', true);
    $("confirm").classList.add("hidden");
}
$("typed").value = "";
}

$("mic").addEventListener("click", listen);
$("practice").addEventListener("click", listen);

$("okBtn").addEventListener("click", function () {
    if (pending === null) return;
    const item = pending.item;
    const qty = pending.qty;
    const current = stock[item] || 0;

    if (pending.action === "add") {
        stock[item] = current + qty;
        showDone("Done! " + qty + " " + item + " added (total: " + stock[item] + ")");
    } else if (current < qty) {
         showDone("Not enough " + item + " in stock. You only have " + current + ".");
    } else {
        stock[item] = current - qty;
        showDone("Done! " + qty + " " + item + " sold (left: " + stock[item] + ")");
    }
    $("confirm").classList.add("hidden");
    pending = null;
});

$("cancelBtn").addEventListener("click", function () {
    $("confirm").classList.add("hidden");
    showDone ("Cancelled. Nothing was changed.");
    pending = null;
});