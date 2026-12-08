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
const smoosh = new Audio(new URL('./game/sounds/end.mp3', import.meta.url));
smoosh.volume = 0.35;
const doublepoints = new Audio(new URL('./game/sounds/doublepoints.mp3', import.meta.url));
doublepoints.volume = 0.35;
const speedup = new Audio(new URL('./game/sounds/speedup.mp3', import.meta.url));
speedup.volume = 0.35;
const speeddown = new Audio(new URL('./game/sounds/speeddown.mp3', import.meta.url));
speeddown.volume = 0.5;
const jump = new Audio(new URL('./game/sounds/jump.mp3', import.meta.url));
jump.volume = 0.45;
const amber = new Audio(new URL('./game/sounds/amber.mp3', import.meta.url));
amber.volume = 0.75;
const sleighBellsSound = new Audio(new URL('./game/sounds/sleighbells.mp3', import.meta.url));
sleighBellsSound.volume = 0.2;

const random = (min, max, makeInt = true) => {
    const val = Math.random() * (max - min) + min;
    return (makeInt ? Math.floor(val) : val);
};

const areColliding = (iBB, gBB) => {
    const fudge = 35;
    return (iBB.left + fudge < gBB.left + gBB.width &&
        iBB.left + iBB.width > gBB.left + fudge &&
        iBB.top + fudge < gBB.top + gBB.height &&
        iBB.height + iBB.top > gBB.top + fudge);
};

const getFibNum = (num) => {
    var x = 3;
    var y = 5;
    while (num > x + y) {
        const temp = y;
        y = x + y;
        x = temp;
    }
    return y;
}

const walkBuffDuration = 2300;
const pointBuffDuration = 2000;
const untouchableBuffDuration = 2000;
const buffProbability = 0.2;
const speedBuffProbability = 0.65;
const doubleBuffProbability = 0.825; // remaining share drops the pentagram
const presentTypeCount = 5; // branch, cowbell, spiky ball
const skyElfCount = 4;
const groundElfCount = 4;
const fallSpeed = { min: 1.5, max: 15 };
const hFallSpeed = { min: 1.5, max: 4 };
const itemDropWait = { min: 25, max: 175 };
const walkSpeeds = { reg: 2, fast: 1.2, slow: 8 };
const reindeerDropProbabilityThreshold = 50;
const baseReindeerDropProbability = 0.25;
const maxReindeerDropProbability = 0.95;
const treeDropWait = { min: 35, max: 200 };
const fibFloor = 50;

var sleigh, specialItemInterval, grandma, grandmaSmoosh, grandmaSmooshWidth, grandmaLegs, grandmaBag, grandmaWidth, board, boardWidth, boardLeft, boardBottom, gameCountDown, walkInterval, gBB, currentWalkBuffDuration, currentPointBuffDuration;
var gBgB, currentUntouchableBuffDuration;
var items = [];
var currentItemDropWait = 0;
var currentTreeDropWait = 0;
var maxItemDropWait = 0;
var maxTreeDropWait = 0;
var reindeerDropProbability = baseReindeerDropProbability;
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
var isHundoStart = false;
var flipFrame = 0;
var flipPressie = 0;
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
    grandma = document.querySelector('.grandma');
    grandmaSmoosh = document.querySelector('.grandmas');
    grandmaSmooshWidth = grandmaSmoosh.getBoundingClientRect().width;
    grandmaLegs = document.querySelector('.grandma-legs');
    grandmaBag = document.querySelector('.grandma-bag');
    grandmaWidth = grandma.getBoundingClientRect().width;
    board = document.querySelector('.grandma-game');
    boardBottom = board.getBoundingClientRect().bottom;
    boardWidth = board.getBoundingClientRect().width;
    boardLeft = board.getBoundingClientRect().left;
    gBgB = document.querySelector('.g-bg-b');
    document.querySelector('#btn-play-hundo').addEventListener('click', () => { startCore(false, true); });
    document.querySelector('#btn-replay-hundo').addEventListener('click', () => { startCore(true, true); });
    document.querySelector('#btn-play').addEventListener('click', () => { startCore(); });
    document.querySelector('#btn-play-how-to').addEventListener('click', () => { startCore(); });
    document.querySelector('#btn-replay').addEventListener('click', () => { startCore(true, false); });
    document.querySelector('#btn-how-to').addEventListener('click', () => { showCard('.game-how-to'); });
    document.querySelector('#btn-next').addEventListener('click', () => { showCard('.game-start'); });
    initUI();
    if(window.innerWidth <= 550) {
        grandmaSmoosh.style.opacity = 1;
        grandma.style.opacity = 0;
        grandmaLegs.style.opacity = 0;
        grandmaBag.style.opacity = 0;
    }
});

