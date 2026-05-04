const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameContainer = document.getElementById('game-container');

canvas.width = 800;
canvas.height = 400;

let score = 0;
let zombieSpeed = 1.5;
let gameRunning = true;
let playerHealth = 100;

let wave = 1;
let waveTimer = 30; 
let bossActive = false;
let boss = null;
let waveMessage = "";
let waveCountdown = 0;

const playerEl = document.createElement('img');
playerEl.src = 'image/john.gif';
playerEl.id = 'player-render';
gameContainer.appendChild(playerEl);

const roadTop = 243; 
const roadBottomLimit = 315; 

const player = { x: 80, y: 260, width: 80, height: 80, speed: 5 };
const bullets = [];
const zombies = [];
const keys = {};

setInterval(() => {
    if (gameRunning && waveTimer > 0 && !bossActive && waveCountdown === 0) {
        waveTimer--;
    } else if (waveTimer <= 0 && !bossActive && waveCountdown === 0) {
        spawnBoss();
    }
}, 1000);

window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.code === 'Space') {
        e.preventDefault(); 
        if (gameRunning && waveCountdown === 0) shoot();
    }
});
window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
window.addEventListener('mousedown', () => { if (gameRunning && waveCountdown === 0) shoot(); });
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;

    // --- QUICK WARP KEYS ---
    if (e.key === '1') warpToWave(1);
    if (e.key === '2') warpToWave(2);
    if (e.key === '3') warpToWave(3);
    if (e.key === '4') warpToWave(4);
    // -----------------------

    if (e.code === 'Space') {
        e.preventDefault(); 
        if (gameRunning && waveCountdown === 0) shoot();
    }
});
function shoot() {
    bullets.push({ x: player.x + player.width - 20, y: player.y + 55, speed: 12 });
}

