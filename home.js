
document.getElementById("playTip").addEventListener("click", function () {
    const btn = this;
    btn.textContent = "Playing...";
    setTimeout (function (){
        btn.textContent = "PLAY";
    }, 2000);
    });


