console.log('script.js: Script loaded and executing.'); // At the very top of the file

const box = document.getElementById('box');
const result = document.getElementById('result');
const startButton = document.getElementById('startButton');
const confettiContainer = document.getElementById('confetti-container');

// Leaderboard elements
const leaderboardButton = document.getElementById('leaderboardButton');
const leaderboardPanel = document.getElementById('leaderboardPanel');
const closeModalButton = leaderboardPanel.querySelector('.close-button');
const scoreList = document.getElementById('scoreList');
const averageScore = document.getElementById('averageScore');

let startTime;
let timeoutId;
let countdownInterval;
let fadeTimeoutId;
let clickLocked = false; // Prevent multiple clicks/spam during a round

function createConfetti() {
    const confettiCount = 20;
    const colors = ['#ff0a54', '#ff8c00', '#ffc300', '#4caf50', '#00b4d8'];
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');
        confetti.style.left = `${Math.random() * 100}vw`;
        confetti.style.top = `${Math.random() * -10}vh`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = `${Math.random() * 2}s`;
        confettiContainer.appendChild(confetti);
        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
}

function saveScore(reactionTime) {
    console.log('script.js: saveScore() called.');
    try {
        let scores = JSON.parse(localStorage.getItem('reactionScores')) || [];
        const highScore = scores.length > 0 ? Math.min(...scores) : Infinity;
        if (reactionTime < highScore) {
            createConfetti();
        }
        scores.unshift(reactionTime); // Add new score to the top
        if (scores.length > 5) {
            scores.pop(); // Remove the oldest score from the end
        }
        localStorage.setItem('reactionScores', JSON.stringify(scores));
    } catch (e) {
        console.error('localStorage is not available:', e);
    }
}

function displayLeaderboard() {
    console.log('script.js: displayLeaderboard() called.');
    try {
        const animationEnabled = localStorage.getItem('animationEnabled') || 'off';
        const animationStyle = localStorage.getItem('animationStyle') || 'subtle';
        if (animationEnabled === 'on') {
            leaderboardPanel.classList.add('anim-fade-in', animationStyle);
        }

        let scores = JSON.parse(localStorage.getItem('reactionScores')) || [];
        scoreList.innerHTML = ''; // Clear previous list

        if (scores.length === 0) {
            scoreList.innerHTML = '<li>No scores yet!</li>';
            averageScore.textContent = 'N/A';
        } else {
            let total = 0;
            const highScore = Math.min(...scores);
            scores.sort((a, b) => a - b);
            scores.forEach((score, index) => {
                const li = document.createElement('li');
                li.textContent = `${score}ms`;
                if (score === highScore) {
                    li.textContent += ' (High Score)';
                    li.classList.add('high-score');
                }

                const animationEnabled = localStorage.getItem('animationEnabled') || 'off';
                if (animationEnabled === 'on') {
                    let animationStyle = localStorage.getItem('animationStyle') || 'subtle';
                    if (index % 2 === 1) { // Every other element
                        animationStyle = 'zoom';
                    }
                    li.classList.add('anim-fade-in', animationStyle);
                    li.style.animationDelay = `${index * 100}ms`;
                }

                scoreList.appendChild(li);
                total += score;
            });
            const avg = total / scores.length;
            averageScore.textContent = `${avg.toFixed(2)}ms`;
        }
    } catch (e) {
        console.error('localStorage is not available:', e);
        scoreList.innerHTML = '<li>Could not load scores.</li>';
        averageScore.textContent = 'N/A';
    }
    leaderboardButton.style.display = 'none'; // Hide button
    leaderboardPanel.classList.add('leaderboard-panel-show'); // Show panel
}

