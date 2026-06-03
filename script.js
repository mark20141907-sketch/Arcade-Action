const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Змінні для відстеження утримання атаки (для механіки зарядки Макса)
let isMouseDown = false;
let mouseX = 0, mouseY = 0;

// ==========================================================================
// ДИНАМІЧНЕ КЕРУВАННЯ РЕЖИМАМИ (НОВЕ)
// ==========================================================================
let isFogMode = false; // Керується кнопками старту гри
let fogRadius = 160;   // Радіус видимості навколо гравця (ліхтарика)

// СПИСОК ГЕРОЇВ (ПОВНИЙ ТА ЗБЕРЕЖЕНИЙ)
const HEROES = {
    postril: { name: "ПОСТРІЛ", hp: 100, spd: 5.5, bSpd: 15, color: '#3498db', price: 0, bullets: 1, ultDur: 500 },
    guardian: { name: "ВАРТІВНИК", hp: 250, spd: 4.0, bSpd: 12, color: '#00d2d3', price: 100, bullets: 1, ultDur: 8000 },
    medic: { name: "МЕДИК", hp: 150, spd: 4.2, bSpd: 12, color: '#e74c3c', price: 150, bullets: 1, ultDur: 0 },
    scout: { name: "ШУСТРИЙ", hp: 80, spd: 9.0, bSpd: 22, color: '#1abc9c', price: 200, bullets: 1, ultDur: 500 },
    bubble: { name: "БУЛЬБАШКА", hp: 200, spd: 4.5, bSpd: 14, color: '#ff99cc', price: 500, bullets: 1, ultDur: 5000 },
    chemist: { name: "ХІМІК", hp: 110, spd: 6.8, bSpd: 17, color: '#2ecc71', price: 600, bullets: 1, ultDur: 6000 },
    lightning: { name: "МОЛНІЯ", hp: 120, spd: 8.5, bSpd: 25, color: '#f1c40f', price: 750, bullets: 2, ultDur: 7000 },
    ghost: { name: "ПРИВИД", hp: 95, spd: 7.8, bSpd: 19, color: '#ecf0f1', price: 800, bullets: 1, ultDur: 8000 },
    volcano: { name: "ВУЛКАН", hp: 145, spd: 5.0, bSpd: 14, color: '#e67e22', price: 900, bullets: 1, ultDur: 6000 },
    tesla: { name: "ТЕСЛА", hp: 125, spd: 6.0, bSpd: 16, color: '#00d2d3', price: 1300, bullets: 1, ultDur: 5000 },
    palinator: { name: "ПАЛІНАТОР", hp: 120, spd: 6.0, bSpd: 18, color: '#ffcc00', price: 1500, bullets: 3, ultDur: 5000 },
    timeleaper: { name: "ЧАСОХІД", hp: 110, spd: 7.0, bSpd: 18, color: '#00fbff', price: 1800, bullets: 1, ultDur: 0 },
    piro: { name: "ПІРО", hp: 140, spd: 5.8, bSpd: 12, color: '#ff9f43', price: 2000, bullets: 1, ultDur: 8000 },
    ninja: { name: "НІНДЗЯ", hp: 100, spd: 11.4, bSpd: 25, color: '#2d3436', price: 2200, bullets: 3, ultDur: 500 },
    reaper: { name: "ТІНЬ", hp: 120, spd: 7.0, bSpd: 12, color: '#8e44ad', price: 2500, bullets: 3, ultDur: 9000 },
    cyborg: { name: "КІБОРГ", hp: 350, spd: 3.5, bSpd: 14, color: '#576574', price: 3600, bullets: 1, ultDur: 6000 },
    bomber: { name: "БОМБЕР", hp: 130, spd: 5.0, bSpd: 12, color: '#ff7675', price: 3500, bullets: 1, ultDur: 5000 },
    soul_reaper: { name: "ЖНЕЦЬ", hp: 100, spd: 8.5, bSpd: 0, color: '#ffffff', price: 4500, bullets: 0, ultDur: 5000 },
    hacker: { name: "ХАКЕР", hp: 115, spd: 6.5, bSpd: 16, color: '#00ff66', price: 4750, bullets: 1, ultDur: 5000 },
    necromancer: { name: "НЕКРОМАНТ", hp: 120, spd: 5.0, bSpd: 10, color: '#2ecc71', price: 5500, bullets: 1, ultDur: 8000 },
    surgeon: { name: "ХІРУРГ", hp: 130, spd: 6.2, bSpd: 16, color: '#1dd1a1', price: 4000, bullets: 1, ultDur: 0 },
    // СЕКРЕТНІ КЛАСИ
    max: { name: "МАКС (СТАРК) 🦾", hp: 200, spd: 6.5, bSpd: 22, color: '#e74c3c', price: 0, bullets: 1, ultDur: 6000, secret: true },
    creator_god: { name: "ТВОРЕЦЬ ⚡", hp: 200, spd: 8.0, bSpd: 30, color: '#00ffff', price: 0, bullets: 1, ultDur: 10000, god: true }
};

