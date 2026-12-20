console.log("Assure Med Technologies Loaded");

const demoButtons = document.querySelectorAll(".demo-btn, .primary");

demoButtons.forEach(button => {
  button.addEventListener("click", () => {
    alert("Thank you for your interest! Demo scheduling will be available soon.");
  });
});