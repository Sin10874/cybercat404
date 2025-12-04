// 游戏主文件
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 音频上下文（用于音效）
let audioContext;
try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
} catch (e) {
    console.log('Web Audio API 不支持，游戏将在静音模式下运行');
}

// 音效函数
function playSound(type) {
    if (!audioContext) return;
    
    // 创建振荡器节点
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // 根据音效类型设置参数
    switch(type) {
        case 'jump':
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
            break;
        case 'collision':
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.5);
            gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            break;
        case 'score':
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(660, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(770, audioContext.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
    }
}

// 粒子类
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 5 + 2;
        this.color = color || '#FFD700';
        this.speedX = (Math.random() - 0.5) * 6;
        this.speedY = (Math.random() - 0.5) * 6;
        this.gravity = 0.2;
        this.life = 30;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.life--;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.life / 30;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// 创建粒子爆炸效果
function createExplosion(x, y, count = 10, color) {
    for (let i = 0; i < count; i++) {
        gameState.particles.push(new Particle(x, y, color));
    }
}

// 设置Canvas尺寸
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 300;
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// 游戏状态
const gameState = {
    isRunning: false,
    score: 0,
    speed: 5,
    obstacles: [],
    particles: [],
    groundY: CANVAS_HEIGHT - 50,
    lastObstacleTime: 0,
    obstacleInterval: 1500, // 毫秒
    lastScoreMilestone: 0 // 用于得分音效
};

// 障碍物类
class Obstacle {
    constructor() {
        this.x = CANVAS_WIDTH;
        this.width = Math.random() * 20 + 30; // 宽度在30-50之间
        this.height = Math.random() * 30 + 30; // 高度在30-60之间
        this.y = gameState.groundY - this.height;
        this.type = Math.random() > 0.5 ? 'rock' : 'cactus'; // 随机类型：石头或仙人掌
    }
    
    // 绘制障碍物
    draw() {
        ctx.save();
        
        if (this.type === 'rock') {
            // 绘制石头 - 科幻版
            ctx.fillStyle = '#4a5568';
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height - 10, this.width/2, 0, Math.PI, true);
            ctx.fillRect(this.x, this.y + this.height - 10, this.width, 10);
            ctx.fill();
            
            // 金属边框
            ctx.strokeStyle = '#718096';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // 发光细节
            ctx.fillStyle = '#a0aec0';
            ctx.beginPath();
            ctx.arc(this.x + this.width/3, this.y + this.height - 15, 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // 绘制仙人掌 - 科幻版
            ctx.fillStyle = '#4fd1c5';
            
            // 仙人掌主体
            ctx.fillRect(this.x + this.width/2 - 10, this.y, 20, this.height);
            
            // 金属边框
            ctx.strokeStyle = '#319795';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x + this.width/2 - 10, this.y, 20, this.height);
            
            // 仙人掌手臂
            for (let i = 0; i < 3; i++) {
                const armHeight = this.y + (i + 1) * (this.height / 4);
                ctx.fillRect(this.x + this.width/2 - 25, armHeight, 15, 5);
                ctx.fillRect(this.x + this.width/2 + 10, armHeight, 15, 5);
                ctx.strokeRect(this.x + this.width/2 - 25, armHeight, 15, 5);
                ctx.strokeRect(this.x + this.width/2 + 10, armHeight, 15, 5);
            }
            
            // 仙人掌顶部
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // 发光细节
            ctx.fillStyle = '#81e6d9';
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // 更新障碍物位置
    update() {
        this.x -= gameState.speed;
    }
    
    // 检查是否超出屏幕
    isOffScreen() {
        return this.x + this.width < 0;
    }
}

// 生成障碍物
function generateObstacle() {
    const now = Date.now();
    if (now - gameState.lastObstacleTime > gameState.obstacleInterval) {
        gameState.obstacles.push(new Obstacle());
        gameState.lastObstacleTime = now;
        
        // 动态调整障碍物生成间隔，增加游戏难度
        gameState.obstacleInterval = Math.max(800, 1500 - gameState.score * 2);
    }
}

// 碰撞检测
function checkCollision() {
    for (const obstacle of gameState.obstacles) {
        // 简化的矩形碰撞检测
        if (cat.x < obstacle.x + obstacle.width &&
            cat.x + cat.width > obstacle.x &&
            cat.y < obstacle.y + obstacle.height &&
            cat.y + cat.height > obstacle.y) {
            return true; // 发生碰撞
        }
    }
    return false;
}

// 小猫角色
const cat = {
    x: 100,
    y: gameState.groundY - 50,
    width: 50,
    height: 50,
    jumping: false,
    jumpHeight: 15,
    jumpVelocity: 0,
    gravity: 0.8,
    animationFrame: 0,
    animationSpeed: 0.2,
    // 科幻小猫颜色
    colors: {
        body: '#4299e1',
        accent: '#f6ad55',
        eyes: '#ffffff',
        glow: '#4299e1'
    },
    
    // 绘制小猫
    draw: function() {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 绘制发光效果
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.colors ? this.colors.glow : '#4299e1';
        
        // 身体 - 科幻蓝
        ctx.fillStyle = this.colors ? this.colors.body : '#4299e1';
        ctx.beginPath();
        ctx.arc(15, 15, 20, 0, Math.PI * 2); // 头部
        ctx.fillRect(-5, 20, 40, 25); // 身体
        
        // 金属边框
        ctx.strokeStyle = '#90cdf4';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 眼睛
        ctx.fillStyle = this.colors ? this.colors.eyes : '#ffffff';
        ctx.beginPath();
        ctx.arc(25, 10, 5, 0, Math.PI * 2);
        ctx.arc(35, 10, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // 眼球 (科幻红) - 根据动画帧移动
        ctx.fillStyle = '#e53e3e';
        const eyeOffset = Math.sin(this.animationFrame * 2) * 2;
        ctx.beginPath();
        ctx.arc(25 + eyeOffset, 10, 2, 0, Math.PI * 2);
        ctx.arc(35 + eyeOffset, 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 耳朵
        ctx.beginPath();
        ctx.moveTo(5, 5);
        ctx.lineTo(-10, -15);
        ctx.lineTo(5, -5);
        ctx.moveTo(25, 5);
        ctx.lineTo(40, -15);
        ctx.lineTo(25, -5);
        ctx.fill();
        // 耳朵金属边框
        ctx.strokeStyle = '#90cdf4';
        ctx.stroke();
        
        // 胡须
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, 18);
        ctx.lineTo(0, 15);
        ctx.moveTo(20, 22);
        ctx.lineTo(0, 25);
        ctx.moveTo(20, 18);
        ctx.lineTo(0, 10);
        
        ctx.moveTo(20, 18);
        ctx.lineTo(40, 15);
        ctx.moveTo(20, 22);
        ctx.lineTo(40, 25);
        ctx.moveTo(20, 18);
        ctx.lineTo(40, 10);
        ctx.stroke();
        
        // 嘴巴
        ctx.beginPath();
        ctx.arc(20, 25, 5, 0, Math.PI);
        ctx.stroke();
        
        // 腿部动画
        const legOffset = Math.sin(this.animationFrame * 2) * 5;
        
        // 前腿
        ctx.fillRect(-5, 40, 8, 10);
        ctx.fillRect(27, 40, 8, 10);
        
        // 后腿 (动画) - 科幻橙色
        ctx.fillStyle = this.colors ? this.colors.accent : '#f6ad55';
        ctx.fillRect(-15, 40 + legOffset, 8, 10);
        ctx.fillRect(37, 40 - legOffset, 8, 10);
        
        // 尾巴 - 科幻橙色
        ctx.strokeStyle = this.colors ? this.colors.accent : '#f6ad55';
        ctx.beginPath();
        ctx.moveTo(35, 35);
        ctx.quadraticCurveTo(55, 25, 50, 35);
        ctx.stroke();
        
        // 重置阴影
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
        
        ctx.restore();
    },
    
    // 更新小猫状态
    update: function() {
        // 动画帧更新
        this.animationFrame += this.animationSpeed;
        
        // 跳跃逻辑
        if (this.jumping) {
            this.y += this.jumpVelocity;
            this.jumpVelocity += this.gravity;
            
            // 落地检测
            if (this.y >= gameState.groundY - this.height) {
                this.y = gameState.groundY - this.height;
                this.jumping = false;
                this.jumpVelocity = 0;
            }
        } else {
            // 跑动动画速度加快
            this.animationFrame += 0.1;
        }
    },
    
    // 跳跃方法
    jump: function() {
        if (!this.jumping) {
            this.jumping = true;
            this.jumpVelocity = -this.jumpHeight;
            playSound('jump');
            // 跳跃时添加粒子效果
            createExplosion(this.x + this.width / 2, this.y + this.height, 5, '#90EE90');
        }
    }
};

// 游戏元素
const ground = {
    x: 0,
    y: gameState.groundY,
    width: CANVAS_WIDTH,
    height: 20,
    draw: function() {
        // 金属地面
        ctx.fillStyle = '#2d3748';
        ctx.fillRect(this.x, this.y, this.width, CANVAS_HEIGHT - this.y);
        
        // 地面反光效果
        ctx.fillStyle = 'rgba(66, 153, 225, 0.3)';
        ctx.fillRect(this.x, this.y, this.width, 5);
        
        // 地面线条
        ctx.strokeStyle = 'rgba(66, 153, 225, 0.2)';
        ctx.lineWidth = 2;
        for (let i = 0; i < CANVAS_WIDTH; i += 30) {
            ctx.beginPath();
            ctx.moveTo(i, this.y);
            ctx.lineTo(i + 15, this.y + 10);
            ctx.stroke();
        }
    }
};

// 背景元素
const background = {
    draw: function() {
        // 深蓝色背景
        ctx.fillStyle = '#101230';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // 绘制星空效果
        ctx.fillStyle = '#4299e1';
        for (let i = 0; i < 100; i++) {
            const x = (Math.random() * CANVAS_WIDTH) % CANVAS_WIDTH;
            const y = Math.random() * (CANVAS_HEIGHT - gameState.groundY);
            const size = Math.random() * 2 + 0.5;
            const alpha = Math.random();
            
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        
        // 绘制水平线装饰
        ctx.strokeStyle = 'rgba(66, 153, 225, 0.1)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * 50);
            ctx.lineTo(CANVAS_WIDTH, i * 50);
            ctx.stroke();
        }
    }
};

// 游戏主循环
function gameLoop() {
    if (!gameState.isRunning) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    // 清空画布
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 更新分数
    gameState.score += 0.1;
    document.getElementById('score-display').textContent = `得分: ${Math.floor(gameState.score)}`;
    
    // 分数音效（每100分）
    const scoreMilestone = Math.floor(gameState.score / 100);
    if (scoreMilestone > gameState.lastScoreMilestone) {
        playSound('score');
        gameState.lastScoreMilestone = scoreMilestone;
    }
    
    // 绘制背景
    background.draw();
    
    // 绘制地面
    ground.draw();
    
    // 更新和绘制粒子
    for (let i = 0; i < gameState.particles.length; i++) {
        const particle = gameState.particles[i];
        particle.update();
        particle.draw();
        
        // 移除生命周期结束的粒子
        if (particle.life <= 0) {
            gameState.particles.splice(i, 1);
            i--;
        }
    }
    
    // 更新和绘制小猫
    cat.update();
    cat.draw();
    
    // 生成障碍物
    generateObstacle();
    
    // 更新和绘制障碍物
    for (let i = gameState.obstacles.length - 1; i >= 0; i--) {
        const obstacle = gameState.obstacles[i];
        obstacle.update();
        obstacle.draw();
        
        // 移除超出屏幕的障碍物
        if (obstacle.isOffScreen()) {
            gameState.obstacles.splice(i, 1);
        }
    }
    
    // 碰撞检测
    if (checkCollision()) {
        playSound('collision');
        createExplosion(cat.x + cat.width / 2, cat.y + cat.height / 2, 15, '#FF6B6B');
        endGame();
    }
    
    // 增加游戏难度
    gameState.speed = 5 + gameState.score * 0.01;
    
    requestAnimationFrame(gameLoop);
}

// 游戏初始化
function initGame() {
    // 开始游戏
    function startGame() {
        gameState.isRunning = true;
        gameState.score = 0;
        gameState.speed = 5;
        gameState.obstacles = [];
        gameState.particles = [];
        gameState.lastObstacleTime = Date.now();
        gameState.lastScoreMilestone = 0;
        document.getElementById('game-start').style.display = 'none';
        document.getElementById('game-over').style.display = 'none';
    }
    
    // 结束游戏
    function endGame() {
        gameState.isRunning = false;
        document.getElementById('final-score').textContent = Math.floor(gameState.score);
        document.getElementById('game-over').style.display = 'flex';
    }
    
    // 重新开始按钮（兼容两种ID）
    const restartBtn1 = document.getElementById('restart-button');
    const restartBtn2 = document.getElementById('restart-btn');
    
    if (restartBtn1) {
        restartBtn1.addEventListener('click', startGame);
    }
    if (restartBtn2) {
        restartBtn2.addEventListener('click', startGame);
    }
    
    // 键盘控制
    document.addEventListener('keydown', function(event) {
        if ((event.code === 'Space' || event.code === 'ArrowUp') && !gameState.isRunning) {
            startGame();
        } else if ((event.code === 'Space' || event.code === 'ArrowUp') && gameState.isRunning) {
            // 游戏中时跳跃
            cat.jump();
        }
    });
    
    // 触摸控制（移动设备支持）
    document.addEventListener('touchstart', function() {
        if (!gameState.isRunning) {
            startGame();
        } else {
            cat.jump();
        }
    });
    
    // 开始游戏循环
    gameLoop();
}

// 启动游戏
window.addEventListener('load', initGame);