let user = { email: '', coins: 0, unlocked: ['postril'], highScore: 0 };
let player = { 
    x: 0, y: 0, r: 22, hp: 100, mHp: 100, spd: 5, cls: 'postril', 
    ultActive: false, invul: false, marks: [], kills: 0, 
    reaperTeleports: 0, attackAngle: 0, isAttacking: false,
    souls: 0, minionsSpawned: [], lastCyborgShot: 0,
    maxLaserAngle: 0, maxCharge: 0, thorHammer: null 
};

let enemies = [], bullets = [], pools = [], bees = [], keys = {};
let score = 0, ultPts = 0, isGame = false, lastSpawn = 0;
let moveJoy = { active: false, x: 0, y: 0 }, shootJoy = { active: false, x: 0, y: 0 };
let enemyHpMultiplier = 1, bossActive = false;

window.handleLogin = function() {
    const emailInput = document.getElementById('email-input');
    let email = emailInput ? emailInput.value.trim().toLowerCase() : '';
    if (!email) return alert("Введіть Ваш Gmail для входу!");
    let saved = JSON.parse(localStorage.getItem('aa_save_' + email));
    
    // 1. Вхід для Творця гри (Тебе)
    if (email === "mark20141907@gmail.com") {
        let allHeroes = Object.keys(HEROES);
        user = { email, coins: Infinity, unlocked: allHeroes, highScore: saved?.highScore || 0 };
        const chatBox = document.getElementById('admin-chat-box');
        if (chatBox) chatBox.style.display = 'block';
    } 
    // 2. Вхід для секретного класу Макса
    else if (email === "markstupnyk@gmail.com") {
        let defaultUnlocked = saved?.unlocked || ['postril'];
        if (!defaultUnlocked.includes('max')) {
            defaultUnlocked.push('max');
        }
        defaultUnlocked = defaultUnlocked.filter(id => id !== 'creator_god');
        user = { email, coins: saved?.coins || 50, unlocked: defaultUnlocked, highScore: saved?.highScore || 0 };
        const chatBox = document.getElementById('admin-chat-box');
        if (chatBox) chatBox.style.display = 'none';
    } 
    // 3. Звичайні гравці
    else {
        user = saved || { email, coins: 50, unlocked: ['postril'], highScore: 0 };
        user.unlocked = user.unlocked.filter(id => id !== 'creator_god' && id !== 'max');
        const chatBox = document.getElementById('admin-chat-box');
        if (chatBox) chatBox.style.display = 'none';
    }
    localStorage.setItem('aa_last_user', email);
    saveData();
    document.getElementById('login-screen').style.display = 'none';
    showMainMenu();
};

window.sendGlobalMessage = function() {
    const input = document.getElementById('admin-msg-input');
    if (input && input.value.trim()) {
        localStorage.setItem('aa_global_msg', JSON.stringify({ text: input.value.trim(), from: user.email, time: Date.now() }));
        input.value = '';
    }
};

function saveData() { if (user.email) localStorage.setItem('aa_save_' + user.email, JSON.stringify(user)); }

function showMainMenu() {
    isGame = false;
    document.getElementById('menu-screen').style.display = 'flex';
    document.getElementById('game-canvas').style.display = 'none';
    document.getElementById('hud').style.display = 'none';
    document.getElementById('record-text').innerText = "Рекорд: " + user.highScore;
    renderHeroes();
}

function renderHeroes() {
    const grid = document.getElementById('char-grid-main'); if (!grid) return;
    grid.innerHTML = "";
    const coinsDisplay = document.getElementById('coins-display-main');
    if (coinsDisplay) coinsDisplay.innerText = "💰 " + (user.coins === Infinity ? "∞" : user.coins);
    
    for (let id in HEROES) {
        const h = HEROES[id]; 
        
        if (id === 'creator_god' && user.email !== "mark20141907@gmail.com") continue;
        if (id === 'max' && user.email !== "markstupnyk@gmail.com") continue;

        const isUnlocked = user.unlocked.includes(id);
        const card = document.createElement('div'); 
        card.className = `card ${player.cls === id ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}`;
        let btnText = isUnlocked ? "ОБРАТИ" : `${h.price} 💰`;
        card.innerHTML = `<b style="color:${h.color}">${h.name}</b><br><button class="btn">${btnText}</button>`;
        card.onclick = () => {
            if (isUnlocked) { player.cls = id; renderHeroes(); } 
            else if (user.coins === Infinity || user.coins >= h.price) { 
                if (user.coins !== Infinity) user.coins -= h.price;
                user.unlocked.push(id); saveData(); renderHeroes(); 
            } else { alert("Не вистачає монет!"); }
        };
        grid.appendChild(card);
    }
}

