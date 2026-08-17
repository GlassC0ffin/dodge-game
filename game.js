// What does the player do? 
// They move a character to dodge incoming objects and trigger a screen-clearing explosion once their dodge meter fills up.
// What is trying to stop them? 
// Objects flying across the screen that spawn faster and move quicker the longer the game goes on.
// What does it feel like when they lose? 
// Overwhelming and regretful, because they usually die trying to save their ultimate blast for the perfect moment.

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameState = "playing";
let dodgeMeter = 0;
let maxDodge = 100;

const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 20,
    speed: 5,
    color: "blue"
};

let enemies = []; 
let frameCount = 0;

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

window.addEventListener("keydown", (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
    }
});

window.addEventListener("keyup", (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
    }
});

function update() {
    if (gameState === "playing") {
        frameCount++;

        // 1. Player movement
        if (keys.ArrowUp && player.y > 0) player.y -= player.speed;
        if (keys.ArrowDown && player.y < canvas.height - player.size) player.y += player.speed;
        if (keys.ArrowLeft && player.x > 0) player.x -= player.speed;
        if (keys.ArrowRight && player.x < canvas.width - player.size) player.x += player.speed;

        // 2. Spawn enemy from a random edge every 20 frames
        if (frameCount % 20 === 0) {
            let startX, startY;
            let edge = Math.floor(Math.random() * 4); // 0: Top, 1: Bottom, 2: Left, 3: Right

            if (edge === 0) { startX = Math.random() * canvas.width; startY = -20; }
            else if (edge === 1) { startX = Math.random() * canvas.width; startY = canvas.height + 20; }
            else if (edge === 2) { startX = -20; startY = Math.random() * canvas.height; }
            else { startX = canvas.width + 20; startY = Math.random() * canvas.height; }

            enemies.push({
                x: startX,
                y: startY,
                size: 20,
                vx: (Math.random() - 0.5) * 10, // Velocity X
                vy: (Math.random() - 0.5) * 10, // Velocity Y
                changeTimer: Math.floor(Math.random() * 60) + 30, // Change direction every 30-90 frames
                color: "red"
            });
        }

        // 3. Move enemies and change direction randomly
        for (let i = 0; i < enemies.length; i++) {
            let enemy = enemies[i];
            
            // Countdown the timer
            enemy.changeTimer--;
            
            if (enemy.changeTimer <= 0) {
                // Pick new random velocities
                enemy.vx = (Math.random() - 0.5) * 10;
                enemy.vy = (Math.random() - 0.5) * 10;
                enemy.changeTimer = Math.floor(Math.random() * 60) + 30; // Reset timer
                
                // INTENTIONAL SPAM TO REJECT
                console.log("Enemy jittered!"); 
            }

            enemy.x += enemy.vx;
            enemy.y += enemy.vy;
        }

        // 4. Remove enemies only if they go WAY off screen (so they have room to wander back)
        enemies = enemies.filter(enemy => 
            enemy.x > -200 && enemy.x < canvas.width + 200 &&
            enemy.y > -200 && enemy.y < canvas.height + 200
        );
    }
}

function draw() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameState === "playing") {
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, player.size, player.size);
        
        for (let i = 0; i < enemies.length; i++) {
            ctx.fillStyle = enemies[i].color;
            ctx.fillRect(enemies[i].x, enemies[i].y, enemies[i].size, enemies[i].size);
        }

        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText("Dodge Meter: " + dodgeMeter + "%", 10, 30);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
