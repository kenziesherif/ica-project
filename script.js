// Build by Hania Nashaat
const sales=[
    {name: "Tomatoes (5 kg)", price:150},
    {name: "Potatoes (10 kg)", price:200},
    {name: "Onions (3 kg)", price:60}
];
const purchases=[];

function addRow(listId, name, price){
    const row=document.createElement("div");
    row.className="list-item";

    const left=document.createElement("span");
    left.textContent=name;
    
    const right=document.createElement("span");
    right.textContent=price + " EGP";

    row.append(left,right);
    document.getElementById(listId).appendChild(row);
}
 function sumOf(items){
    let total=0;
    for (const item of items){
        total += item.price;
    }
    return total;
 }
 function updateTotal(){
    document.getElementById("totalSales").textContent=sumOf(sales) + " EGP";
    document.getElementById("totalPurchases").textContent="Purchases total: " + sumOf(purchases) + " EGP";
 }

 for (const sale of sales){
    addRow("salesList", sale.name, sale.price);
 }
 updateTotal();

 document.getElementById("addBtn").addEventListener("click", function(){
    const supplier= document.getElementById("supplier").value.trim();
    const amount= Number (document.getElementById("amount").value);
    const message= document.getElementById("message");

    if (supplier ===""|| amount <=0) {
        message.textContent="Please enter a supplier name and an amount."; 
        return;
    }
    
    message.textContent="";
    purchases.push({name: supplier, price: amount});
    addRow("purchasesList", supplier, amount);
    updateTotal();

    document.getElementById("supplier").value="";
    document.getElementById("amount").value="";
});

document.getElementById("resetBtn").addEventListener("click", function(){
    purchases.length=0;
    document.getElementById("purchasesList").innerHTML="";
    updateTotal();
});

async function getWeather(){
    const rainTip=document.getElementById("rainTip");
    try {
        const res= await fetch("https://api.open-meteo.com/v1/forecast?latitude=30.0444&longitude=31.2357&current=temperature_2m,weather_code");
        const data= await res.json();
        const temp= Math.round(data.current.temperature_2m);
        const code= data.current.weather_code;

        if(code>= 51){
            rainTip.textContent=`It's raining! cover the stock! (Currently ${temp}°C)`;
        } else {
            rainTip.textContent=`Good weather for restocking. (Currently ${temp}°C)`;
        }
    } catch (error) {
        rainTip.textContent="Couldn't load the weather right now.";
       }
     }
     getWeather();