// МОДИФІКОВАНО: Функція тепер приймає режим гри ('classic' або 'dark')
window.startPlay = function(mode = 'classic') {
    // Встановлюємо стан туману залежно від вибору режиму в HTML
    isFogMode = (mode === 'dark');

    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    isGame = true; score = 0; ultPts = 0; enemies = []; bullets = []; pools = []; bees = [];
    enemyHpMultiplier = 1; bossActive = false; player.kills = 0; player.marks = []; 
    player.reaperTeleports = 0; player.isAttacking = false; player.souls = 0; player.minionsSpawned = [];
    player.maxLaserAngle = 0; player.maxCharge = 0; player.thorHammer = null;

    const h = HEROES[player.cls]; player.hp = player.mHp = h.hp; player.spd = h.spd;
    player.x = canvas.width / 2; player.y = canvas.height / 2; player.ultActive = false; player.invul = false; player.r = 22;
    document.getElementById('menu-screen').style.display = 'none';
    document.getElementById('game-canvas').style.display = 'block';
    document.getElementById('hud').style.display = 'block';
    const necroHud = document.getElementById('necro-souls-hud');
    if (necroHud) necroHud.style.display = (player.cls === 'necromancer') ? 'flex' : 'none';
    requestAnimationFrame(gameLoop);
};

window.shoot = function(tx, ty) {
    if (!isGame) return;
    if (player.cls === 'soul_reaper') {
        player.isAttacking = true; player.attackAngle = Math.atan2(ty - player.y, tx - player.x);
        setTimeout(() => player.isAttacking = false, 150); return;
    }
    
    const h = HEROES[player.cls], angle = Math.atan2(ty - player.y, tx - player.x);
    let bRange = player.cls === 'necromancer' ? 60 : 150;
    let bRadius = player.cls === 'necromancer' ? 14 : 8;

    // АТАКА МАКСА (Тони Старк)
    if (player.cls === 'max') {
        if (player.maxCharge >= 40) {
            bullets.push({ 
                x: player.x, y: player.y, vx: Math.cos(angle)*h.bSpd, vy: Math.sin(angle)*h.bSpd, 
                color: '#e67e22', r: 20, life: 300, type: 'max_pierce', pierceLeft: 5 
            });
        }
        player.maxCharge = 0; 
        return;
    }

    // АТАКА ТВОРЦЯ (Миттєва блискавка)
    if (player.cls === 'creator_god') {
        let targetEnemy = null;
        let minDist = Infinity;
        enemies.forEach(en => {
            let d = Math.hypot(en.x - player.x, en.y - player.y);
            if (d < minDist) { minDist = d; targetEnemy = en; }
        });

        if (targetEnemy) {
            bullets.push({
                x: player.x, y: player.y, tx: targetEnemy.x, ty: targetEnemy.y,
                vx: 0, vy: 0, color: '#00ffff', r: 4, life: 5, type: 'instant_lightning'
            });
            targetEnemy.dead = true; 
        }
        return;
    }

    if (h.bullets === 3) [angle-0.2, angle, angle+0.2].forEach(a => spawnB(a, h.bSpd, bRange, bRadius));
    else if (h.bullets === 2) [angle-0.1, angle+0.1].forEach(a => spawnB(a, h.bSpd, bRange, bRadius));
    else if (h.bullets === 1) spawnB(angle, h.bSpd, bRange, bRadius);
};

function spawnB(a, s, range = 150, radius = 8) { 
    bullets.push({ x: player.x, y: player.y, vx: Math.cos(a)*s, vy: Math.sin(a)*s, color: HEROES[player.cls].color, r: radius, life: range, type: player.cls }); 
}

