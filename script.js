// Built by Hania Nashaat
const sales=[
    {name: "Rice 1kg", qty:2, price: 60, time:"10:30 AM"},
    {name: "Sugar 1kg", qty:3, price: 90, time:"11:15 AM"},
    {name: "Tea box", qty:1, price: 45, time:"12:40 PM"},
    ] ;

// Add today's voice sales (saved by voice.js)
const voiceSales = JSON.parse(localStorage.getItem("ma5zoni_sales") || "[]");
const today = new Date().toDateString();
sales.push(...voiceSales.filter(sale => sale.date === today));

let total=0;
for(const sale of sales){
    total += sale.price;
    document.getElementById("salesList").appendChild(
        makeCard("blue", sale.name, "Qty: " + sale.qty, sale.price, sale.time)
    );
}
document.getElementById("totalSales").textContent=total;

 document.getElementById("dateBanner").textContent=
"Today, " + new Date().toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"numeric"});

showHistory("historyList");

document.getElementById("saveBtn").addEventListener("click" , function(){
    const name= document.getElementById("itemName").value.trim();
    const qty= Number(document.getElementById("qty").value);
    const cost= Number(document.getElementById("cost").value);

if (name ===""|| qty <=0 || cost<=0) {
    document.getElementById("message").textContent = "Please fill in the item, quantity and cost.";
    return;
}
    const date= new Date ().toLocaleDateString("en-GB", {day:"numeric", month:"short"});
    const item= {name: name, qty: qty, price: cost, date: date};
    
     const history= loadHistory();
     history.unshift(item);
     localStorage.setItem("history", JSON.stringify(history));
     localStorage.setItem("lastPurchase", JSON.stringify(item));

     window.location.href= "saved.html";
});

async function getWeather(){
    const rainTip=document.getElementById("rainTip");
    try {
        const res= await fetch("https://api.open-meteo.com/v1/forecast?latitude=30.0444&longitude=31.2357&current=temperature_2m,weather_code");
        const data= await res.json();
        const temp= Math.round(data.current.temperature_2m);
        const code= data.current.weather_code;

        if(code>= 51){
            rainTip.textContent=`It's raining, cover the stock! (Currently ${temp}°C)`;
        } else {
            rainTip.textContent=`Good weather for restocking. (Currently ${temp}°C)`;
        }
    } catch (error) {
        rainTip.textContent="Couldn't load the weather right now.";
       }
     }
     getWeather();