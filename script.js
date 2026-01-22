        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreElement = document.getElementById('score');
        const highScoreElement = document.getElementById('highScore');
        const speedElement = document.getElementById('speed');
        const finalScoreElement = document.getElementById('finalScore');
        const gameOverScreen = document.getElementById('gameOverScreen');
        const startScreen = document.getElementById('startScreen');
        const startBtn = document.getElementById('startBtn');
        const restartBtn = document.getElementById('restartBtn');
        
        let score = 0;
        let highScore = localStorage.getItem('skateHighScore') || 0;
        let gameRunning = false;
        let gameSpeed = 3;
        let frames = 0;
        
        let skater = {
            x: 100,
            y: 220,
            width: 40,
            height: 60,
            jumping: false,
            jumpPower: 0,
            gravity: 0.5
        };
        
        let obstacles = [];
        
        highScoreElement.textContent = highScore;
        speedElement.textContent = gameSpeed.toFixed(1);
        
        function drawGround() {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(0, 280, canvas.width, 20);
            
            ctx.fillStyle = '#7CFC00';
            ctx.fillRect(0, 275, canvas.width, 5);
        }
        
        function drawSkater() {
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(skater.x - 5, skater.y + skater.height - 5, skater.width + 10, 8);
            
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(skater.x, skater.y + skater.height, 6, 0, Math.PI * 2);
            ctx.arc(skater.x + skater.width, skater.y + skater.height, 6, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#0000FF';
            ctx.fillRect(skater.x + 5, skater.y + skater.height - 40, skater.width - 10, 30);
            
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(skater.x + skater.width/2, skater.y + skater.height - 50, 12, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#000080';
            if (skater.jumping) {
                ctx.fillRect(skater.x + 10, skater.y + skater.height - 15, 8, 25);
                ctx.fillRect(skater.x + skater.width - 18, skater.y + skater.height - 15, 8, 25);
            } else {
                ctx.fillRect(skater.x + 10, skater.y + skater.height - 10, 8, 20);
                ctx.fillRect(skater.x + skater.width - 18, skater.y + skater.height - 10, 8, 20);
            }
        }
        
        function createObstacle() {
            const types = [
                {width: 30, height: 30, color: '#808080', name: 'rock'},
                {width: 25, height: 40, color: '#FFA500', name: 'cone'},
                {width: 35, height: 25, color: '#008000', name: 'box'}
            ];
            
            const type = types[Math.floor(Math.random() * types.length)];
            
            return {
                x: canvas.width,
                y: 280 - type.height,
                width: type.width,
                height: type.height,
                color: type.color,
                type: type.name
            };
        }
        
        function drawObstacles() {
            for (let i = 0; i < obstacles.length; i++) {
                const obstacle = obstacles[i];
                ctx.fillStyle = obstacle.color;
                ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            }
        }
        
        function updateGame() {
            if (!gameRunning) return;
            
            frames++;
            
            for (let i = obstacles.length - 1; i >= 0; i--) {
                obstacles[i].x -= gameSpeed;
                
                if (obstacles[i].x + obstacles[i].width < 0) {
                    obstacles.splice(i, 1);
                    score++;
                    scoreElement.textContent = score;
                    
                    if (score % 5 === 0) {
                        gameSpeed += 0.3;
                        speedElement.textContent = gameSpeed.toFixed(1);
                    }
                    continue;
                }
                
                if (checkCollision(obstacles[i])) {
                    gameOver();
                    return;
                }
            }
            
            if (skater.jumping) {
                skater.y += skater.jumpPower;
                skater.jumpPower += skater.gravity;
              
                if (skater.y > 220) {
                    skater.y = 220;
                    skater.jumping = false;
                    skater.jumpPower = 0;
                }
            }
            
 
            if (frames % 60 === 0) {

                let shouldCreate = true;
                
                if (obstacles.length > 0) {

                    const lastObstacle = obstacles[obstacles.length - 1];
                    

                    if (lastObstacle.x > canvas.width - 300) {
                        shouldCreate = false;
                    }
                }
                

                if (shouldCreate && Math.random() < 0.8) {
                    obstacles.push(createObstacle());
                }
            }
        }
     
        function checkCollision(obstacle) {
            return (
                skater.x < obstacle.x + obstacle.width &&
                skater.x + skater.width > obstacle.x &&
                skater.y < obstacle.y + obstacle.height &&
                skater.y + skater.height > obstacle.y
            );
        }
        
        function draw() {
    
            ctx.clearRect(0, 0, canvas.width, canvas.height);
     
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
      
            drawGround();
 
            drawObstacles();
 
            drawSkater();
        }

        function gameLoop() {
            updateGame();
            draw();
            
            if (gameRunning) {
                requestAnimationFrame(gameLoop);
            }
        }

        function gameOver() {
            gameRunning = false;

            if (score > highScore) {
                highScore = score;
                localStorage.setItem('skateHighScore', highScore);
                highScoreElement.textContent = highScore;
            }

            finalScoreElement.textContent = score;
            gameOverScreen.style.display = 'block';
        }

        function startGame() {
            score = 0;
            gameSpeed = 3;
            frames = 0;
            skater.y = 220;
            skater.jumping = false;
            skater.jumpPower = 0;
            obstacles = [];
            gameRunning = true;
  
            scoreElement.textContent = '0';
            speedElement.textContent = gameSpeed.toFixed(1);
            gameOverScreen.style.display = 'none';
            startScreen.style.display = 'none';
  
            gameLoop();
        }
 
        document.addEventListener('keydown', function(event) {
   
            if (event.code === 'Space') {
                event.preventDefault();
            }

            if (startScreen.style.display !== 'none') {
  
                if (event.code === 'Space' || event.code === 'ArrowUp') {
                    startGame();
                    return;
                }
            }

            if (gameOverScreen.style.display === 'block') {

                if (event.code === 'Space') {
                    startGame();
                    return;
                }
            }

            if (gameRunning && (event.code === 'Space' || event.code === 'ArrowUp')) {
                if (!skater.jumping) {
                    skater.jumping = true;
                    skater.jumpPower = -12;
                }
            }
        });
        
        startBtn.addEventListener('click', startGame);
        restartBtn.addEventListener('click', startGame);

        function drawInitialScreen() {

            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            drawGround();

            drawSkater();
 
            ctx.fillStyle = '#808080';
            ctx.fillRect(400, 260, 30, 30);
            
            ctx.fillStyle = '#FFA500';
            ctx.fillRect(600, 240, 25, 40);

            ctx.fillStyle = '#000000';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Press SPACE to Start', canvas.width/2, 100);
        }
        
        drawInitialScreen();
        
        console.log("Game loaded! Press SPACE to start.");