const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

let forest = new Image();
forest.src = "forest.png";
let playerImg = new Image();
playerImg.src = "player.png";
let spikesImg = new Image();
spikesImg.src = "spikes.png";
let lavaImg = new Image();
lavaImg.src = "lava.png";
let ghostImg = new Image();
ghostImg.src = "ghost.png";

// Game objects
let player, traps, ghosts, backgroundX;
let gameOver = false;
let safeTime = 0;

function init() {
  player = {
    x: 100,
    y: 200, // start above ground
    width: 40,
    height: 60,
    dy: 0,
    jumping: false
  };
  traps = [
    { x: 400, y: 340, width: 40, height: 40, type: "spike" },
    { x: 600, y: 340, width: 60, height: 30, type: "lava" }
  ];
  ghosts = [
    { x: 700, y: 200, width: 40, height: 40, dy: 1 }
  ];
  backgroundX = 0;
  gameOver = false;
  safeTime = Date.now() + 1500; // 1.5s safe zone
  restartBtn.style.display = "none";
}

function drawBackground() {
  ctx.drawImage(forest, backgroundX, 0, canvas.width, canvas.height);
  ctx.drawImage(forest, backgroundX + canvas.width, 0, canvas.width, canvas.height);
  backgroundX -= 2;
  if (backgroundX <= -canvas.width) backgroundX = 0;
}

function drawPlayer() {
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
}

function drawTraps() {
  for (let trap of traps) {
    let img = trap.type === "spike" ? spikesImg : lavaImg;
    ctx.drawImage(img, trap.x, trap.y, trap.width, trap.height);
  }
}

function drawGhosts() {
  for (let g of ghosts) {
    ctx.drawImage(ghostImg, g.x, g.y, g.width, g.height);
  }
}

function updatePlayer() {
  player.dy += 0.5; // gravity
  player.y += player.dy;
  if (player.y + player.height > 340) {
    player.y = 340 - player.height;
    player.dy = 0;
    player.jumping = false;
  }
}

function updateGhosts() {
  for (let g of ghosts) {
    g.y += g.dy;
    if (g.y < 100 || g.y > 250) g.dy *= -1;
  }
}

function checkCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function checkCollisions() {
  if (Date.now() < safeTime) return; // skip during safe zone
  for (let trap of traps) {
    if (checkCollision(player, trap)) endGame();
  }
  for (let g of ghosts) {
    if (checkCollision(player, g)) endGame();
  }
}

function endGame() {
  gameOver = true;
  restartBtn.style.display = "block";
}

function gameLoop() {
  if (gameOver) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawTraps();
  drawGhosts();
  updatePlayer();
  updateGhosts();
  checkCollisions();
  drawPlayer();
  requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !player.jumping) {
    player.dy = -10;
    player.jumping = true;
  }
});

restartBtn.addEventListener("click", () => {
  init();
  gameLoop();
});

// Start
init();
gameLoop();