window.useUltimate = function() {
    if (ultPts < 20 || player.ultActive) return;
    const h = HEROES[player.cls]; 
    
    if (player.cls === 'timeleaper') {
        if (player.marks.length > 0) {
            let lastMark = player.marks[player.marks.length - 1];
            player.x = lastMark.x; player.y = lastMark.y; player.hp = Math.min(player.mHp, player.hp + 20); player.marks = []; ultPts = 0;
        }
        return;
    }
    if (player.cls === 'necromancer') {
        player.gridActive = true; ultPts = 0;
        for (let i = 0; i < player.souls; i++) {
            player.minionsSpawned.push({ x: player.x + (Math.random() * 60 - 30), y: player.y + (Math.random() * 60 - 30), hp: 5, s: 4.5 });
        }
        player.souls = 0; const counterText = document.getElementById('necro-counter');
        if (counterText) counterText.innerText = 0;
        setTimeout(() => { player.ultActive = false; }, h.ultDur); return;
    }

    // УЛЬТА ДЛЯ ТВОРЦЯ (Молот Тора)
    if (player.cls === 'creator_god') {
        player.ultActive = true; ultPts = 0;
        player.thorHammer = { x: player.x, y: player.y, vx: 12, vy: -12, kills: 0, returning: false };
        return;
    }

    player.ultActive = true; ultPts = 0;
    
    if (player.cls === 'hacker') {
        enemies.forEach(en => { en.isHacked = true; en.hackAngle = Math.atan2(en.y - player.y, en.x - player.x); });
    } else if (player.cls === 'tesla') {
        pools.push({ x: player.x, y: player.y, r: 160, type: 'tesla_shield', life: h.ultDur, col: 'rgba(0, 210, 211, 0.3)' });
    } else if (player.cls === 'guardian') {
        pools.push({ x: player.x, y: player.y, r: 180, type: 'kill_zone', life: h.ultDur, col: 'rgba(0,210,211,0.4)', base: 'ult' });
    } else if (player.cls === 'chemist') {
        pools.push({ x: player.x, y: player.y, r: 250, type: 'kill_zone', life: h.ultDur, col: 'rgba(46,204,113,0.6)', base: 'ult' });
    } else if (player.cls === 'volcano') {
        pools.push({ x: player.x, y: player.y, r: 250, type: 'kill_zone', life: h.ultDur, col: 'rgba(230,126,34,0.6)', base: 'ult' });
    } else if (player.cls === 'bomber') {
        pools.push({ x: player.x, y: player.y, r: 400, type: 'kill_zone', life: h.ultDur, col: 'rgba(255,255,255,0.5)', base: 'ult' });
    } else if (player.cls === 'palinator') {
        for(let i=0; i<10; i++) bees.push({ x: player.x, y: player.y, target: null });
    } else if (player.cls === 'soul_reaper') {
        player.reaperTeleports = 15;
        let rInt = setInterval(() => {
            if (player.reaperTeleports <= 0 || enemies.length === 0 || !isGame) { clearInterval(rInt); player.ultActive = false; return; }
            let t = enemies[0]; player.x = t.x; player.y = t.y; t.dead = true; player.reaperTeleports--;
        }, 250);
        return;
    } else if (player.cls === 'medic') {
        player.hp = Math.min(player.mHp, player.hp + 30); player.ultActive = false;
    } else if (player.cls === 'surgeon') {
        player.hp = player.mHp; player.ultActive = false;
    } else if (player.cls === 'lightning') {
        player.spd *= 2; setTimeout(()=>player.spd/=2, h.ultDur);
    } else if (['ghost','reaper'].includes(player.cls)) {
        player.invul = true; setTimeout(()=>player.invul=false, h.ultDur);
    } else if (player.cls !== 'cyborg' && player.cls !== 'max') {
        for(let i=0; i<16; i++) spawnB(i * Math.PI/8, 12);
    }
    if (h.ultDur > 0) setTimeout(() => player.ultActive = false, h.ultDur);
};

