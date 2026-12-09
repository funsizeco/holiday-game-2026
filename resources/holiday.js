const intro = new Audio(new URL('./game/sounds/intro.mp3', import.meta.url));
const countDownSound = new Audio(new URL('./game/sounds/count.mp3', import.meta.url));
countDownSound.volume = 0.35;
const buttonPress = new Audio(new URL('./game/sounds/button.mp3', import.meta.url));
buttonPress.volume = 0.35;
const collect = new Audio(new URL('./game/sounds/collect.mp3', import.meta.url));
collect.volume = 0.35;
const collectSpecial = new Audio(new URL('./game/sounds/collectspecial.mp3', import.meta.url));
collectSpecial.volume = 0.35;
const walk = new Audio(new URL('./game/sounds/walk.mp3', import.meta.url));
walk.volume = 0.35;
walk.loop = true;
const walkfast = new Audio(new URL('./game/sounds/walkfast.mp3', import.meta.url));
walkfast.volume = 0.35;
walkfast.loop = true;
const walkslow = new Audio(new URL('./game/sounds/walkslow.mp3', import.meta.url));
walkslow.volume = 0.35;
walkslow.loop = true;
// Elves catch Krampus, then the game-over sting plays once that finishes
const caughtSound = new Audio(new URL('./game/sounds/elves.mp3', import.meta.url));
caughtSound.volume = 0.35;
const gameOverSound = new Audio(new URL('./game/sounds/gameover.mp3', import.meta.url));
gameOverSound.volume = 0.35;
// Power-ups and hazards
const crossSound = new Audio(new URL('./game/sounds/cross.mp3', import.meta.url));
crossSound.volume = 0.35;
const cowbellSound = new Audio(new URL('./game/sounds/cowbell.mp3', import.meta.url));
cowbellSound.volume = 0.35;
const canesSound = new Audio(new URL('./game/sounds/canes.mp3', import.meta.url));
canesSound.volume = 0.35;
const ornamentSound = new Audio(new URL('./game/sounds/ornament.mp3', import.meta.url));
ornamentSound.volume = 0.35;
const jump = new Audio(new URL('./game/sounds/jump.mp3', import.meta.url));
jump.volume = 0.35;
const amber = new Audio(new URL('./game/sounds/amber.mp3', import.meta.url));
amber.volume = 0.75;
const sleighBellsSound = new Audio(new URL('./game/sounds/sleighbells.mp3', import.meta.url));
sleighBellsSound.volume = 0.2;
const batSound = new Audio(new URL('./game/sounds/bat.mp3', import.meta.url));
batSound.volume = 0.35;
const skullSound = new Audio(new URL('./game/sounds/skull.mp3', import.meta.url));
skullSound.volume = 0.35;
const naughtyListSound = new Audio(new URL('./game/sounds/naughtylist.mp3', import.meta.url));
naughtyListSound.volume = 0.35;

// Rewards with their own catch sound (everything else uses collect / collectSpecial)
const collectSounds = { 'bat': batSound, 'skull': skullSound, 'naughty-list': naughtyListSound };

// Restart a sound from the top (so quick repeat catches still play)
const playSound = (sound) => {
    sound.currentTime = 0;
    sound.play();
};

const random = (min, max, makeInt = true) => {
    const val = Math.random() * (max - min) + min;
    return (makeInt ? Math.floor(val) : val);
};

const areColliding = (iBB, gBB, fudge = 35) => {
    return (iBB.left + fudge < gBB.left + gBB.width &&
        iBB.left + iBB.width > gBB.left + fudge &&
        iBB.top + fudge < gBB.top + gBB.height &&
        iBB.height + iBB.top > gBB.top + fudge);
};

const getFibNum = (num) => {
    var x = 3;
    var y = 5;
    while (num >= x + y) {
        const temp = y;
        y = x + y;
        x = temp;
    }
    return y;
}

// Power-up lengths in milliseconds. (These used to count once per item on screen
// per frame, so a power-up's length depended on how busy the screen was.)
const walkBuffDuration = 10000;
const pointBuffDuration = 10000;
const untouchableBuffDuration = 8000;
const buffProbability = 0.2;
const speedBuffProbability = 0.65;
const doubleBuffProbability = 0.825; // remaining share drops the cowbell
const skyElfCount = 4;
const groundElfCount = 4;
const fallSpeed = { min: 1.5, max: 15 };
const hFallSpeed = { min: 1.5, max: 4 };
const itemDropWait = { min: 25, max: 175 };
const walkSpeeds = { reg: 2, fast: 1.2, slow: 8 };
const elfDropProbabilityThreshold = 50;
const baseElfDropProbability = 0.25;
const maxElfDropProbability = 0.95;
const elfDropWait = { min: 35, max: 200 };
const fibFloor = 50;

