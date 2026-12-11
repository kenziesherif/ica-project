// Built by Hania Nashaat
const last= JSON.parse(localStorage.getItem("lastPurchase"));

if (last){
    document.getElementById("savedLine").textContent=
     last.name + ", Qty " + last.qty + ", total cost " + last.price;
    document.getElementById("savedStock").textContent = "Stock updated: +" + last.qty;
    showHistory ("historyList",last.name);
} else{
    showHistory("historyList");
}