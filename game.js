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

let invincible = false; // Tracks if the cheat code is active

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
    ArrowRight: false,
    " ": false 
};

let keyBuffer = []; // Remembers the last few keys pressed

window.addEventListener("keydown", (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = true;

    // --- CHEAT CODE LOGIC ---
    keyBuffer.push(e.key);
    // Keep the buffer at exactly 6 keystrokes
    if (keyBuffer.length > 6) {
        keyBuffer.shift(); 
    }
    
    // Check if the sequence matches up, down, left, right, down, up
    if (keyBuffer.join(',') === "ArrowUp,ArrowDown,ArrowLeft,ArrowRight,ArrowDown,ArrowUp") {
        invincible = true;
        
    }
});

window.addEventListener("keyup", (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

function checkCollision(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.size &&
        rect1.x + rect1.size > rect2.x &&
        rect1.y < rect2.y + rect2.size &&
        rect1.y + rect1.size > rect2.y
    );
}

function checkGraze(rect1, rect2, radius) {
    return (
        rect1.x - radius < rect2.x + rect2.size &&
        rect1.x + rect1.size + radius > rect2.x &&
        rect1.y - radius < rect2.y + rect2.size &&
        rect1.y + rect1.size + radius > rect2.y
    );
}

function update() {
    if (gameState === "playing") {
        frameCount++;

        // Passive Dodge Generation: Add 2.5% every 600 frames (approx 10 seconds)
        if (frameCount % 600 === 0) {
            dodgeMeter += 2.5;
            if (dodgeMeter > maxDodge) dodgeMeter = maxDodge;
        }

        // 1. Player movement
        if (keys.ArrowUp && player.y > 0) player.y -= player.speed;
        if (keys.ArrowDown && player.y < canvas.height - player.size) player.y += player.speed;
        if (keys.ArrowLeft && player.x > 0) player.x -= player.speed;
        if (keys.ArrowRight && player.x < canvas.width - player.size) player.x += player.speed;

        // 2. Ultimate Explosion
        if (keys[" "] && dodgeMeter >= maxDodge) {
            enemies = []; 
            dodgeMeter = 0; 
        }

        // 3. Spawn enemy
        if (frameCount % 15 === 0) {
            let startX, startY;
            let edge = Math.floor(Math.random() * 4);

            if (edge === 0) { startX = Math.random() * canvas.width; startY = -20; }
            else if (edge === 1) { startX = Math.random() * canvas.width; startY = canvas.height + 20; }
            else if (edge === 2) { startX = -20; startY = Math.random() * canvas.height; }
            else { startX = canvas.width + 20; startY = Math.random() * canvas.height; }

            enemies.push({
                x: startX,
                y: startY,
                size: 20,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                changeTimer: Math.floor(Math.random() * 60) + 30,
                color: "red",
                dodged: false 
            });
        }

        // 4. Move enemies and check interactions
        for (let i = 0; i < enemies.length; i++) {
            let enemy = enemies[i];
            enemy.changeTimer--;
            
            if (enemy.changeTimer <= 0) {
                enemy.vx = (Math.random() - 0.5) * 10;
                enemy.vy = (Math.random() - 0.5) * 10;
                enemy.changeTimer = Math.floor(Math.random() * 60) + 30;
            }

            enemy.x += enemy.vx;
            enemy.y += enemy.vy;

            // Did it hit us? (Only kill the player if invincible is FALSE)
            if (checkCollision(player, enemy) && !invincible) {
                gameState = "gameOver";
            } 
            // Did it graze us?
            else if (!enemy.dodged && checkGraze(player, enemy, 6)) {
                enemy.dodged = true; 
                dodgeMeter += 10;
                if (dodgeMeter > maxDodge) dodgeMeter = maxDodge;
            }
        }

        // 5. Remove off-screen enemies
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
        
        // Make the player blink gold if invincible
        if (invincible && frameCount % 10 < 5) {
            ctx.fillStyle = "gold";
        }
        
        ctx.fillRect(player.x, player.y, player.size, player.size);
        
        for (let i = 0; i < enemies.length; i++) {
            ctx.fillStyle = enemies[i].color;
            ctx.fillRect(enemies[i].x, enemies[i].y, enemies[i].size, enemies[i].size);
        }

        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        
        if (dodgeMeter >= maxDodge) {
            ctx.fillStyle = "yellow";
            ctx.fillText("ULTIMATE READY (PRESS SPACE)!", 10, 30);
        } else {
            ctx.fillText("Dodge Meter: " + dodgeMeter + "%", 10, 30);
        }
        
        if (invincible) {
            ctx.fillStyle = "gold";
            ctx.fillText("GOD MODE", canvas.width - 130, 30);
        }
        
    } else if (gameState === "gameOver") {
        ctx.fillStyle = "red";
        ctx.font = "40px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2 - 120, canvas.height / 2);
        
        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText("Refresh the page to try again.", canvas.width / 2 - 130, canvas.height / 2 + 40);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();