const showCard = (selector) => {
    buttonPress.currentTime = 0;
    buttonPress.play();
    document.querySelector('.game-start').style.display = 'none';
    document.querySelector('.game-how-to').style.display = 'none';
    document.querySelector(selector).style.display = 'flex';
};

const startCore = (isRestart = false, isHundo = false) => {
    buttonPress.play();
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
    window.requestAnimationFrame(grandmaTick);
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
    if (!grandma) { return; }
    if (!walkReady) { return; }
    if ((e.key == " " || e.key == "ArrowUp") && !jumping) { goAheadAndJump(); }
    if (e.key != 'ArrowRight' && e.key != 'ArrowLeft') { return; }
    if (e.key == 'ArrowRight') {
        if (!rightPressed) {
            shouldGoRight = true;
            document.querySelector('.grandmal').style.opacity = 0;
            document.querySelector('.grandmar').style.opacity = 1;
            document.querySelector('.grandmac').style.opacity = 0;
            stopGrandmaWalk();
            walkGrandma();
        }
        rightPressed = true;
    }
    else if (e.key == 'ArrowLeft') {
        if (!leftPressed) {
            shouldGoLeft = true;
            document.querySelector('.grandmal').style.opacity = 1;
            document.querySelector('.grandmar').style.opacity = 0;
            document.querySelector('.grandmac').style.opacity = 0;
            stopGrandmaWalk();
            walkGrandma();
        }
        leftPressed = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (!grandma) { return; }
    if (e.key == 'ArrowRight') {
        rightPressed = false;
        if (!leftPressed) { shouldStop = true; }
        else {
            shouldGoLeft = true;
            document.querySelector('.grandmal').style.opacity = 1;
            document.querySelector('.grandmar').style.opacity = 0;
            document.querySelector('.grandmac').style.opacity = 0;
        }
    }
    else if (e.key == 'ArrowLeft') {
        leftPressed = false;
        if (!rightPressed) { shouldStop = true; }
        else {
            shouldGoRight = true;
            document.querySelector('.grandmal').style.opacity = 0;
            document.querySelector('.grandmar').style.opacity = 1;
            document.querySelector('.grandmac').style.opacity = 0;
        }
    }
    if (!rightPressed && !leftPressed) {
        shouldStop = true;
        document.querySelector('.grandmal').style.opacity = 0;
        document.querySelector('.grandmar').style.opacity = 0;
        document.querySelector('.grandmac').style.opacity = 1;
        stopGrandmaWalk();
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

const updateScore = (isReset = false, isSpecial = false) => {
    if (isReset) { updateInGameScores(isHundoStart ? getFibNum(playerInfo.hs) : 0); }
    else {
        updateInGameScores(currentPointValue * (isSpecial ? 5 : 1));
        if (playerInfo.s == 311) { handleAmber(); }
        if (reindeerDropProbability < maxReindeerDropProbability) {
            const floorVal = Math.floor(playerInfo.s / reindeerDropProbabilityThreshold) - 1;
            const probMod = floorVal / 10;
            reindeerDropProbability = Math.min(Math.max(baseReindeerDropProbability, baseReindeerDropProbability + probMod), maxReindeerDropProbability);
        }
    }
    updateUIScores();
}

const handleShouldDropItem = () => {
    if (Math.random() < 0.98) {
        const item = document.createElement('div');
        item.id = 'item' + items.length;
        item.classList.add('pressie');
        const pType = random(0, presentTypeCount);
        if (Math.random() < 0.25) {
            item.classList.add('special-pressie');
            var p = document.createElement('div');
            p.classList.add(`p${pType}`);
            item.appendChild(p);
            p = document.createElement('div');
            p.classList.add(`p${pType}-glow`);
            item.appendChild(p);
        }
        else {
            item.classList.add(`p${pType}`);
        }
        dropItem(item);
    }
    handleShouldDropSpecialItem();
};

var reindeerFrame = 0;
const handleShouldDropReindeer = () => {
    if (Math.random() < reindeerDropProbability) {
        const item = document.createElement('div');
        item.classList.add('reindeer', `elf-sky${random(0, skyElfCount)}`);
        const rd = document.createElement('div');
        rd.classList.add('reindeer-frame');
        item.appendChild(rd);
        item.id = 'item' + items.length;
        dropItem(item);
    }
}

const handleShouldRunReindeer = () => {
    if (Math.random() < reindeerDropProbability) {
        const item = document.createElement('div');
        const elf = random(0, groundElfCount);
        item.classList.add('reindeer-r', `elf-run${elf}`);
        // elves 2 and 3 are drawn looking left; 0 and 1 look right
        if (elf >= 2) { item.classList.add('faces-left'); }
        var rd = document.createElement('div');
        rd.classList.add('reindeer-r0');
        item.appendChild(rd);
        rd = document.createElement('div');
        rd.classList.add('reindeer-r1');
        item.appendChild(rd);
        item.id = 'item' + items.length;
        dropItem(item, true);
    }
}

const handleShouldDropSpecialItem = () => {
    if (Math.random() < buffProbability) {
        const item = document.createElement('div');
        item.classList.add('buff-item');
        if (Math.random() < speedBuffProbability) {
            const walkBuffRoll = Math.random();
            if (walkBuffRoll < 1 / 3) {
                item.classList.add('buff-fast');
            }
            else if (walkBuffRoll < 2 / 3) {
                item.classList.add('buff-slow');
            }
            else {
                item.classList.add('buff-reverse');
            }
            dropItem(item);
        }
        else if (Math.random() < doubleBuffProbability) {
            if (currentPointValue != 1) { return; }
            item.classList.add('buff-double');
            dropItem(item);
        }
        else {
            if (untouchable) { return; }
            item.classList.add('buff-untouchable');
            var pf = document.createElement('div');
            pf.classList.add('buff-untouchable0');
            item.appendChild(pf);
            pf = document.createElement('div');
            pf.classList.add('buff-untouchable1');
            item.appendChild(pf);
            dropItem(item);
        }
    }
};

const dropItem = (item, horizontal = false) => {
    board.appendChild(item);
    const itemWidth = parseFloat(window.getComputedStyle(item, null).getPropertyValue('width').replace('px', ''));
    const itemHeight = parseFloat(window.getComputedStyle(item, null).getPropertyValue('height').replace('px', ''));
    const reverse = Math.random() < 0.5;
    if (horizontal) {
        // keep the scaled sprite's feet on the ground
        const itemScale = new DOMMatrixReadOnly(window.getComputedStyle(item, null).transform).a;
        item.style.bottom = `-${itemHeight * (1 - itemScale)}px`;
        item.style.left = reverse ? `${boardWidth}px` : `${-itemWidth}px`;
        // mirror the sprite so the elf's eyes face the way it's running
        if (reverse !== item.classList.contains('faces-left')) {
            item.children[0].style.transform = 'scaleX(-1)';
            item.children[1].style.transform = 'scaleX(-1)';
        }
    }
    else {
        item.style.top = `-${itemHeight}px`;
        item.style.left = `${random(-itemWidth * 0.5, boardWidth - (itemWidth * 0.5) + boardLeft)}px`;
    }
    items[items.length] = { htmlItem: item, width: itemWidth, height: itemHeight, fallSpeed: (horizontal ? random(hFallSpeed.min, hFallSpeed.max) : random(fallSpeed.min, fallSpeed.max)), h: horizontal, r: reverse };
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
    const krampusLeft = grandma.getBoundingClientRect().left - boardLeft;
    clearBuffs();
    clearUntouchable();
    smoosh.play();
    grandmaSmoosh.style.opacity = 1;
    grandma.style.opacity = 0;
    grandmaLegs.style.opacity = 0;
    grandmaBag.style.opacity = 0;
    grandmaSmoosh.style.left = `${krampusLeft + ((grandmaWidth - grandmaSmooshWidth) / 2)}px`;
    document.querySelector('#point-buff').style.opacity = 0;
    document.querySelector('#walk-buff').style.opacity = 0;
    isHundoStart = false;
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
};

const handleGameStart = (isHundo = false) => {
    firstTime = false;
    document.querySelector('.game-start').style.display = 'none';
    document.querySelector('.game-how-to').style.display = 'none';
    document.querySelector('.game-countdown').style.display = 'flex';
    if (isHundo) { initForHundoStart(); }
    runCountDown();
};

const handleGameRestart = (isHundo = false) => {
    grandmaSmoosh.style.opacity = 0;
    grandma.style.opacity = 1;
    grandmaLegs.style.opacity = 1;
    grandmaBag.style.opacity = 1;
    currentItemDropWait = maxItemDropWait;
    currentTreeDropWait = maxTreeDropWait;
    reindeerDropProbability = baseReindeerDropProbability;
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
            document.querySelector('.game-countdown').style.display = 'none';
            getScoresFromStorage();
            updateScore(true);
            clearInterval(gameCountDown);
            specialItemInterval = window.setInterval(() => {
                reindeerFrame = (reindeerFrame + 1 == 3 ? 0 : reindeerFrame + 1);
                flipPressie = flipPressie == 0 ? 1 : 0;
                [...document.getElementsByClassName('buff-untouchable')].forEach(e => {
                    e.children[0].style.display = flipPressie == 0 ? 'block' : 'none';
                    e.children[1].style.display = flipPressie == 1 ? 'block' : 'none';
                });
                [...document.getElementsByClassName('special-pressie')].forEach(e => {
                    e.children[0].style.display = flipPressie == 0 ? 'block' : 'none';
                    e.children[1].style.display = flipPressie == 1 ? 'block' : 'none';
                });
                [...document.getElementsByClassName('reindeer-r0')].forEach(e => { e.style.display = flipPressie == 0 ? 'block' : 'none'; });
                [...document.getElementsByClassName('reindeer-r1')].forEach(e => { e.style.display = flipPressie == 0 ? 'none' : 'block'; });
            }, 100);
        }
        else {
            count--;
            document.querySelector('#countdown').innerHTML = count;
            countDownSound.play();
        }
    }, 750);
};