function gameLoop() {
    if (!isGame) return;
    let mx = 0, my = 0;
    if (keys['KeyW']) my = -1; if (keys['KeyS']) my = 1; if (keys['KeyA']) mx = -1; if (keys['KeyD']) mx = 1;
    if (moveJoy.active) { mx = moveJoy.x; my = moveJoy.y; }
    player.x = Math.max(30, Math.min(canvas.width-30, player.x + mx * player.spd));
    player.y = Math.max(30, Math.min(canvas.height-30, player.y + my * player.spd));

    // МЕХАНІКА ЗАРЯДКИ РУКИ МАКСА
    if (player.cls === 'max' && (isMouseDown || shootJoy.active)) {
        if (player.maxCharge < 50) player.maxCharge += 1;
    }

    // УЛЬТА МАКСА (4 Лазери крутяться)
    if (player.ultActive && player.cls === 'max') {
        player.maxLaserAngle += 0.05;
        enemies.forEach(en => {
            let dist = Math.hypot(en.x - player.x, en.y - player.y);
            if (dist < 320) {
                let checkAngle = Math.atan2(en.y - player.y, en.x - player.x);
                for (let i = 0; i < 4; i++) {
                    let lAngle = (player.maxLaserAngle + (i * Math.PI / 2)) % (Math.PI * 2);
                    let diff = Math.abs(lAngle - checkAngle);
                    if (diff < 0.12 || diff > (Math.PI * 2 - 0.12)) {
                        en.dead = true;
                    }
                }
            }
        });
    }

    // МОЛОТ ТОРА ДЛЯ ТВОРЦЯ
    if (player.thorHammer) {
        let ham = player.thorHammer;
        if (!ham.returning) {
            let t = enemies.find(en => !en.dead);
            if (t) {
                let a = Math.atan2(t.y - ham.y, t.x - ham.x);
                ham.x += Math.cos(a) * 20; ham.y += Math.sin(a) * 20;
            } else { ham.x += ham.vx; ham.y += ham.vy; }

            enemies.forEach(en => {
                if (!en.dead && Math.hypot(ham.x - en.x, ham.y - en.y) < 45) {
                    en.dead = true; ham.kills++;
                    if (ham.kills >= 20) ham.returning = true; 
                }
            });
            if (ham.x < -100 || ham.x > canvas.width + 100 || ham.y < -100 || ham.y > canvas.height + 100) ham.returning = true;
        } else {
            let a = Math.atan2(player.y - ham.y, player.x - ham.x);
            ham.x += Math.cos(a) * 22; ham.y += Math.sin(a) * 22;
            if (Math.hypot(ham.x - player.x, ham.y - player.y) < 35) {
                player.thorHammer = null; player.ultActive = false; 
            }
        }
    }

    if (player.ultActive) {
        if (player.cls === 'bubble') pools.push({ x: player.x, y: player.y, r: 65, type: 'slow_zone', life: 1500, col: 'rgba(255,153,204,0.3)', pwr: 0.25 });
        if (player.cls === 'piro') pools.push({ x: player.x, y: player.y, r: 55, type: 'kill_zone', life: 3000, col: 'rgba(255,80,0,0.5)', base: 'passive' });
        if (player.cls === 'cyborg' && Date.now() - player.lastCyborgShot > 300) {
            [0, Math.PI/2, Math.PI, Math.PI*1.5].forEach(a => {
                bullets.push({ x: player.x, y: player.y, vx: Math.cos(a)*16, vy: Math.sin(a)*16, color: '#576574', r: 10, life: 120, type: 'cyborg' });
            });
            player.lastCyborgShot = Date.now();
        }
    }

    if (player.cls === 'soul_reaper' && player.isAttacking) {
        enemies.forEach(en => {
            let d = Math.hypot(en.x-player.x, en.y-player.y), a = Math.atan2(en.y-player.y, en.x-player.x);
            if(d < 180 && Math.abs(player.attackAngle - a) < 0.6) en.dead = true;
        });
    }

    bees.forEach((b, i) => {
        let t = enemies[0]; if(t) {
            let a = Math.atan2(t.y - b.y, t.x - b.x); b.x += Math.cos(a)*7; b.y += Math.sin(a)*7;
            if(Math.hypot(b.x-t.x, b.y-t.y) < 20) { t.dead = true; bees.splice(i, 1); }
        }
    });

    player.minionsSpawned.forEach((m, mi) => {
        let t = enemies[0];
        if (t) {
            let a = Math.atan2(t.y - m.y, t.x - m.x); m.x += Math.cos(a) * m.s; m.y += Math.sin(a) * m.s;
            if (Math.hypot(m.x - t.x, m.y - t.y) < 30) { 
                t.dead = true; t.killedByMinion = true; 
                m.hp--; if (m.hp <= 0) player.minionsSpawned.splice(mi, 1); 
            }
        } else {
            let a = Math.atan2(player.y - m.y, player.x - m.x); m.x += Math.cos(a) * m.s; m.y += Math.sin(a) * m.s;
        }
    });

    let spawnInterval = 1000, enemySpeed = 2.5;
    if (score >= 400) { spawnInterval = 100; enemySpeed = 6.0; }
    else if (score >= 300) { spawnInterval = 500; enemySpeed = 5.0; }
    else if (score >= 200) { spawnInterval = 1000; enemySpeed = 4.0; }
    else if (score >= 100) { spawnInterval = 1200; enemySpeed = 3.5; }
    else if (score >= 50) { enemySpeed = 3.2; }

    if (score > 0 && score % 500 === 0 && !bossActive) {
        bossActive = true; enemyHpMultiplier = 2; let level = Math.floor(score / 500);
        enemies.push({ x: canvas.width / 2, y: -50, s: 1.5, hp: 20 * level, maxHp: 20 * level, isBoss: true, dead: false, lastBossShoot: 0 });
    }

    if (Date.now() - lastSpawn > spawnInterval) {
        let s = Math.floor(Math.random()*4);
        let x = s<2 ? Math.random()*canvas.width : (s===2?-30:canvas.width+30);
        let y = s>1 ? Math.random()*canvas.height : (s===0?-30:canvas.height+30);
        enemies.push({ x, y, s: enemySpeed, hp: bossActive ? 2 : 1, dead: false, isHacked: false, hackAngle: 0, killedByMinion: false });
        lastSpawn = Date.now();
    }

    bullets.forEach((b, bi) => {
        if (b.type !== 'instant_lightning') {
            b.x += b.vx; b.y += b.vy;
        }
        enemies.forEach(en => {
            if(!en.dead && Math.hypot(b.x-en.x, b.y-en.y) < (en.isBoss ? 45 : 25)) {
                if (en.isBoss) {
                    en.hp--; if (b.type !== 'max_pierce') bullets.splice(bi, 1);
                    if (en.hp <= 0) { en.dead = true; bossActive = false; enemyHpMultiplier = 1; }
                } else {
                    if (b.type === 'max_pierce') {
                        en.dead = true; b.pierceLeft--;
                        if (b.pierceLeft <= 0) bullets.splice(bi, 1);
                    } else {
                        en.hp--;
                        if (b.type === 'chemist') pools.push({ x: en.x, y: en.y, r: 85, type: 'kill_zone', life: 3000, col: 'rgba(46,204,113,0.5)', base: 'bullet' });
                        if (b.type === 'volcano') pools.push({ x: en.x, y: en.y, r: 75, type: 'kill_zone', life: 2500, col: 'rgba(230,126,34,0.6)', base: 'bullet' });
                        if (b.type === 'bomber') pools.push({ x: en.x, y: en.y, r: 60, type: 'kill_zone', life: 3500, col: 'rgba(255, 118, 117, 0.4)', base: 'bullet' });
                        if (en.hp <= 0) en.dead = true;
                        if (b.type !== 'instant_lightning') bullets.splice(bi, 1);
                    }
                }
            }
        });
        if(b.life-- < 0) bullets.splice(bi, 1);
    });

    pools.forEach((p, pi) => {
        if (p.type === 'tesla_shield') { p.x = player.x; p.y = player.y; }
        enemies.forEach(en => {
            let dist = Math.hypot(en.x - p.x, en.y - p.y);
            if(dist < p.r) {
                if(p.type === 'kill_zone') { if (en.isBoss) en.hp -= 0.1; else en.dead = true; }
                if(p.type === 'tesla_shield') { if (en.isBoss) en.hp -= 0.2; else en.dead = true; } 
                if(p.type === 'slow_zone') en.isSlow = p.pwr;
            }
        });
        p.life -= 16; if(p.life <= 0) pools.splice(pi, 1);
    });

    enemies.forEach((en, ei) => {
        if (en.isHacked) {
            en.x += Math.cos(en.hackAngle) * (en.s * 2.5); en.y += Math.sin(en.hackAngle) * (en.s * 2.5);
            if (en.x < -40 || en.x > canvas.width + 40 || en.y < -40 || en.y > canvas.height + 40) en.dead = true;
        } else {
            let finalSpeed = en.s; if (en.isSlow) finalSpeed *= en.isSlow;
            if (en.isBoss) {
                let distToPlayer = Math.hypot(player.x - en.x, player.y - en.y);
                if (distToPlayer > 200) {
                    let a = Math.atan2(player.y - en.y, player.x - en.x); en.x += Math.cos(a) * finalSpeed; en.y += Math.sin(a) * finalSpeed;
                }
                if (Date.now() - en.lastBossShoot > 1500) {
                    let a = Math.atan2(player.y - en.y, player.x - en.x);
                    bullets.push({ x: en.x, y: en.y, vx: Math.cos(a)*8, vy: Math.sin(a)*8, color: 'red', r: 12, life: 200, type: 'boss' });
                    en.lastBossShoot = Date.now();
                }
            } else {
                let a = Math.atan2(player.y - en.y, player.x - en.x); en.x += Math.cos(a) * finalSpeed; en.y += Math.sin(a) * finalSpeed;
            }
        }
        en.isSlow = null; 
        if(!player.invul && Math.hypot(player.x - en.x, player.y - en.y) < (en.isBoss ? 55 : 35)) player.hp -= en.isBoss ? 1.5 : 0.5;
        
        if(en.dead) {
            enemies.splice(ei, 1); score++; player.kills++;
            if(!player.ultActive) ultPts = Math.min(20, ultPts + 1);
            if(player.cls === 'timeleaper' && player.kills % 10 === 0) player.marks = [{x: player.x, y: player.y}]; 
            
            if (player.cls === 'necromancer' && !en.killedByMinion && Math.random() < 0.10) {
                player.souls++; const counterText = document.getElementById('necro-counter');
                if (counterText) counterText.innerText = player.souls;
            }
        }
    });

    if(player.hp <= 0) {
        if(user.email !== "mark20141907@gmail.com") {
            let coinsEarned = Math.floor(score * 0.5); user.coins += coinsEarned;
            alert(`КІНЕЦЬ ГРИ!\nОчки: ${score}\nЗароблено монет: ${coinsEarned}`);
        } else { alert(`Гра закінчена, великий Творець! Твій результат: ${score}`); }
        
        // ЗАБОРОНА СТАВИТИ РЕКОРД НА ПЕРСОНАЖІ ТВОРЦЯ
        if(score > user.highScore && player.cls !== 'creator_god') {
            user.highScore = score;
        }
        saveData(); showMainMenu(); return;
    }
    render(); requestAnimationFrame(gameLoop);
}