function startGame() {
    console.log('script.js: startGame() called.');
    clearTimeout(timeoutId);
    clearInterval(countdownInterval);
    countdownInterval = null;
    clearTimeout(fadeTimeoutId);
    result.classList.remove('fade-out');
    result.classList.remove('show-result'); // Ensure previous animation class is removed

    box.classList.add('waiting'); // Add waiting class for pulse animation
    // Clear other classes but keep 'waiting'
    box.className = 'waiting';
    result.textContent = '';
    startButton.textContent = 'Cancel';
    clickLocked = false; // allow first click in this round

    let countdownEnabled = true;
    try {
        countdownEnabled = localStorage.getItem('countdownEnabled') !== 'false';
    } catch (e) {
        console.error('localStorage is not available:', e);
    }

    const startRandomDelay = () => {
        console.log('script.js: startRandomDelay() called.');
        result.textContent = 'Wait for green...';
        const randomTime = Math.random() * 3000 + 1000;

        timeoutId = setTimeout(() => {
            console.log('script.js: Box ready.');
            box.classList.remove('waiting'); // Remove pulse animation
            // reset any animation classes
            box.classList.remove('box-snap', 'box-explode', 'box-calm');

            // capture start time immediately before any heavy animation to avoid input lag
            startTime = Date.now();
            // Lock is false here so the first valid click will be processed. Clear any previous lock.
            clickLocked = false;

            // Respect reduced-motion preference: avoid heavy visual effects if requested
            const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (prefersReduced) {
                box.classList.add('ready');
                result.textContent = 'Click!';
            } else {
                // Defer adding heavy animation classes until the next frame to prevent layout jank
                requestAnimationFrame(() => {
                    box.classList.add('ready', 'box-sparkles');
                    result.textContent = 'Click!';
                    // remove sparkles after a short duration so they can re-trigger later
                    setTimeout(() => { if (box) box.classList.remove('box-sparkles'); }, 900);
                });
            }
        }, randomTime);
    };

    if (countdownEnabled) {
        console.log('script.js: Countdown enabled.');
        // Read saved countdown seconds (from Settings). Default to 3 if not set or invalid.
        let savedSeconds = null;
        try {
            savedSeconds = localStorage.getItem('countdownSeconds');
        } catch (e) {
            console.error('localStorage is not available:', e);
        }
        let countdown = 3;
        if (savedSeconds) {
            const parsed = parseInt(savedSeconds, 10);
            if (!Number.isNaN(parsed) && parsed > 0) countdown = parsed;
        }
        result.textContent = countdown;

        countdownInterval = setInterval(() => {
            countdown--;
            if (countdown > 0) {
                result.textContent = countdown;
            } else {
                clearInterval(countdownInterval);
                startRandomDelay();
            }
        }, 1000);
    } else {
        console.log('script.js: Countdown disabled.');
        startRandomDelay();
    }

}

function resetGame() {
    console.log('script.js: resetGame() called.');
    box.className = '';
    box.classList.remove('waiting'); // Ensure animation class is removed
    startButton.disabled = false;
    startButton.textContent = 'Start';
    clickLocked = false;
    clearTimeout(timeoutId);
    clearInterval(countdownInterval);
    countdownInterval = null;
    clearTimeout(fadeTimeoutId);
    result.classList.remove('fade-out');
    result.classList.remove('show-result'); // Ensure animation class is removed
}

// --- Event Listeners ---

// Listener for the main game area (the document)
// This is for catching reaction time clicks or "too early" clicks.
document.addEventListener('click', () => {
    console.log('script.js: Document clicked.');
    // If the leaderboard panel is open, clicks on the document should not trigger game logic
    if (leaderboardPanel.classList.contains('leaderboard-panel-show')) {
        console.log('script.js: Leaderboard panel is open, ignoring document click.');
        return;
    }

    // If clicks are locked (after the first valid click), ignore further clicks until reset
    if (clickLocked) {
        console.log('script.js: Click ignored due to clickLocked flag.');
        return;
    }

    if (box.classList.contains('ready')) {
        console.log('script.js: Box is ready, calculating reaction time.');
        // prevent further clicks from registering
        clickLocked = true;
        const endTime = new Date().getTime();
        const reactionTime = endTime - startTime;

        result.textContent = `Your reaction time is ${reactionTime}ms`;
        saveScore(reactionTime);

        result.classList.add('show-result'); // Add animation class
        // success animations: explode briefly
        try {
            box.classList.add('box-explode');
            // remove explode class after animation
            setTimeout(() => { box.classList.remove('box-explode'); }, 700);
        } catch (e) {
            console.error('animation error:', e);
        }
        resetGame();
    } else if (box.className === 'waiting') {
        console.log('script.js: Clicked too early.');
        clearTimeout(timeoutId);
        clearInterval(countdownInterval);
        countdownInterval = null;
        clearTimeout(fadeTimeoutId);
        result.classList.remove('fade-out');
        result.textContent = 'You clicked too early!';
        result.classList.add('show-result'); // Add animation class
        // too-early snap animation
        try {
            box.classList.add('box-snap');
            setTimeout(() => { box.classList.remove('box-snap'); }, 600);
        } catch (e) {
            console.error('animation error:', e);
        }
        // lock clicks briefly to avoid spamming the too-early path
        clickLocked = true;
        setTimeout(() => { clickLocked = false; }, 700);
        resetGame();
    }
});