var sleigh, specialItemInterval, krampusBody, krampusCaught, krampusCaughtWidth, krampusLegs, krampusHitbox, krampusWidth, board, boardWidth, boardLeft, boardBottom, gameCountDown, walkInterval, gBB, currentWalkBuffDuration, currentPointBuffDuration;
var gBgB, currentUntouchableBuffDuration;
var items = [];
var currentItemDropWait = 0;
var currentElfDropWait = 0;
var maxItemDropWait = 0;
var maxElfDropWait = 0;
var elfDropProbability = baseElfDropProbability;
var snowStep = 0;
var maxSnowStep = 1;
var smStep = 0;
var maxSMStep = 5;
var walkStep = 0;
var maxWalkSteps = 2;
var walkReady = true;
var firstTime = true;
var gameReady = false;
var houseFrame = 0;
var houseFrameCount = 4;
var currentPointValue = 1;
var currentWalkSpeed = walkSpeeds.reg;
var currentWalkSound = walk;
var flipFrame = 0;
var animatingSleigh = true;
var sleighSpeed = 2;
var untouchable = false;
var sleighStarted = false; // Santa stays off the home screen until the first game starts
const playerInfo = {s: 0, hs: 0, gro: 0};

window.addEventListener('load', () => {
    sleigh = document.querySelector('.sleigh');
    sleighSpeed = 4;
    sleigh.style.width = '300px';
    setInterval(() => {
        flipFrame = (flipFrame == 1 ? 0 : 1);
        document.querySelector('.santa0').style.display = flipFrame == 0 ? 'block' : 'none';
        document.querySelector('.santa1').style.display = flipFrame == 1 ? 'block' : 'none';
    }, 250);
    krampusBody = document.querySelector('.krampus-body');
    krampusCaught = document.querySelector('.krampus-caught');
    krampusCaughtWidth = krampusCaught.getBoundingClientRect().width;
    krampusLegs = document.querySelector('.krampus-legs');
    krampusHitbox = document.querySelector('.krampus-hitbox');
    krampusWidth = krampusBody.getBoundingClientRect().width;
    board = document.querySelector('.game');
    boardBottom = board.getBoundingClientRect().bottom;
    boardWidth = board.getBoundingClientRect().width;
    boardLeft = board.getBoundingClientRect().left;
    gBgB = document.querySelector('.bg-forest');
    document.querySelector('#btn-play-hundo').addEventListener('click', () => { startCore(false, true); });
    document.querySelector('#btn-replay-hundo').addEventListener('click', () => { startCore(true, true); });
    document.querySelector('#btn-play').addEventListener('click', () => { startCore(); });
    document.querySelector('#btn-play-key').addEventListener('click', () => { startCore(); });
    document.querySelector('#btn-replay').addEventListener('click', () => { startCore(true, false); });
    document.querySelector('#btn-key').addEventListener('click', () => { showCard('.game-key'); });
    document.querySelector('#btn-key-back').addEventListener('click', () => { showCard('.game-start'); });
    document.querySelector('#btn-key-hud').addEventListener('click', openInGameKey);
    document.querySelector('#btn-key-close').addEventListener('click', closeInGameKey);
    // keep the space bar for jumping instead of re-pressing whichever button was clicked last
    document.querySelectorAll('.game button').forEach((b) => b.addEventListener('click', () => b.blur()));
    initUI();
    if(window.innerWidth <= 550) {
        krampusCaught.style.opacity = 1;
        krampusBody.style.opacity = 0;
        krampusLegs.style.opacity = 0;
        krampusHitbox.style.opacity = 0;
    }
});

const showCard = (selector) => {
    buttonPress.currentTime = 0;
    buttonPress.play();
    document.querySelector('.game-start').style.display = 'none';
    document.querySelector('.game-key').style.display = 'none';
    document.querySelector(selector).style.display = 'flex';
};

// In-game Key: pauses the game while it's open
var keyPaused = false;
const openInGameKey = () => {
    if (!gameReady || keyPaused) { return; }
    buttonPress.currentTime = 0;
    buttonPress.play();
    keyPaused = true;
    gameReady = false;
    walkReady = false;
    leftPressed = false;
    rightPressed = false;
    shouldStop = true;
    stopKrampusWalk();
    board.classList.remove('is-playing');
    const key = document.querySelector('.game-key');
    key.classList.add('is-in-game');
    key.style.display = 'flex';
};