function render() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const msg = JSON.parse(localStorage.getItem('aa_global_msg'));
    if(msg && Date.now() - msg.time < 5000) {
        const broadcastBanner = document.getElementById('global-broadcast');
        if (broadcastBanner) { broadcastBanner.innerText = "АДМІН: " + msg.text; broadcastBanner.style.display = 'block'; }
    } else {
        const broadcastBanner = document.getElementById('global-broadcast');
        if (broadcastBanner) broadcastBanner.style.display = 'none';
    }
    pools.forEach(p => { ctx.globalAlpha = 0.5; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1; });
    player.marks.forEach(m => { ctx.strokeStyle = "cyan"; ctx.lineWidth = 3; ctx.strokeRect(m.x-15, m.y-15, 30, 30); });
    enemies.forEach(en => { ctx.fillStyle = en.isBoss ? '#ff0000' : 'red'; ctx.beginPath(); ctx.arc(en.x, en.y, en.isBoss ? 45 : 18, 0, Math.PI*2); ctx.fill(); });
    player.minionsSpawned.forEach(m => { ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.arc(m.x, m.y, 14, 0, Math.PI*2); ctx.fill(); });
    
    bullets.forEach(b => { 
        if (b.type === 'instant_lightning') {
            ctx.strokeStyle = '#00ffff'; ctx.lineWidth = 4; ctx.shadowBlur = 15; ctx.shadowColor = '#00ffff';
            ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.tx, b.ty); ctx.stroke();
            ctx.shadowBlur = 0; 
        } else {
            ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.fill(); 
        }
    });
    
    bees.forEach(b => { ctx.fillStyle = "yellow"; ctx.fillRect(b.x-4, b.y-4, 8, 8); });
    
    // МОЛОТ ТОРА
    if (player.thorHammer) {
        ctx.fillStyle = "#bdc3c7"; ctx.strokeStyle = "#00ffff"; ctx.lineWidth = 3; ctx.shadowBlur = 10; ctx.shadowColor = '#00ffff';
        ctx.fillRect(player.thorHammer.x - 15, player.thorHammer.y - 12, 30, 20);
        ctx.strokeRect(player.thorHammer.x - 15, player.thorHammer.y - 12, 30, 20);
        ctx.shadowBlur = 0;
    }

    // ЛАЗЕРИ МАКСА
    if (player.ultActive && player.cls === 'max') {
        ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 8; ctx.shadowBlur = 12; ctx.shadowColor = '#e74c3c';
        for (let i = 0; i < 4; i++) {
            let lAngle = player.maxLaserAngle + (i * Math.PI / 2);
            ctx.beginPath(); ctx.moveTo(player.x, player.y);
            ctx.lineTo(player.x + Math.cos(lAngle)*320, player.y + Math.sin(lAngle)*320); ctx.stroke();
        }
        ctx.shadowBlur = 0;
    }

    if(player.cls === 'soul_reaper' && player.isAttacking) {
        ctx.strokeStyle = "white"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(player.x + Math.cos(player.attackAngle)*180, player.y + Math.sin(player.attackAngle)*180); ctx.stroke();
    }
    
    // Аура зарядки руки Старка навколо Макса
    if (player.cls === 'max' && player.maxCharge > 0) {
        ctx.strokeStyle = '#e67e22'; ctx.lineWidth = 3; ctx.beginPath();
        ctx.arc(player.x, player.y, player.r + (player.maxCharge / 2), 0, Math.PI * 2); ctx.stroke();
    }

    ctx.globalAlpha = player.invul ? 0.3 : 1; ctx.fillStyle = HEROES[player.cls].color; ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1;

    // ==========================================================================
    // ЛОГІКА ТЕМРЯВИ (FOG OF WAR) — ПРАЦЮЄ ТІЛЬКИ В РЕЖИМІ ТЕМРЯВИ
    // ==========================================================================
    if (isFogMode) {
        ctx.save();
        
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = canvas.width;
        maskCanvas.height = canvas.height;
        const maskCtx = maskCanvas.getContext('2d');

        maskCtx.fillStyle = "rgba(0, 0, 0, 0.95)"; 
        maskCtx.fillRect(0, 0, canvas.width, canvas.height);

        maskCtx.globalCompositeOperation = 'destination-out';

        let grad = maskCtx.createRadialGradient(
            player.x, player.y, fogRadius * 0.3,
            player.x, player.y, fogRadius        
        );
        grad.addColorStop(0, 'rgba(0, 0, 0, 1.0)');  
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');  

        maskCtx.fillStyle = grad;
        maskCtx.beginPath();
        maskCtx.arc(player.x, player.y, fogRadius, 0, Math.PI * 2);
        maskCtx.fill();

        ctx.drawImage(maskCanvas, 0, 0);
        
        ctx.restore();
    }

    document.getElementById('hp-bar').style.width = (player.hp/HEROES[player.cls].hp)*100+"%";
    document.getElementById('ult-bar').style.width = (ultPts/20)*100+"%"; document.getElementById('score-num').innerText = score;
}

