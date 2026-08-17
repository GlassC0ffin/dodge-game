// What does the player do? 
// They move a character to dodge incoming objects and trigger a screen-clearing explosion once their dodge meter fills up.

// What is trying to stop them? 
// Objects flying across the screen that spawn faster and move quicker the longer the game goes on.

// What does it feel like when they lose? 
// Overwhelming and regretful, because they usually die trying to save their ultimate blast for the "perfect" moment.

// --- THE 5 REQUIRED PIECES SKELETON ---

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// 5. A state that knows where you are (title, playing, game over)
let gameState = "playing"; // We will start in 'playing' for testing

// 4. A score or counter (Your Dodge Meter)
let dodgeMeter = 0;
let maxDodge = 100;

// 2. Objects that hold position and speed
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 20,
    speed: 5,
    color: "blue"
};

let enemies = []; 

// 3. A collision check (Placeholder for later)
function checkCollision(rect1, rect2) {
    // Math will go here to check if they touch
}

// 1. A loop that runs every frame and redraws everything
function update() {
    if (gameState === "playing") {
        // Move things and check rules here
    }
}

function draw() {
    // Clear the screen every frame
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameState === "playing") {
        // Draw Player
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, player.size, player.size);
        
        // Draw Dodge Meter UI
        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText("Dodge Meter: " + dodgeMeter + "%", 10, 30);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop); // This tells the browser to run the loop again
}

// Kick off the loop
gameLoop();