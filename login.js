const message = document.getElementById("message");

function showMessage(text, isError) {
message.textContent = text;
message.style.color = isError ? "#D26365" : "#0C0C0C";
}
document.getElementById("loginForm").addEventListener("submit", function (e) {
e.preventDefault();
const user = document.getElementById("user").value.trim();
const pass = document.getElementById("pass").value;
const isEmail = user.includes("@") && user.includes(".");
const isPhone = user.length === 11 && !isNaN(user);

if(user === "" || pass === "") {
    showMessage("Please fill in both fields.", true);
} else if (!isEmail && !isPhone){
    showMessage("Enter a valid email or an 11-digit phone number.", true);
} else if (pass.length < 6) {
    showMessage("Password must be at least 6 characters", true);
} else { 
    showMessage("Login successful! Loading...", false);
    setTimeout(function () {
        window.location.href = "home.html";
    }, 800);
}
});

function linkMessage(id, text) {
    document.getElementById(id).addEventListener("click", function(e) {
        e.preventDefault();
        showMessage(text, false);
    });
}

linkMessage("forgot", "A password reset link will be sent to your email.");
linkMessage("help", "Need help? Contact support@ma5zoni.com");
linkMessage("privacy", "We keep your shop data private and never sell it.");
linkMessage("faqs", "FAQs: Use the Voice page to add or sell items by speaking.");

document.getElementById("createBtn").addEventListener("click", function() {
    showMessage("Account creation is coming soon. Try logging in instead.", false);
});