function showWarning(text) {
    const warn = document.createElement('div');
    warn.style.position = 'absolute';
    warn.style.top = '20%';
    warn.style.left = '50%';
    warn.style.transform = 'translate(-50%, -50%)';
    warn.style.color = '#ff6600';
    warn.style.fontSize = '30px';
    warn.style.fontWeight = 'bold';
    warn.style.fontFamily = 'Arial';
    warn.style.textShadow = '2px 2px #000';
    warn.innerHTML = text;
    gameContainer.appendChild(warn);
    setTimeout(() => warn.remove(), 2000);
}
function spawnBoss() {
    if (bossActive) return;
    
    bossActive = true;
    let bossType = 'final_boss.gif';
    let hp = 500;
    let w = 200;
    let h = 200;
    let isZigZag = true;
    let bName = "ZOMBIE KING"; // Default name
// --- WAVE 1 BOSS ---
    if (wave === 1) {
        bossType = 'zombbie.gif'; // MAKE SURE THIS FILE EXISTS
        hp = 1000;
        w = 250;
        h = 250;
        bName = "GROULER";
        yPos = roadTop - 80;
        isZigZag = false;
    } 
    // --- WAVE 2 BOSS ---
    else if (wave === 2) {
        bossType = 'doggy.gif';
        hp = 800;
        w = 280;
        h = 180;
        isZigZag = true;
        bName = "THE ALPHA";
        yPos = roadTop - 50;
    }
    // --- WAVE 3 BOSS (Ice Golem) ---
    else if (wave === 3) {
        bossType = 'snowboss.gif'; 
        hp = 3000;
        w = 400;   
        h = 400;
        isZigZag = false;
        bName = "FROSTBITE";
        yPos = roadTop - 220; 
    }
    const bossEl = document.createElement('img');
    bossEl.className = 'boss-render';
    bossEl.src = 'image/' + bossType;
    bossEl.style.width = w + 'px';
    bossEl.style.height = h + 'px';
    gameContainer.appendChild(bossEl);

    boss = {
        el: bossEl,
        name: bName,      // This fixes the "undefined" name
        x: 850,
        y: yPos, 
        width: w,
        height: h,
        health: hp,
        maxHealth: hp,
        speed: 0.8,
        verticalDir: 1,
        zigZag: isZigZag
    };
}
function spawnZombie() {
    if (!gameRunning || bossActive || waveTimer <= 0 || waveCountdown > 0) return; 
    
    const zombieEl = document.createElement('img');
    zombieEl.className = 'zombie-render';
    
    // Default values (will be overwritten by wave logic)
    let type = 'zombbie.gif';
    let hp = 4;        
    let speedMult = 1;
    let isZigZag = false;
    let isTeleporter = false;
    let w = 70;
    let h = 70;
    let needsFlip = false;

    const rand = Math.random();

    // --- WAVE-SPECIFIC LOGIC ---
    if (wave === 1) {
        type = 'zombbie.gif';
        hp = 4;
        speedMult = 1;
        w = 70; h = 70;
    } 
    else if (wave === 2) {
        // Only Wave 2 sprites spawn here
        if (rand > 0.5) {
            type = 'wave2zom.gif'; 
            hp = 6;
            speedMult = 1.6;
            isZigZag = true; 
            needsFlip = true; // Flips sprite if facing wrong way
        } else {
            type = 'wave2.gif'; 
            hp = 10;          
            speedMult = 0.8;  
            isZigZag = false; 
            needsFlip = true;
        }
        w = 80; h = 80; // Slightly larger for the docks
    }
    else if (wave === 3) {
        // Snow Level sprites
        const teleporterExists = zombies.some(z => z.isTeleporter);
        if (rand < 0.4) {
            type = 'doggy.gif'; hp = 6; speedMult = 1.8; isZigZag = true; w = 140; h = 100;
        } else if (rand < 0.8 || teleporterExists) { 
            type = 'slow_zombie.gif'; hp = 150; speedMult = 0.4; w = 110; h = 110;
        } else {
            type = 'teleporter.gif'; hp = 25; isTeleporter = true; w = 250; h = 250;
        }
    }

    // Apply the image and scaling
    zombieEl.src = 'image/' + type;
    zombieEl.style.width = w + 'px';
    zombieEl.style.height = h + 'px';
    
    // Apply flip only if Wave 2 needs it
    if (needsFlip) {
        zombieEl.style.transform = 'scaleX(-1)'; 
    } else {
        zombieEl.style.transform = 'scaleX(1)';
    }

    gameContainer.appendChild(zombieEl);

    zombies.push({
        el: zombieEl,
        x: 850,
        y: roadTop + Math.random() * (roadBottomLimit - roadTop),
        width: w,
        height: h,
        health: hp,
        speed: zombieSpeed * speedMult,
        verticalDir: Math.random() > 0.5 ? 1 : -1,
        zigZag: isZigZag,
        isTeleporter: isTeleporter,
        hasEntered: false,
        teleportTimer: 180
    });
}
setInterval(spawnZombie, 2000);

