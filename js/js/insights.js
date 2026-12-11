const orderBtn = document.getElementById("order-btn");
const rainTip = document.getElementById("rain-tip");
let isOrdered=false;
orderBtn.addEventListener("click", function(){
    isOrdered = !isOrdered;
    if (isOrdered){
        orderBtn.textContent="✓ Restock Ordered";
        orderBtn.classList.add("ordered");
    }else{
        orderBtn.textContent="Order Now";
        orderBtn.classList.remove("ordered");
    }
});

async function getWeather() {
    try{
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=30.0444&longitude=31.2357&current=temperature_2m,weather_code");
        const data = await response.json();
        const code = data.current.weather_code;
        const temp= data.current.temperature_2m;
        if (code>=51){
            rainTip.textContent = `It's raining, cover the vegetables! (Currently ${temp}°C in Cairo — keep cover ready)`;
        } else {
            rainTip.textContent = `No rain today! (${temp}°C in Cairo)`;
        } 
    } catch (error){
        console.log("Weather API error:", error);
    }
}
getWeather();


