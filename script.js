const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let gameState = 'START';

const collisionSound = new Audio('sounds/pickupCoin.wav');
const coinSound = new Audio('sounds/moneda.mp3');

let keys = {};
document.addEventListener('keydown', (e) => keys[e.key] = true);
document.addEventListener('keyup', (e) => keys[e.key] = false);

document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && gameState === 'START') {
        // Reiniciamos el juego a su estado inicial
        currentLevel = 0;
        resetLevel();
        gameState = 'PLAYING';
    }
});

//Definiendo el jugador
const player = {
    x:50,
    y:50,
    w:30,
    h:30,
    color: 'red',
    speed: 3
};

//Definiendo los obstáculos y niveles
const levels = [
    {
        obstacles:[
            {x:100, y:150, w:400, h:20},
            {x:300, y:250, w:20, h:100}
        ],
        coins:[
            {x:500, y:50, collected:false},
            {x:50, y:300, collected:false}
        ]
    },
    {
        obstacles:[
            {x:200, y:100, w:200, h:20},
            {x:200, y:200, w:20, h:100},
            {x:400, y:200, w:20, h:100}
        ],
        coins:[
            {x:50, y:50, collected:false},
            {x:550, y:350, collected:false},
            {x:300, y:180, collected:false}
        ]
    },
    {
        obstacles:[
            {x:0, y:100, w:300, h:20},
            {x:300, y:250, w:300, h:20},
            {x:150, y:100, w:20, h:200}
        ],
        coins:[
            {x:50, y:50, collected:false},
            {x:550, y:50, collected:false},
            {x:50, y:350, collected:false},
            {x:550, y:350, collected:false}
        ]
    }
];

let currentLevel = 0;

function rectsCollide(a, b){
    return(
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

//Dibujando el jugador y obstáculos
function drawRect(obj){
    ctx.fillStyle = obj.color || 'white';
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
}

function update(){

    if (gameState !== 'PLAYING') {
        return;
    }


    const level = levels[currentLevel];

    //Movimiento del jugador según las teclas personales
    if(keys['ArrowUp']) player.y -= player.speed;
    if(keys['ArrowDown']) player.y += player.speed;
    if(keys['ArrowLeft']) player.x -= player.speed;
    if(keys['ArrowRight']) player.x += player.speed;

    //Limites del Escenario
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
    if (player.y < 0) player.y = 0;
    if (player.y + player.h > canvas.height) player.y = canvas.height - player.h;

    for (let obs of level.obstacles){
        if(rectsCollide(player, obs)){
            collisionSound.play(); 
            if(keys['ArrowUp']) player.y += player.speed;
            if(keys['ArrowDown']) player.y -= player.speed;
            if(keys['ArrowLeft']) player.x += player.speed;
            if(keys['ArrowRight']) player.x -= player.speed;
        }
    }

    //Comprobación de colisión con monedas y recolección
    for (let coin of level.coins){
        if(!coin.collected){
            if(
                player.x < coin.x + 15 &&
                player.x + player.w > coin.x &&
                player.y < coin.y + 15 &&
                player.y + player.h > coin.y
            ) {
                coin.collected = true; //Marca la moneda como recogida
                coinSound.play();
            }
        }
    }

    //Verifica si todas las monedas del nivel han sido recogidas
    const allCollected = level.coins.every(c => c.collected);
    if(allCollected) {
        if(currentLevel < levels.length - 1){
            currentLevel++;
            resetLevel();
        } else {
            alert("¡Felicitaciones! GANASTE"); 
            currentLevel = 0;
            resetLevel();
            gameState = 'START';
        }
    }    
}

//Función para reiniciar la posición del jugador y el estado de las monedas
function resetLevel(){
    player.x = 50;
    player.y = 50;
    levels[currentLevel].coins.forEach(c => c.collected = false);
}

function draw(){
    // --- NUEVO: Lógica para decidir qué dibujar ---
    if (gameState === 'START') {
        // Dibuja la pantalla de inicio
        ctx.fillStyle = '#1e1e1e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = 'bold 40px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Juego 2D', canvas.width / 2, canvas.height / 2 - 40);
        
        ctx.font = '20px Arial';
        ctx.fillText('Presiona ENTER para empezar', canvas.width / 2, canvas.height / 2 + 20);

        ctx.font = '16px Arial';
        ctx.fillText("Por: Kevin Cuadros Casanova", canvas.width / 2, canvas.height - 20);
    } else {
        // Si no es la portada, dibuja el juego (tu código original)
        ctx.clearRect(0,0, canvas.clientWidth, canvas.height);
        drawRect(player);

        const level = levels[currentLevel];

        for(let obs of level.obstacles){
            drawRect({...obs, color:'gray'});
        }
        for(let coin of level.coins){
            if(!coin.collected){
                ctx.fillStyle='gold';
                ctx.beginPath();
                ctx.arc(coin.x + 7.5, coin.y + 7.5, 7.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.fillStyle = 'white';
        ctx.textAlign = 'left'; // Importante para que 'Nivel' se vea bien
        ctx.fillText(`Nivel: ${currentLevel + 1}`, 10, 20);

        ctx.save();
        ctx.font = '16px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText("Kevin Cuadros Casanova", canvas.width / 2, canvas.height - 10);
        ctx.restore();
    }
}

function gameLoop(){
    update();
    draw();
    requestAnimationFrame(gameLoop);
}


function unlockAudio() {
    
    let promise = collisionSound.play();
    if (promise !== undefined) {
        promise.then(_ => {
            collisionSound.pause();
            collisionSound.currentTime = 0;
        }).catch(error => {
            
        });
    }

    let promise2 = coinSound.play();
     if (promise2 !== undefined) {
        promise2.then(_ => {
            coinSound.pause();
            coinSound.currentTime = 0;
        }).catch(error => {
            
        });
    }
    
    document.removeEventListener('keydown', unlockAudio);
}


document.addEventListener('keydown', unlockAudio);


//Inicializa el juego
resetLevel();
gameLoop();