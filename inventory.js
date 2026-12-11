// feature 2 inevntory management Remas Ashraf 
let products = [
    { name:"Rice 1kg", category:"Grains" , quantity:24, minimum:5},
    {name:"Sugar 1kg", category:"Sugar" , quantity:3, minimum:5},
    {name:"Tea box", category:"Drinks" , quantity:0, minimum:5}
];
let filter = "all";
const list = document.getElementById("product-list");
const search = document.getElementById("search-input");

function status(p){
    if (p.quantity === 0) return "out";
    if(p.quantity <= p.minimum) return "low";
    return "available";
}

function render(){
    let shown = products.filter(p =>
        p.name.toLowerCase().includes(search.value.toLowerCase())&&
        (filter === "all" || status(p) === filter)
    );

    list.innerHTML = shown.map(p => `
        <button class="product-card" data-name="${p.name}" type="button">
        <span class="product-info">
        <h3>${p.name}</h3>
        <p>${p.quantity} units</p>
        </span>
        <span class="badge ${status(p)}">${status(p)}</span>
        </button>
        `).join("");

        document.getElementById("total-products").textContent = products.length + " items";
        document.getElementById("summary-meta").textContent =
        `Low ${products.filter(p => status(p)==="low" ).length} • Out ${products.filter(p => status(p)==="out").length}`;

        document.getElementById("no-results").hidden = shown.length > 0 || products.length ===0;
        document.getElementById("empty-inventory").hidden = products.length > 0;     
}

search.addEventListener("input" , render);
document.querySelectorAll(".chip").forEach(b => {
    b.onclicl = () => {
        filter = b.dataset.filter;
        document.querySelectorAll(".chip").forEach(c =>
            c.classList.toggle("active", c === b ));
        render();
    };
});

function clearFilters(){
    search.value = "";
    filter = "all";
    document.querySelector('[data-filter="all"]').click();
}

document.getElementById("clear-filters").onclick = clearFilters;
document.getElementById("clear-from-empty").onclick = clearFilters;

document.querySelectorAll(".open-add").forEach(b =>
    b.onclick = () => document.getElementById("add-dialog").showModal());
    document.getElementById("cancel-add").onclick = () =>
        document.getElementById("add-dialog").close();

    document.getElementById("product-form").onsubmit = e => {
        e.preventDefault();

        let name = document.getElementById("product-name").value.trim();
        let quantity = Number(document.getElementById("product-quantity").value);
        let minimum = Number(document.getElementById("product-minimum").value);

        if(!name || document.getElementById("product-quantity").value === "" ||
        !Number.isInteger(quantity) || quantity < 0 ||
        !Number.isInteger(minimum) || minimum < 1){
            document.getElementById("form=message").textContent = " Enter valid details.";
            return;
        }
        products,push({
            name,
            category: document.getElementById("product-category").value,
            quantity,
            minimum
        });
        e.target.reset();
        document.getElementById("add-dialog").close();
        clearFilters();
    };
    list.onclick = e => {
        let card = e.target.closest(".product-card");
        if(!card) return;

        let p = products.find(p => p.name === card.dataset.name);
        document.getElementById("details-title").textContext = p.name;

        document.getElementById("details-content").innerHTML =
        `<dt>Category</dt><dd>${p.category}</dd>
        <dt>Quantity</dt><dd>${p.quantity} units </dd>
        <dr>Status</dt><dd>${status(p)}</dd>
        <dt>Minimum stock</dt><dd>${p.minimum} units </dd> `;

        document.getElementById("details-dialog").show.Modal();
    };
    document.getElementById("close-details").onclick = () =>
        document.getElementById("details-dialog").close();
    render();