const closeInGameKey = () => {
    if (!keyPaused) { return; }
    buttonPress.currentTime = 0;
    buttonPress.play();
    keyPaused = false;
    const key = document.querySelector('.game-key');
    key.style.display = 'none';
    key.classList.remove('is-in-game');
    lastTickTime = performance.now(); // don't count the paused time against power-ups
    walkReady = true;
    gameReady = true;
    board.classList.add('is-playing');
};

const startCore = (isRestart = false, isHundo = false) => {
    buttonPress.play();
    caughtSound.onended = null; // don't start the game-over sting once a new game is starting
    gameOverSound.pause();
    resetScore(isHundo); // show the starting score right away
        setTimeout(() => {
            if(isRestart){ handleGameRestart(isHundo); }
            else { handleGameStart(isHundo); }
    }, 600);
}

const animateSleigh = () => {
    const reverse = Math.random() < 0.5;
    const sW = sleigh.getBoundingClientRect().width;
    const yLoc1 = random(50, 250, true);
    const yLoc2 = random(50, 250, true);
    document.querySelector('.santa0').style.transform = `scaleX(${reverse ? -1 : 1})`;
    document.querySelector('.santa1').style.transform = `scaleX(${reverse ? -1 : 1})`;
    if (Math.random() < 0.3) { sleighBellsSound.play(); }
    gsap.fromTo(sleigh, { y: yLoc1 }, { y: yLoc2, duration: 0.35, yoyo: true, repeat: -1, ease: 'power1.inOut' });
    gsap.fromTo(sleigh, { x: (reverse ? document.documentElement.clientWidth : -sW) }, {
        x: (reverse ? -sW : document.documentElement.clientWidth), duration: sleighSpeed, ease: 'linear', onComplete: () => {
            const r = random(750, 3000, true);
            if (animatingSleigh) { window.setTimeout(animateSleigh, r); }
        }
    });
}

const initUI = () => {
    getScoresFromStorage();
    updateUIScores();
    initHundoButtons();
    window.requestAnimationFrame(tick);
};

const getScoresFromStorage = () => {
    if(localStorage.getItem('fnsz-k2-hs') === null) {
        localStorage.setItem('fnsz-k2-hs', 0);
        localStorage.setItem('fnsz-k2-gro', 0);
    }
    playerInfo.s = 0;
    playerInfo.hs = parseInt(localStorage.getItem('fnsz-k2-hs'));
    playerInfo.gro = parseInt(localStorage.getItem('fnsz-k2-gro'));
}

const updateStorageScores = () => {
    localStorage.setItem('fnsz-k2-hs', playerInfo.hs);
    localStorage.setItem('fnsz-k2-gro', playerInfo.gro);
}

const updateInGameScores = (s) => {
    playerInfo.s += s;
    if(playerInfo.s > playerInfo.hs) { playerInfo.hs = playerInfo.s; }
}

const updateUIScores = () => {
    document.getElementById('score-ui').innerHTML = playerInfo.s;
    document.getElementById('high-ui').innerHTML = playerInfo.hs;
    document.getElementById('gro-ui').innerHTML = playerInfo.gro;
}

window.addEventListener('resize', () => {
    if (!board) { return; }
    boardBottom = board.getBoundingClientRect().bottom;
    boardWidth = board.getBoundingClientRect().width;
    boardLeft = board.getBoundingClientRect().left;
});

const initHundoButtons = () => {
    if (playerInfo.hs >= fibFloor) {
        const fibNum = getFibNum(playerInfo.hs);
        document.querySelector('#btn-play-hundo').style.display = 'inline';
        document.querySelector('#btn-play-hundo-val').innerHTML = fibNum;
        document.querySelector('#btn-replay-hundo').style.display = 'inline';
        document.querySelector('#btn-replay-hundo-val').innerHTML = fibNum;
    }
    else {
        document.querySelector('#btn-play-hundo').style.display = 'none';
        document.querySelector('#btn-replay-hundo').style.display = 'none';
    }
}