const setupJoy = (zone, stick, joyObj, isLeft) => {
    if (!zone || !stick) return;
    const h = (e) => {
        const t = Array.from(e.touches).find(t => isLeft ? t.clientX < window.innerWidth/2 : t.clientX > window.innerWidth/2); if(!t) return;
        const r = zone.getBoundingClientRect(), cx = r.left+r.width/2, cy = r.top+r.height/2;
        let dx = t.clientX-cx, dy = t.clientY-cy, dist = Math.min(Math.hypot(dx,dy), 60), a = Math.atan2(dy,dx);
        joyObj.x = Math.cos(a)*(dist/60); joyObj.y = Math.sin(a)*(dist/60); stick.style.transform = `translate(${Math.cos(a)*dist}px, ${Math.sin(a)*dist}px)`;
        if(!isLeft && player.cls === 'soul_reaper') { player.isAttacking = true; player.attackAngle = a; }
    };
    zone.addEventListener('touchstart', e => { joyObj.active = true; h(e); }, {passive: false}); zone.addEventListener('touchmove', e => { e.preventDefault(); h(e); }, {passive: false});
    zone.addEventListener('touchend', () => {
        if(!isLeft) { if(player.cls !== 'soul_reaper') shoot(player.x + joyObj.x*100, player.y + joyObj.y*100); else player.isAttacking = false; }
        joyObj.active = false; joyObj.x = 0; joyObj.y = 0; stick.style.transform = "translate(0,0)";
    });
};
setupJoy(document.getElementById('joy-move-zone'), document.getElementById('joy-move-stick'), moveJoy, true);
setupJoy(document.getElementById('joy-shoot-zone'), document.getElementById('joy-shoot-stick'), shootJoy, false);

const mUltBtn = document.getElementById('m-ult'); if (mUltBtn) mUltBtn.addEventListener('touchstart', (e) => { e.preventDefault(); useUltimate(); });
window.addEventListener('keydown', e => { keys[e.code]=true; if(e.code==='Space'||e.code==='KeyE') useUltimate(); }); window.addEventListener('keyup', e => keys[e.code]=false);

window.addEventListener('mousedown', e => { isMouseDown = true; mouseX = e.clientX; mouseY = e.clientY; }); 
window.addEventListener('mouseup', e => { 
    isMouseDown = false; 
    if(isGame) shoot(e.clientX, e.clientY); 
    if(player.cls === 'soul_reaper') player.isAttacking = false; 
}); 
window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });

window.onload = () => { let l = localStorage.getItem('aa_last_user'); if(l){ const input = document.getElementById('email-input'); if (input) input.value = l; window.handleLogin(); } };