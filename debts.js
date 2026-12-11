const defaultData = {
customers: [
{ name: "Ahmed", phone: "0100 ... ", owed: 500 },
{ name: "Mona", phone: "0111 ... ", owed: 300 },
{ name: "Omar", phone:"0122...", owed:400 }
],

suppliers: [
    { name: "Al-Nour", due: "12 Nov", owed: 300, status: "overdue" },
    { name: "Delta",due: "25 Nov", owed: 500, status: "upcoming" },
    { name: "Orabi",due: "",owed: 0,status: "paid" }
 ]
};
function loadData() {
return JSON.parse(localStorage.getItem("debtData")) || defaultData;
}
function saveData(d) { localStorage.setItem("debtData", JSON.stringify(d)); }

function render() {
const data = loadData();
const q = document.getElementById("search").value.toLowerCase();
const cl = document.getElementById("customerList");
cl.innerHTML = "";
data.customers
.filter(c => c.name.toLowerCase().includes(q))
.forEach(c => {
cl.innerHTML += `<div class="card grey list-item">
<div><b>${c.name}</b><br><small>${c.phone}</small></div>
<span>${c.owed} Owed</span></div>`;
});
const sl = document.getElementById("supplierList");
sl.innerHTML = "";
data.suppliers
.filter(s => s.name.toLowerCase().includes(q))
.forEach(s => {
const color = s.status === "overdue" ? "red" : s.status === "paid" ? "green" : "grey";
sl.innerHTML += `<div class="card ${color} list-item">
<b>${s.name}</b><span>${s.status === "paid" ? "Paid" : (s.due || s.owed + " owed")}</span></div>`;
});
  document.getElementById("owedToMe").textContent =
    data.customers.reduce((t, c) => t + c.owed, 0).toLocaleString();
document.getElementById("iOwe").textContent =
    data.suppliers.reduce((t, s) => t + s.owed, 0).toLocaleString();
}

function setTab(which) {
    document.getElementById("customerSection").style.display = which === "c" ? "block" : "none";
    document.getElementById("supplierSection").style.display = which === "s" ? "block" : "none";
    document.getElementById("tabCustomers").classList.toggle("active", which ==="c" );
    document.getElementById("tabSuppliers").classList.toggle("active", which === "s");

}

if(document.getElementById("customerList")) {
    if(!sessionStorage.getItem("started")){
        localStorage.removeItem("debtData");
        sessionStorage.setItem("started", "yes");
        
    }
    document.getElementById("search").addEventListener("input", render);
    document.getElementById("tabCustomers").onclick = () => setTab("c");
    document.getElementById("tabSuppliers").onclick = () => setTab("s");
    const modal = document.getElementById("supplierModal");
    const nameInput = document.getElementById("supName");
    const amountInput = document.getElementById("supAmount");
    document.getElementById("addSupplierBtn").onclick = () => {nameInput.value = ""; amountInput.value = ""; modal.hidden = false; nameInput.focus(); };
    document.getElementById("supCancel").onclick = () => {modal.hidden = true; };
    document.getElementById("supAdd").onclick = () => {
        const name =nameInput.value.trim();
        const amount = Number(amountInput.value);
        if(!name || amount <=0) return;
        const data = loadData();
        data.suppliers.push({name: name, due: "", owed:amount, status:"upcoming"});
        saveData(data);
        modal.hidden = true;
        render();

    };
    render();
}