const initForHundoStart = () => {
    isHundoStart = true;
    const floorVal = Math.floor(getFibNum(playerInfo.hs) / reindeerDropProbabilityThreshold) - 1;
    const probMod = floorVal / 10;
    reindeerDropProbability = Math.min(Math.max(baseReindeerDropProbability, baseReindeerDropProbability + probMod), maxReindeerDropProbability);
};

const goAheadAndJump = () => {
    jumping = true;
    jump.play();
    currentWalkSound.pause();
    gsap.fromTo(document.querySelector('.grandma-container'), { y: 0 }, {
        y: -330, duration: 0.15, ease: 'power1.easeOut', onComplete: () => {
            gsap.fromTo(document.querySelector('.grandma-container'), { y: -330 }, {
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
const walkDurationLeft = () => currentWalkSpeed * ((gBB.left + grandmaWidth - boardLeft) / (boardWidth));
const walkDurationRight = () => currentWalkSpeed * (1 - ((gBB.left - boardLeft) / (boardWidth)));
var walkBuffActive = false;

// Re-aim a walk that's already in progress so a new speed/direction applies right away
const refreshWalk = () => {
    if (rightPressed) { shouldGoRight = true; }
    else if (leftPressed) { shouldGoLeft = true; }
};
const grandmaTick = () => {
    if (grandma) { gBB = grandmaBag.getBoundingClientRect(); }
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
            anim = gsap.to(grandma, { x: boardWidth - grandmaWidth, duration: dur });
            animLeg = gsap.to(grandmaLegs, { x: boardWidth - grandmaWidth, duration: dur });
            animBag = gsap.to(grandmaBag, { x: boardWidth - grandmaWidth, duration: dur });
        }
        else {
            anim = gsap.to(grandma, { x: 0, duration: dur });
            animLeg = gsap.to(grandmaLegs, { x: 0, duration: dur });
            animBag = gsap.to(grandmaBag, { x: 0, duration: dur });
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
            anim = gsap.to(grandma, { x: 0, duration: dur });
            animLeg = gsap.to(grandmaLegs, { x: 0, duration: dur });
            animBag = gsap.to(grandmaBag, { x: 0, duration: dur });
        }
        else {
            anim = gsap.to(grandma, { x: boardWidth - grandmaWidth, duration: dur });
            animLeg = gsap.to(grandmaLegs, { x: boardWidth - grandmaWidth, duration: dur });
            animBag = gsap.to(grandmaBag, { x: boardWidth - grandmaWidth, duration: dur });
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
            if (areColliding(p.htmlItem.getBoundingClientRect(), gBB)) {
                if (p.htmlItem.classList.contains('reindeer') || p.htmlItem.classList.contains('reindeer-r')) {
                    // the pentagram makes Krampus untouchable: elves pass right through him
                    if (untouchable) { return; }
                    handleGameOver();
                }
                else if (p.htmlItem.classList.contains('buff-untouchable')) {
                    collectSpecial.currentTime = 0;
                    collectSpecial.play();
                    untouchable = true;
                    currentUntouchableBuffDuration = 0;
                    document.querySelector('.grandma-container').classList.add('untouchable');
                    document.querySelector('#untouchable-buff').style.opacity = 1;
                }
                else if (p.htmlItem.classList.contains('buff-double')) {
                    doublepoints.play();
                    currentPointValue = 2;
                    currentPointBuffDuration = 0;
                    document.querySelector('#point-buff').style.opacity = 1;
                }
                else if (p.htmlItem.classList.contains('buff-fast')) {
                    noggedUp = false;
                    walkBuffActive = true;
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.fast;
                    speedup.play();
                    currentWalkSound = walkfast;
                    walk.pause();
                    walkslow.pause();
                    currentWalkSound.currentTime = 0;
                    if (!jumping) { currentWalkSound.play(); }
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Speed Up!';
                    refreshWalk();
                }
                else if (p.htmlItem.classList.contains('buff-slow')) {
                    noggedUp = false;
                    walkBuffActive = true;
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.slow;
                    speeddown.play();
                    walk.pause();
                    walkfast.pause();
                    currentWalkSound = walkslow;
                    currentWalkSound.currentTime = 0;
                    if (!jumping) { currentWalkSound.play(); }
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Slowed Down!';
                    refreshWalk();
                }
                else if (p.htmlItem.classList.contains('buff-reverse')) {
                    noggedUp = true;
                    walkBuffActive = true;
                    currentWalkBuffDuration = 0;
                    currentWalkSpeed = walkSpeeds.reg;
                    speeddown.play();
                    walkfast.pause();
                    walkslow.pause();
                    if (currentWalkSound != walk) {
                        currentWalkSound = walk;
                        currentWalkSound.currentTime = 0;
                        if (!jumping && walkInterval) { currentWalkSound.play(); }
                    }
                    document.querySelector('#walk-buff').style.opacity = 1;
                    document.querySelector('#walk-buff-type').innerHTML = 'Keys Reversed!';
                    refreshWalk();
                }
                else {
                    const sp = p.htmlItem.classList.contains('special-pressie');
                    updateScore(false, sp);
                    if (sp) {
                        collectSpecial.currentTime = 0;
                        collectSpecial.play();
                    }
                    else {
                        collect.currentTime = 0;
                        collect.play();
                    }
                }
                removeItem(p);
            }
            else if ((!p.h && cLoc + p.fallSpeed > boardBottom) || (p.h && !p.r && cLoc + p.fallSpeed > boardWidth) || (p.h && p.r && cLoc + p.fallSpeed < -p.width)) {
                removeItem(p);
            }
            if (currentPointValue != 1) {
                currentPointBuffDuration++;
                document.querySelector('#point-buff-duration').style.width = `${64 * (1 - (currentPointBuffDuration / pointBuffDuration))}px`;
                if (currentPointBuffDuration >= pointBuffDuration) {
                    document.querySelector('#point-buff').style.opacity = 0;
                    currentPointValue = 1;
                }
            }
            if (untouchable) {
                currentUntouchableBuffDuration++;
                document.querySelector('#untouchable-buff-duration').style.width = `${64 * (1 - (currentUntouchableBuffDuration / untouchableBuffDuration))}px`;
                if (currentUntouchableBuffDuration >= untouchableBuffDuration) { clearUntouchable(); }
            }
            if (walkBuffActive) {
                currentWalkBuffDuration++;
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
        });
        if (currentItemDropWait == maxItemDropWait) {
            handleShouldDropItem();
            currentItemDropWait = 0;
            maxItemDropWait = random(itemDropWait.min, itemDropWait.max)
        }
        else {
            currentItemDropWait++;
        }
        if (currentTreeDropWait == maxTreeDropWait) {
            if (Math.random() < 0.5) { handleShouldDropReindeer(); }
            else { handleShouldRunReindeer(); }
            currentTreeDropWait = 0;
            maxTreeDropWait = random(treeDropWait.min, treeDropWait.max)
        }
        else {
            currentTreeDropWait++;
        }
    }
    animateParallax();
    window.requestAnimationFrame(grandmaTick);
};

const clearUntouchable = () => {
    untouchable = false;
    document.querySelector('.grandma-container').classList.remove('untouchable');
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

const walkGrandma = () => {
    walk.pause();
    walkfast.pause();
    walkslow.pause();
    currentWalkSound.currentTime = 0;
    if (!jumping) { currentWalkSound.play(); }
    walkInterval = setInterval(() => {
        var lastWalkStep = walkStep;
        if (walkStep >= maxWalkSteps) { walkStep = 0; }
        else { walkStep++; }
        document.querySelector(`.grandmal${lastWalkStep}`).style.opacity = 0;
        document.querySelector(`.grandmal${walkStep}`).style.opacity = 1;
    }, 18 * currentWalkSpeed);
};

const stopGrandmaWalk = () => {
    currentWalkSound.pause();
    clearInterval(walkInterval);
    walkInterval = null;
    setTimeout(() => {
        for (var i = 0; i <= maxWalkSteps; i++) {
            document.querySelector(`.grandmal${i}`).style.opacity = (i == 0 ? 1 : 0);
        }
    }, 40);
}

const animateParallax = () => {
    const offset = grandma.getBoundingClientRect().left / boardWidth;
    gBgB.style.backgroundPosition = `${(0.5 + (offset * 0.1)) * 100}% 100%`;
}