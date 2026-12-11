// Built by Hania Nashaat
function loadHistory(){
    const saved=localStorage.getItem("history");
    if (saved){
       return JSON.parse(saved);
    }
    return [
        {name: "Rice 1kg", qty:20, price:400, date:"20 Nov"},
        {name: "Tea box", qty:10, price:350, date:"18 Nov"}
    ];

}

function makeCard(color, title, sub, topRight, bottomRight){
    const card=document.createElement("div");
    card.className = "row-card " + color;

    const left=document.createElement("div");
    const t=document.createElement("strong");
    t.textContent=title;
    const s= document.createElement("div");
    s.textContent=sub;
    left.append(t,s);

    const right=document.createElement("div");
    right.className="card-right";
    const a=document.createElement("strong");
    a.textContent=topRight;
    const b=document.createElement("div");
    b.textContent=bottomRight;
    right.append(a, b);

    card.append(left, right);
    return card;
}

function showHistory(listId, newName){
    const list=document.getElementById(listId);
    list.innerHTML="";
    for(const p of loadHistory()){
        let title=p.name;
        if(p.name===newName){
            title= title + " (new)";
        }
        list.appendChild(makeCard("teal", title, "Qty: " + p.qty, p.price, p.date));
    }
}