function update() {
    if (!gameRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (waveCountdown === 0) {
        // Player Movement
        if ((keys['w'] || keys['arrowup']) && player.y > roadTop) player.y -= player.speed;
        if ((keys['s'] || keys['arrowdown']) && player.y < roadBottomLimit) player.y += player.speed;
        if ((keys['a'] || keys['arrowleft']) && player.x > 0) player.x -= player.speed;
        if ((keys['d'] || keys['arrowright']) && player.x < 720) player.x += player.speed;

        playerEl.style.left = player.x + 'px';
        playerEl.style.top = player.y + 'px';

        // Bullets Logic
        for (let i = bullets.length - 1; i >= 0; i--) {
            let b = bullets[i];
            b.x += b.speed;
            ctx.fillStyle = '#ff6600'; 
            ctx.fillRect(b.x, b.y, 12, 3);
            
            let hit = false;
            // Boss Collision
            if (bossActive && b.x > boss.x && b.x < boss.x + boss.width && b.y > boss.y && b.y < boss.y + boss.height) {
                boss.health -= 5;
                hit = true;
                if (boss.health <= 0) {
                    boss.el.remove();
                    bossActive = false;
                    boss = null;
                    score += 1500;
                    triggerWaveDelay(); 
                }
            }

            // Zombie Collision
            zombies.forEach((z, zi) => {
                if (!hit && b.x > z.x && b.x < z.x + z.width && b.y > z.y && b.y < z.y + z.height) {
                    z.health -= 1;
                    hit = true;
                    if (z.health <= 0) {
                        z.el.remove();
                        zombies.splice(zi, 1);
                        score += 10;
                    }
                }
            });
            if (hit || b.x > canvas.width) bullets.splice(i, 1);
        }

        // Boss Logic
    if (bossActive) {
            // 1. Move Boss Left
            if (boss.x > player.x + player.width - 50) {
                boss.x -= boss.speed;
                
                if (boss.zigZag) {
                    boss.y += boss.verticalDir * 2; 
                    if (boss.y <= 30 || boss.y >= 120) boss.verticalDir *= -1;
                }
            } else {
                // Damage player if touching
                playerHealth -= 2.5; 
                playerEl.style.filter = "brightness(0.5) sepia(1) hue-rotate(180deg)"; // Blue "Cold" tint
                setTimeout(() => { playerEl.style.filter = "none"; }, 100);
            }
            
            // 2. Sync Visual Position
            boss.el.style.left = boss.x + 'px';
            boss.el.style.top = boss.y + 'px';

            // 3. Bullet Collision with "Tight" Hitbox
            // This prevents bullets from hitting the empty air around the Golem
            for (let i = bullets.length - 1; i >= 0; i--) {
                let b = bullets[i];
                
                // Define the actual body area (skipping the transparent top/sides)
                let hitboxX = boss.x + 100;        // Inward from left
                let hitboxW = boss.width - 200;   // Narrower width
                let hitboxY = boss.y + 150;       // Down from top
                let hitboxH = boss.height - 150;  // Shorter height

                if (b.x > hitboxX && b.x < hitboxX + hitboxW && 
                    b.y > hitboxY && b.y < hitboxY + hitboxH) {
                    
                    boss.health -= 5;
                    bullets.splice(i, 1); // Remove the bullet on hit

                    // Visual feedback: Boss flashes when hit on the body
                    boss.el.style.filter = "brightness(2)";
                    setTimeout(() => { 
                        if (boss) boss.el.style.filter = "none"; 
                    }, 50);

                    if (boss.health <= 0) {
                        boss.el.remove();
                        bossActive = false;
                        boss = null;
                        score += 3000; // Big reward for the Ice Golem
                        triggerWaveDelay(); 
                    }
                }
            }
        }
        }// --- UPDATED ZOMBIE LOOP ---
        for (let i = zombies.length - 1; i >= 0; i--) {
            let z = zombies[i];

            if (z.isTeleporter) {
                if (!z.hasEntered) {
                    // INTRO PHASE: Walk in from the right like a normal zombie
                    z.x -= z.speed; 
                    if (z.x <= 650) { // Stops walking once it's fully on screen
                        z.hasEntered = true; 
                    }
                } else {
                    // TELEPORT PHASE: Stand still and jump every 3-4 seconds
                    z.teleportTimer--;
                    if (z.teleportTimer <= 0) {
                        z.x = player.x - 50; 
                        z.y = player.y - 80; 
                        z.teleportTimer = 210; // ~3.5 seconds

                        z.el.style.filter = "brightness(5) hue-rotate(180deg)";
                        setTimeout(() => { z.el.style.filter = "none"; }, 200);
                    }
                }
            } else {
                // NORMAL MOVEMENT: Right to Left
                if (z.x > player.x + player.width - 20) {
                    z.x -= z.speed;
                    if (z.zigZag) {
                        z.y += z.verticalDir * 1.2; 
                        if (z.y <= roadTop || z.y >= roadBottomLimit) z.verticalDir *= -1;
                    }
                }
            }

            // Damage and Sprite Update
            let isOverlapping = (z.x < player.x + player.width && 
                                 z.x + z.width > player.x && 
                                 z.y < player.y + player.height && 
                                 z.y + z.height > player.y);

            if (isOverlapping) playerHealth -= 0.5;

            z.el.style.left = z.x + 'px';
            z.el.style.top = z.y + 'px';
            z.el.style.width = z.width + 'px'; 
            z.el.style.height = z.height + 'px';
        }
    

    if (playerHealth <= 0) {
        gameRunning = false;
        alert("OVERRUN! Score: " + score);
        location.reload();
    }

    drawUI();
    requestAnimationFrame(update);
}
function triggerWaveDelay() {
    waveCountdown = 7;
    waveMessage = "WAVE " + wave + " CLEARED!";
    const timerInterval = setInterval(() => {
        waveCountdown--;
        if (waveCountdown > 0) waveMessage = "NEXT WAVE IN " + waveCountdown + "...";
        else {
            clearInterval(timerInterval);
            startNextWave();
        }
    }, 1000);
}

function startNextWave() {
    wave++;
    waveCountdown = 0;
    
    if (wave === 2) {
        // Wave 2: Dragon Shrine background
        gameContainer.style.backgroundImage = "url('image/2ndbackground.gif')";
    } else if (wave === 3) {
        // Wave 3: Snow Forest background
        gameContainer.style.backgroundImage = "url('image/snow.gif')";
    } else if (wave === 4) {
        // Final Wave: Lava Cave for the boss fight
        gameContainer.style.backgroundImage = "url('image/3rdbackground.gif')";
    }

    waveMessage = "WAVE " + wave + " START!";
    
    setTimeout(() => { waveMessage = ""; }, 3000);
    waveTimer = 30; 
}
function drawUI() {
    ctx.fillStyle = "white";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.fillText("KILLS: " + score, 660, 40);
    
    if (!bossActive && waveCountdown === 0) ctx.fillText("BOSS IN: " + waveTimer + "s", 650, 70);
// Inside your drawUI function
if (bossActive) {
    let healthWidth = (boss.health / boss.maxHealth) * 200; // Scale to 200px wide bar
    ctx.fillStyle = 'red';
    ctx.fillRect(boss.x + 100, boss.y - 20, healthWidth, 10);
}
    if (waveMessage !== "") {
        ctx.fillStyle = "#ff6600";
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";
        ctx.fillText(waveMessage, canvas.width / 2, canvas.height / 2);
        ctx.textAlign = "left"; 
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(20, 25, 200, 15);
    ctx.fillStyle = "#ff0000"; 
    ctx.fillRect(20, 25, (playerHealth / 100) * 200, 15);
    ctx.strokeStyle = "white";
    ctx.strokeRect(20, 25, 200, 15);

    if (bossActive) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(250, 20, 300, 25);
        ctx.fillStyle = "#ff6600"; 
        ctx.fillRect(250, 20, (boss.health / boss.maxHealth) * 300, 25);
        ctx.strokeStyle = "white";
        ctx.strokeRect(250, 20, 300, 25);
        ctx.fillStyle = "white";
        ctx.font = "bold 12px Arial";
        ctx.fillText(boss.name, 340, 37);
    }
    function drawUI() {
    // ... other UI code (Score, Kills, etc) ...

    if (bossActive && boss) {
        // This updates the Orange Bar at the top of the screen
        const healthPercent = (boss.health / boss.maxHealth) * 100;
        
        // Assuming you have an HTML element for the boss bar:
        // Update the text to show the name we just set
        const bossNameDisplay = document.getElementById('boss-name'); 
        if (bossNameDisplay) bossNameDisplay.innerText = boss.name;

        const bossBarInner = document.getElementById('boss-health-inner');
        if (bossBarInner) bossBarInner.style.width = healthPercent + "%";

        // --- REMOVED: The ctx.fillRect code that followed the boss is gone! ---
    }
}
}
function warpToWave(targetWave) {
    // 1. Clear current screen
    zombies.forEach(z => z.el.remove());
    zombies.length = 0;
    bullets.length = 0;
    if (boss) {
        boss.el.remove();
        boss = null;
        bossActive = false;
    }

    // 2. Set wave variables
    wave = targetWave - 1; // Subtract 1 because startNextWave increments it
    playerHealth = 100;
    waveTimer = 30;
    
    // 3. Trigger the transition
    startNextWave();
}
update();