// Listener for the Start/Cancel button
startButton.addEventListener('click', (event) => {
    console.log('script.js: Start/Cancel button clicked.');
    event.stopPropagation(); // Prevents the document click listener from firing
    if (startButton.textContent === 'Start') {
        startGame();
    } else if (startButton.textContent === 'Cancel') {
        resetGame();
        result.textContent = 'Cancelled';
        fadeTimeoutId = setTimeout(() => {
            result.classList.add('fade-out');
            setTimeout(() => {
                result.textContent = '';
                result.classList.remove('fade-out');
            }, 2000);
        }, 1500);
        try {
            box.classList.add('box-calm');
            setTimeout(() => { box.classList.remove('box-calm'); }, 900);
        } catch (e) {
            console.error('animation error:', e);
        }
    }
});

// Listeners for the Leaderboard
leaderboardButton.addEventListener('click', (event) => {
    console.log('script.js: Leaderboard button clicked.');
    event.stopPropagation(); // Prevents the document click listener from firing
    displayLeaderboard();
});

closeModalButton.addEventListener('click', (event) => {
    console.log('script.js: Close modal button clicked.');
    event.stopPropagation(); // Prevents the document click listener from firing
    leaderboardPanel.classList.remove('leaderboard-panel-show'); // Hide panel
    leaderboardButton.style.display = 'flex'; // Show button
    const animationStyle = localStorage.getItem('animationStyle') || 'subtle';
    leaderboardPanel.classList.remove('anim-fade-in', animationStyle);
});

// Prevent clicks inside the panel from triggering the document listener
leaderboardPanel.addEventListener('click', (event) => {
    console.log('script.js: Leaderboard panel clicked.');
    event.stopPropagation();
});

// Keyboard Controls for Game Page
document.addEventListener('keydown', (event) => {
    console.log(`script.js: Keydown event: ${event.key}`);

    let customKeyStart = localStorage.getItem('keyStart') || 'S';
    let customKeyClick = localStorage.getItem('keyClick') || ' '; // Spacebar
    let customKeyCancel = localStorage.getItem('keyCancel') || 'C';

    // Normalize keys for comparison (e.g., ' ' for Spacebar, uppercase for letters)
    const normalizeKey = (key) => {
        if (key === ' ') return ' ';
        return key.toUpperCase();
    };

    const pressedKey = normalizeKey(event.key);
    const normalizedCustomKeyStart = normalizeKey(customKeyStart);
    const normalizedCustomKeyClick = normalizeKey(customKeyClick);
    const normalizedCustomKeyCancel = normalizeKey(customKeyCancel);

    // Prevent default actions for keys that will be handled
    if ([normalizedCustomKeyStart, normalizedCustomKeyClick, normalizedCustomKeyCancel, 'L'].includes(pressedKey)) {
        event.preventDefault();
    }

    // If leaderboard panel is open, only allow 'L' to close it
    if (leaderboardPanel.classList.contains('leaderboard-panel-show')) {
        if (pressedKey === 'L') {
            leaderboardPanel.classList.remove('leaderboard-panel-show');
            leaderboardButton.style.display = 'flex';
        }
        return; // Ignore other key presses when panel is open
    }

    // Handle game controls
    if (pressedKey === normalizedCustomKeyClick) {
        // Stop key (Spacebar by default) - acts as the reaction click
        // Simulate a click on the document for reaction time
        // This will trigger the existing document.addEventListener('click') logic
        document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    } else if (pressedKey === normalizedCustomKeyStart) {
        // Start key (S by default)
        if (startButton.textContent === 'Start') {
            startGame();
        }
    } else if (pressedKey === normalizedCustomKeyCancel) {
        // Cancel key (C by default)
        if (startButton.textContent === 'Cancel') {
            resetGame();
            result.textContent = 'Cancelled';
            fadeTimeoutId = setTimeout(() => {
                result.classList.add('fade-out');
                setTimeout(() => {
                    result.textContent = '';
                    result.classList.remove('fade-out');
                }, 2000);
            }, 1500);
        }
    } else if (pressedKey === 'L') {
        // 'L' key to open Leaderboard
        displayLeaderboard();
    }
});