var leftPressed = false;
var rightPressed = false;
var shouldGoLeft = false;
var shouldGoRight = false;
var shouldStop = false;
var jumping = false;
var anim, animLeg, animBag;
window.addEventListener('keydown', (e) => {
    if (keyPaused) {
        if (e.key == 'Escape') { closeInGameKey(); }
        return;
    }
    if (!krampusBody) { return; }
    if (!walkReady) { return; }
    if ((e.key == " " || e.key == "ArrowUp") && !jumping) { goAheadAndJump(); }
    if (e.key != 'ArrowRight' && e.key != 'ArrowLeft') { return; }
    if (e.key == 'ArrowRight') {
        if (!rightPressed) {
            shouldGoRight = true;
            document.querySelector('.body-left').style.opacity = 0;
            document.querySelector('.body-right').style.opacity = 1;
            document.querySelector('.body-center').style.opacity = 0;
            stopKrampusWalk();
            walkKrampus();
        }
        rightPressed = true;
    }
    else if (e.key == 'ArrowLeft') {
        if (!leftPressed) {
            shouldGoLeft = true;
            document.querySelector('.body-left').style.opacity = 1;
            document.querySelector('.body-right').style.opacity = 0;
            document.querySelector('.body-center').style.opacity = 0;
            stopKrampusWalk();
            walkKrampus();
        }
        leftPressed = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (!krampusBody) { return; }
    if (e.key == 'ArrowRight') {
        rightPressed = false;
        if (!leftPressed) { shouldStop = true; }
        else {
            shouldGoLeft = true;
            document.querySelector('.body-left').style.opacity = 1;
            document.querySelector('.body-right').style.opacity = 0;
            document.querySelector('.body-center').style.opacity = 0;
        }
    }
    else if (e.key == 'ArrowLeft') {
        leftPressed = false;
        if (!rightPressed) { shouldStop = true; }
        else {
            shouldGoRight = true;
            document.querySelector('.body-left').style.opacity = 0;
            document.querySelector('.body-right').style.opacity = 1;
            document.querySelector('.body-center').style.opacity = 0;
        }
    }
    if (!rightPressed && !leftPressed) {
        shouldStop = true;
        document.querySelector('.body-left').style.opacity = 0;
        document.querySelector('.body-right').style.opacity = 0;
        document.querySelector('.body-center').style.opacity = 1;
        stopKrampusWalk();
    }
});

var amberAnim;
const handleAmber = () => {
    amber.play();
    gsap.to(document.querySelector('.amber'), { opacity: 1, duration: 0.25 });
    amberAnim = gsap.to(document.querySelector('.amber-1'), { opacity: 0, duration: 0.75, repeat: -1, yoyo: true });
    setTimeout(() => {
        amberAnim.kill();
        gsap.to(document.querySelector('.amber'), { opacity: 0, duration: 0.25 });
    }, 5500);
}

// Sets the score for a new game: 0, or the Fibonacci start ("Play From" / "Try From")
const resetScore = (isHundo = false) => {
    playerInfo.s = isHundo ? getFibNum(playerInfo.hs) : 0;
    updateUIScores();
};

const updateScore = (isSpecial = false, points = 1) => {
    const gained = currentPointValue * points * (isSpecial ? 5 : 1);
    updateInGameScores(gained);
    if (playerInfo.s == 311) { handleAmber(); }
    if (elfDropProbability < maxElfDropProbability) {
        const floorVal = Math.floor(playerInfo.s / elfDropProbabilityThreshold) - 1;
        const probMod = floorVal / 10;
        elfDropProbability = Math.min(Math.max(baseElfDropProbability, baseElfDropProbability + probMod), maxElfDropProbability);
    }
    updateUIScores();
    return gained;
}

// Which sprite plays which role. Swap names here to reassign art; each
// sprite's size and image live in holiday.css (.sprite-*).
// Points match the Key card. Glowing collectibles are worth 5x these.
const collectiblePoints = { 'coal': 1, 'stick': 1, 'skull': 1, 'bat': 1, 'morning-star': 5, 'naughty-list': 10 };
const collectibleSprites = Object.keys(collectiblePoints);
// Power-ups (cross, cowbell) and hazards (canes, ornament)
const powerupSprites = { double: 'cross', untouchable: 'cowbell', fast: 'cane-green', slow: 'cane-red', reverse: 'ornament' };
const glowingProbability = 0.25; // glowing collectibles are worth 5x
const glowingPowerups = ['double', 'untouchable']; // cross and cowbell always flash

const addGlow = (item) => {
    const glow = document.createElement('div');
    glow.className = 'item-glow';
    item.appendChild(glow);
};

const makeItem = (sprite, kind, extraClasses = []) => {
    const el = document.createElement('div');
    el.classList.add('item', `sprite-${sprite}`, ...extraClasses);
    el.dataset.kind = kind;
    el.dataset.sprite = sprite;
    return el;
};

const handleShouldDropItem = () => {
    if (Math.random() < 0.98) {
        const sprite = collectibleSprites[random(0, collectibleSprites.length)];
        const item = makeItem(sprite, 'collectible');
        item.dataset.points = collectiblePoints[sprite];
        if (Math.random() < glowingProbability) {
            item.dataset.glowing = '';
            addGlow(item);
        }
        dropItem(item);
    }
    handleShouldDropPowerup();
};

const handleShouldDropSkyElf = () => {
    if (Math.random() < elfDropProbability) {
        dropItem(makeItem(`elf-sky${random(0, skyElfCount)}`, 'elf', ['elf', 'has-alt']));
    }
};

const handleShouldRunGroundElf = () => {
    if (Math.random() < elfDropProbability) {
        const elf = random(0, groundElfCount);
        const item = makeItem(`elf-run${elf}`, 'elf', ['elf', 'elf-ground', 'has-alt']);
        // elves 2 and 3 are drawn looking left; 0 and 1 look right
        if (elf >= 2) { item.dataset.facesLeft = ''; }
        dropItem(item, true);
    }
};

const handleShouldDropPowerup = () => {
    if (Math.random() >= buffProbability) { return; }
    var power;
    if (Math.random() < speedBuffProbability) {
        power = ['fast', 'slow', 'reverse'][random(0, 3)];
    }
    else if (Math.random() < doubleBuffProbability) {
        if (currentPointValue != 1) { return; }
        power = 'double';
    }
    else {
        if (untouchable) { return; }
        power = 'untouchable';
    }
    const item = makeItem(powerupSprites[power], 'powerup');
    item.dataset.power = power;
    if (glowingPowerups.includes(power)) { addGlow(item); }
    dropItem(item);
};

const dropItem = (item, horizontal = false) => {
    board.appendChild(item);
    const { width: itemWidth, height: itemHeight } = item.getBoundingClientRect();
    const reverse = Math.random() < 0.5;
    if (horizontal) {
        item.style.left = reverse ? `${boardWidth}px` : `${-itemWidth}px`;
        // mirror the sprite so the elf's eyes face the way it's running
        if (reverse !== ('facesLeft' in item.dataset)) { item.classList.add('flip'); }
    }
    else {
        item.style.top = `-${itemHeight}px`;
        item.style.left = `${random(-itemWidth * 0.5, boardWidth - (itemWidth * 0.5))}px`;
    }
    // Elves keep the original forgiving 35px hitbox fudge; small items scale it down so they can still be caught
    const fudge = item.dataset.kind == 'elf' ? 35 : Math.min(35, Math.min(itemWidth, itemHeight) * 0.25);
    items.push({ htmlItem: item, width: itemWidth, height: itemHeight, fudge: fudge, fallSpeed: (horizontal ? random(hFallSpeed.min, hFallSpeed.max) : random(fallSpeed.min, fallSpeed.max)), h: horizontal, r: reverse });
};

// Floating "+N" / power-up label where an item was caught. Rises and fades out.
const showPopup = (itemEl, text, isBonus = false) => {
    const r = itemEl.getBoundingClientRect();
    const b = board.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = isBonus ? 'score-popup is-bonus' : 'score-popup';
    pop.textContent = text;
    pop.style.left = `${r.left - b.left + (r.width / 2)}px`;
    pop.style.top = `${r.top - b.top}px`;
    board.appendChild(pop);
    gsap.fromTo(pop, { xPercent: -50, yPercent: -100, y: 0, opacity: 1, scale: 0.7 }, { y: -50, scale: 1, duration: 0.25, ease: 'back.out(2)' });
    gsap.to(pop, { opacity: 0, duration: 0.45, delay: 0.5, ease: 'power1.in', onComplete: () => pop.remove() });
};

const removeItem = (p) => {
    p.htmlItem.remove();
    const index = items.indexOf(p);
    if (index > -1) {
        items.splice(index, 1);
    }
};

const handleGameOver = () => {
    playerInfo.gro++;
    updateStorageScores();
    updateUIScores();
    initHundoButtons(); // the high score may have changed this game
    const krampusLeft = krampusBody.getBoundingClientRect().left - boardLeft;
    clearBuffs();
    clearUntouchable();
    playSound(caughtSound);
    caughtSound.onended = () => {
        // only if the player is still on the game-over card
        if (document.querySelector('.game-over').style.display == 'flex') { playSound(gameOverSound); }
    };
    krampusCaught.style.opacity = 1;
    krampusBody.style.opacity = 0;
    krampusLegs.style.opacity = 0;
    krampusHitbox.style.opacity = 0;
    krampusCaught.style.left = `${krampusLeft + ((krampusWidth - krampusCaughtWidth) / 2)}px`;
    document.querySelector('#point-buff').style.opacity = 0;
    document.querySelector('#walk-buff').style.opacity = 0;
    gameReady = false;
    walkReady = false;
    currentPointValue = 1;
    currentWalkSpeed = walkSpeeds.reg;
    currentWalkSound.pause();
    currentWalkSound = walk;
    document.querySelector('.game-over').style.display = 'flex';
    items.forEach((p) => {
        p.htmlItem.remove();
    });
    items = [];
    window.clearInterval(specialItemInterval);
    specialItemInterval = null;
    board.classList.remove('flash', 'is-playing');
};

const handleGameStart = (isHundo = false) => {
    firstTime = false;
    document.querySelector('.game-start').style.display = 'none';
    document.querySelector('.game-key').style.display = 'none';
    document.querySelector('.game-countdown').style.display = 'flex';
    if (isHundo) { initForHundoStart(); }
    runCountDown();
};

const handleGameRestart = (isHundo = false) => {
    gameOverSound.pause();
    krampusCaught.style.opacity = 0;
    krampusBody.style.opacity = 1;
    krampusLegs.style.opacity = 1;
    krampusHitbox.style.opacity = 1;
    currentItemDropWait = maxItemDropWait;
    currentElfDropWait = maxElfDropWait;
    elfDropProbability = baseElfDropProbability;
    walkReady = true;
    document.querySelector('.game-over').style.display = 'none';
    document.querySelector('.game-countdown').style.display = 'flex';
    if (isHundo) { initForHundoStart(); }
    runCountDown();
};

const runCountDown = () => {
    if (!sleighStarted) {
        sleighStarted = true;
        sleigh.style.visibility = 'visible';
        animateSleigh();
    }
    var count = 3;
    document.querySelector('#countdown').innerHTML = count;
    countDownSound.play();
    gameCountDown = setInterval(() => {
        if (count == 1) {
            gameReady = true;
            board.classList.add('is-playing');
            document.querySelector('.game-countdown').style.display = 'none';
            clearInterval(gameCountDown);
            // one shared beat flashes glowing items and steps two-frame sprites
            specialItemInterval = window.setInterval(() => { board.classList.toggle('flash'); }, 100);
        }
        else {
            count--;
            document.querySelector('#countdown').innerHTML = count;
            countDownSound.play();
        }
    }, 750);
};

const initForHundoStart = () => {
    const floorVal = Math.floor(getFibNum(playerInfo.hs) / elfDropProbabilityThreshold) - 1;
    const probMod = floorVal / 10;
    elfDropProbability = Math.min(Math.max(baseElfDropProbability, baseElfDropProbability + probMod), maxElfDropProbability);
};

const goAheadAndJump = () => {
    jumping = true;
    jump.play();
    currentWalkSound.pause();
    gsap.fromTo(document.querySelector('.krampus'), { y: 0 }, {
        y: -330, duration: 0.15, ease: 'power1.easeOut', onComplete: () => {
            gsap.fromTo(document.querySelector('.krampus'), { y: -330 }, {
                y: 0, duration: 0.5, ease: 'power1.easeOut', onComplete: () => {
                    jumping = false;
                    if (walkInterval) { currentWalkSound.play(); }
                }
            });
        }
    });
}

var noggedUp = false; // arrow keys reversed (wooden cross)

// Time to walk to each edge at the current speed (keeps reversed walking at normal speed)
const walkDurationLeft = () => currentWalkSpeed * ((gBB.left + krampusWidth - boardLeft) / (boardWidth));
const walkDurationRight = () => currentWalkSpeed * (1 - ((gBB.left - boardLeft) / (boardWidth)));
var walkBuffActive = false;

// Re-aim a walk that's already in progress so a new speed/direction applies right away
const refreshWalk = () => {
    if (rightPressed) { shouldGoRight = true; }
    else if (leftPressed) { shouldGoLeft = true; }
};
var lastTickTime = performance.now();
const tick = () => {
    const now = performance.now();
    const frameMs = Math.min(now - lastTickTime, 100); // cap so a backgrounded tab doesn't burn a power-up at once
    lastTickTime = now;
    if (krampusBody) { gBB = krampusHitbox.getBoundingClientRect(); }
    if (shouldStop) {
        if (anim) {
            anim.kill();
            animLeg.kill();
            animBag.kill();
        }
        shouldStop = false;
        console.log
    }
    else if (shouldGoLeft) {
        if (anim) {
            anim.kill();
            animLeg.kill();
            animBag.kill();
        }

        const dur = noggedUp ? walkDurationRight() : walkDurationLeft();
        if (noggedUp) {
            anim = gsap.to(krampusBody, { x: boardWidth - krampusWidth, duration: dur });
            animLeg = gsap.to(krampusLegs, { x: boardWidth - krampusWidth, duration: dur });
            animBag = gsap.to(krampusHitbox, { x: boardWidth - krampusWidth, duration: dur });
        }
        else {
            anim = gsap.to(krampusBody, { x: 0, duration: dur });
            animLeg = gsap.to(krampusLegs, { x: 0, duration: dur });
            animBag = gsap.to(krampusHitbox, { x: 0, duration: dur });
        }
        shouldGoLeft = false;
    }
    else if (shouldGoRight) {
        if (anim) {
            anim.kill();
            animLeg.kill();
            animBag.kill();
        }
        const dur = noggedUp ? walkDurationLeft() : walkDurationRight();
        if (noggedUp) {
            anim = gsap.to(krampusBody, { x: 0, duration: dur });
            animLeg = gsap.to(krampusLegs, { x: 0, duration: dur });
            animBag = gsap.to(krampusHitbox, { x: 0, duration: dur });
        }
        else {
            anim = gsap.to(krampusBody, { x: boardWidth - krampusWidth, duration: dur });
            animLeg = gsap.to(krampusLegs, { x: boardWidth - krampusWidth, duration: dur });
            animBag = gsap.to(krampusHitbox, { x: boardWidth - krampusWidth, duration: dur });
        }
        shouldGoRight = false;
    }
    if (gameReady) {
        items.forEach((p) => {
            const cLoc = p.h ? parseFloat(window.getComputedStyle(p.htmlItem, null).getPropertyValue('left').replace('px', '')) : parseFloat(window.getComputedStyle(p.htmlItem, null).getPropertyValue('top').replace('px', ''));
            if (p.h) {
                p.htmlItem.style.left = p.r ? `${cLoc - p.fallSpeed}px` : `${cLoc + p.fallSpeed}px`;
            }
            else {
                p.htmlItem.style.top = `${cLoc + p.fallSpeed}px`;
            }
            const power = p.htmlItem.dataset.power;
            if (areColliding(p.htmlItem.getBoundingClientRect(), gBB, p.fudge)) {
                if (p.htmlItem.dataset.kind == 'elf') {
                    // the cowbell makes Krampus untouchable: elves pass right through him
                    if (untouchable) { return; }
                    handleGameOver();
                }
                else if (power == 'untouchable') {
                    playSound(cowbellSound);
                    untouchable = true;
                    currentUntouchableBuffDuration = 0;
                    document.querySelector('.krampus').classList.add('untouchable');
                    document.querySelector('#untouchable-buff').style.opacity = 1;
                    showPopup(p.htmlItem, 'Untouchable!', true);
                }
                else if (power == 'double') {
                    playSound(crossSound);
                    currentPointValue = 2;
                    currentPointBuffDuration = 0;
                    document.querySelector('#point-buff').style.opacity = 1;
                    showPopup(p.htmlItem, 'Double Points!', true);
                }
                else if (power == 'fast') {
                    noggedUp = false;
                    walkBuffActive = true;
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.fast;
                    playSound(canesSound);
                    currentWalkSound = walkfast;
                    walk.pause();
                    walkslow.pause();
                    currentWalkSound.currentTime = 0;
                    if (!jumping) { currentWalkSound.play(); }
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Speed Up!';
                    showPopup(p.htmlItem, 'Speed Up!');
                    refreshWalk();
                }
                else if (power == 'slow') {
                    noggedUp = false;
                    walkBuffActive = true;
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.slow;
                    playSound(canesSound);
                    walk.pause();
                    walkfast.pause();
                    currentWalkSound = walkslow;
                    currentWalkSound.currentTime = 0;
                    if (!jumping) { currentWalkSound.play(); }
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Slowed Down!';
                    showPopup(p.htmlItem, 'Slowed Down!');
                    refreshWalk();
                }
                else if (power == 'reverse') {
                    noggedUp = true;
                    walkBuffActive = true;
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.reg;
                    playSound(ornamentSound);
                    walkfast.pause();
                    walkslow.pause();
                    if (currentWalkSound != walk) {
                        currentWalkSound = walk;
                        currentWalkSound.currentTime = 0;
                        if (!jumping && walkInterval) { currentWalkSound.play(); }
                    }
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Keys Reversed!';
                    showPopup(p.htmlItem, 'Keys Reversed!');
                    refreshWalk();
                }
                else {
                    const sp = 'glowing' in p.htmlItem.dataset;
                    const gained = updateScore(sp, parseInt(p.htmlItem.dataset.points));
                    // red and bigger when glowing (5x) or Double Points made it worth more
                    showPopup(p.htmlItem, `+${gained}`, sp || currentPointValue > 1);
                    const sound = collectSounds[p.htmlItem.dataset.sprite] || (sp ? collectSpecial : collect);
                    playSound(sound);
                }
                removeItem(p);
            }
            else if ((!p.h && cLoc + p.fallSpeed > boardBottom) || (p.h && !p.r && cLoc + p.fallSpeed > boardWidth) || (p.h && p.r && cLoc + p.fallSpeed < -p.width)) {
                removeItem(p);
            }
        });
        // power-up timers tick once per frame
        if (currentPointValue != 1) {
            currentPointBuffDuration += frameMs;
            document.querySelector('#point-buff-duration').style.width = `${64 * (1 - (currentPointBuffDuration / pointBuffDuration))}px`;
            if (currentPointBuffDuration >= pointBuffDuration) {
                document.querySelector('#point-buff').style.opacity = 0;
                currentPointValue = 1;
            }
        }
        if (untouchable) {
            currentUntouchableBuffDuration += frameMs;
            document.querySelector('#untouchable-buff-duration').style.width = `${64 * (1 - (currentUntouchableBuffDuration / untouchableBuffDuration))}px`;
            if (currentUntouchableBuffDuration >= untouchableBuffDuration) { clearUntouchable(); }
        }
        if (walkBuffActive) {
            currentWalkBuffDuration += frameMs;
            document.querySelector('#walk-buff-duration').style.width = `${64 * (1 - (currentWalkBuffDuration / walkBuffDuration))}px`;
            if (currentWalkBuffDuration >= walkBuffDuration) {
                clearBuffs();
                refreshWalk();
                if (rightPressed || leftPressed) {
                    currentWalkSound.currentTime = 0;
                    if (!jumping) { currentWalkSound.play(); }
                }
            }
        }
        if (currentItemDropWait == maxItemDropWait) {
            handleShouldDropItem();
            currentItemDropWait = 0;
            maxItemDropWait = random(itemDropWait.min, itemDropWait.max)
        }
        else {
            currentItemDropWait++;
        }
        if (currentElfDropWait == maxElfDropWait) {
            if (Math.random() < 0.5) { handleShouldDropSkyElf(); }
            else { handleShouldRunGroundElf(); }
            currentElfDropWait = 0;
            maxElfDropWait = random(elfDropWait.min, elfDropWait.max)
        }
        else {
            currentElfDropWait++;
        }
    }
    animateParallax();
    window.requestAnimationFrame(tick);
};

const clearUntouchable = () => {
    untouchable = false;
    document.querySelector('.krampus').classList.remove('untouchable');
    document.querySelector('#untouchable-buff').style.opacity = 0;
};

const clearBuffs = () => {
    noggedUp = false;
    walkBuffActive = false;
    document.querySelector('#walk-buff').style.opacity = 0;
    currentWalkSpeed = walkSpeeds.reg;
    walkfast.pause();
    walkslow.pause();
    currentWalkSound = walk;
}

const walkKrampus = () => {
    walk.pause();
    walkfast.pause();
    walkslow.pause();
    currentWalkSound.currentTime = 0;
    if (!jumping) { currentWalkSound.play(); }
    walkInterval = setInterval(() => {
        var lastWalkStep = walkStep;
        if (walkStep >= maxWalkSteps) { walkStep = 0; }
        else { walkStep++; }
        document.querySelector(`.legs${lastWalkStep}`).style.opacity = 0;
        document.querySelector(`.legs${walkStep}`).style.opacity = 1;
    }, 18 * currentWalkSpeed);
};

const stopKrampusWalk = () => {
    currentWalkSound.pause();
    clearInterval(walkInterval);
    walkInterval = null;
    setTimeout(() => {
        for (var i = 0; i <= maxWalkSteps; i++) {
            document.querySelector(`.legs${i}`).style.opacity = (i == 0 ? 1 : 0);
        }
    }, 40);
}

const animateParallax = () => {
    const offset = krampusBody.getBoundingClientRect().left / boardWidth;
    gBgB.style.backgroundPosition = `${(0.5 + (offset * 0.1)) * 100}% 100%`;
}