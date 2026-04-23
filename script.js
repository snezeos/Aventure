let gameState = {
    playerName: '',
    currentNode: 'start',
    score: 0,
    startTime: null,
    elapsedTime: 0,
    riddleAnswer: '',
    firebaseId: null
};

const nameScreen = document.getElementById('nameScreen');
const storyScreen = document.getElementById('storyScreen');
const riddleScreen = document.getElementById('riddleScreen');
const endScreen = document.getElementById('endScreen');
const nameInput = document.getElementById('nameInput');
const startBtn = document.getElementById('startBtn');
const playerNameDisplay = document.getElementById('playerName');
const scoreDisplay = document.getElementById('scoreDisplay');
const timerDisplay = document.getElementById('timerDisplay');
const scenarioTitle = document.getElementById('scenarioTitle');
const scenarioText = document.getElementById('scenarioText');
const choicesContainer = document.getElementById('choicesContainer');
const scoreboardBtn = document.getElementById('scoreboardBtn');
const restartBtn = document.getElementById('restartBtn');
const riddleAnswer = document.getElementById('riddleAnswer');
const submitAnswerBtn = document.getElementById('submitAnswerBtn');
const skipRiddleBtn = document.getElementById('skipRiddleBtn');
const answerFeedback = document.getElementById('answerFeedback');

document.addEventListener('DOMContentLoaded', () => {
    setupCopyProtection();
    setupEventListeners();
    checkBanStatus();
    loadSavedUsername();
});

async function checkBanStatus() {
    const sessionToken = getOrCreateSessionToken();
    const isBanned = await isSessionBanned(sessionToken);
    
    if (isBanned) {
        showBanScreen();
    }
}

function showBanScreen() {
    // Hide all screens and show ban screen
    document.getElementById('nameScreen').classList.remove('active');
    document.getElementById('storyScreen').classList.remove('active');
    document.getElementById('riddleScreen').classList.remove('active');
    document.getElementById('endScreen').classList.remove('active');
    
    // Create and show ban screen
    const banScreen = document.createElement('div');
    banScreen.id = 'banScreen';
    banScreen.className = 'screen ban-screen active';
    banScreen.innerHTML = `
        <div class="ban-container">
            <h1 style="color: #ff0000; font-size: 48px;">BANNED</h1>
            <p style="color: #ff0000; font-size: 24px; margin: 20px 0;">You were banned for inappropriate content.</p>
            <p style="color: #ff0000; font-size: 16px;">Your session token has been logged and your IP address has been recorded.</p>
        </div>
    `;
    
    document.body.appendChild(banScreen);
    
    // Disable all interactions
    document.body.style.overflow = 'hidden';
}

function setupCopyProtection() {
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'x' || e.key === 'X')) {
            e.preventDefault();
            return false;
        }
    });

    storyScreen.addEventListener('selectstart', (e) => {
        const isInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON';
        if (!isInput) {
            e.preventDefault();
        }
    });
}

function setupEventListeners() {
    nameInput.addEventListener('input', (e) => {
        startBtn.disabled = e.target.value.trim() === '';
    });

    nameInput.addEventListener('blur', async (e) => {
        const name = e.target.value.trim();
        if (name) {
            const badWord = detectBadWords(name);
            if (badWord) {
                const sessionToken = getOrCreateSessionToken();
                await banUserSession(sessionToken, `Name: "${name}" - Detected: "${badWord}"`);
                showBanScreen();
                e.target.value = '';
                startBtn.disabled = true;
            }
        }
    });

    startBtn.addEventListener('click', startGame);
    scoreboardBtn.addEventListener('click', goToScoreboard);
    restartBtn.addEventListener('click', restartGame);
    submitAnswerBtn.addEventListener('click', submitRiddleAnswer);
    skipRiddleBtn.addEventListener('click', skipRiddle);

    riddleAnswer.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitRiddleAnswer();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (storyScreen.classList.contains('active')) {
            const key = e.key.toUpperCase();
            if (['A', 'B', 'C', 'D'].includes(key)) {
                const choiceBtn = Array.from(choicesContainer.querySelectorAll('button')).find(
                    btn => btn.textContent.startsWith(key)
                );
                if (choiceBtn) choiceBtn.click();
            }
        }
    });
}

function loadSavedUsername() {
}

function startGame() {
    gameState.playerName = nameInput.value.trim();
    gameState.score = 0;
    gameState.currentNode = 'start';
    gameState.startTime = Date.now();

    nameScreen.classList.remove('active');
    storyScreen.classList.add('active');

    startTimer();

    displayScenario('start');
}

function displayScenario(nodeId) {
    const node = storyData[nodeId];

    if (!node) {
        console.error('Node not found:', nodeId);
        return;
    }

    playerNameDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;

    scenarioTitle.textContent = node.title;
    scenarioText.textContent = node.text;

    choicesContainer.innerHTML = '';

    if (node.choices && node.choices.length > 0) {
        node.choices.forEach(choice => {
            const button = document.createElement('button');
            button.className = `choice-btn choice-${choice.letter.toLowerCase()}`;
            button.innerHTML = `<strong>${choice.letter})</strong> ${choice.text}`;
            button.addEventListener('click', () => {
                gameState.score += choice.points;
                gameState.currentNode = choice.next;
                displayScenario(choice.next);
            });
            choicesContainer.appendChild(button);
        });
    } else if (node.isEnd) {
        endGame(node.endType);
    }
}

let timerInterval;

function startTimer() {
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
    gameState.elapsedTime = elapsed;
    timerDisplay.textContent = formatTime(elapsed);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

async function endGame(endType) {
    clearInterval(timerInterval);

    gameState.endType = endType;

    if (endType === 'good' || endType === 'great') {
        storyScreen.classList.remove('active');
        riddleScreen.classList.add('active');

        document.getElementById('riddlePlayerName').textContent = gameState.playerName;
        document.getElementById('riddleScore').textContent = gameState.score;
        document.getElementById('riddleTime').textContent = formatTime(gameState.elapsedTime);

        riddleAnswer.value = '';
        answerFeedback.innerHTML = '';
        riddleAnswer.focus();
    } else {
        showEndScreen();
    }
}

function goToScoreboard() {
    window.location.href = 'score/index.html';
}

async function submitRiddleAnswer() {
    const answer = riddleAnswer.value.trim();
    if (!answer) {
        answerFeedback.innerHTML = '<span class="error">Veuillez entrer une réponse.</span>';
        return;
    }

    // Check for bad words in riddle answer
    const badWord = detectBadWords(answer);
    if (badWord) {
        const sessionToken = getOrCreateSessionToken();
        await banUserSession(sessionToken, `Riddle Answer: "${answer}" - Detected: "${badWord}"`);
        answerFeedback.innerHTML = '<span class="error">Réponse inappropriée détectée. Vous avez été banni.</span>';
        submitAnswerBtn.disabled = true;
        riddleAnswer.disabled = true;
        
        setTimeout(() => {
            showBanScreen();
        }, 2000);
        return;
    }

    gameState.riddleAnswer = answer;

    answerFeedback.innerHTML = '<span class="success">Réponse enregistrée!</span>';
    submitAnswerBtn.disabled = true;
    riddleAnswer.disabled = true;

    try {
        console.log('Saving riddle answer to Firebase...');
        const result = await saveScoreWithAnswer(
            gameState.playerName,
            gameState.score,
            gameState.elapsedTime,
            gameState.riddleAnswer,
            gameState.endType
        );
        console.log('Save result:', result);
    } catch (error) {
        console.error('Failed to save riddle answer:', error);
        answerFeedback.innerHTML += '<br><span class="error">Error saving: ' + error.message + '</span>';
    }

    setTimeout(() => {
        showEndScreen();
    }, 1500);
}

function skipRiddle() {
    gameState.riddleAnswer = 'Skipped';

    saveScoreWithAnswer(
        gameState.playerName,
        gameState.score,
        gameState.elapsedTime,
        'Skipped',
        gameState.endType
    ).catch(error => console.warn('Could not save skipped answer:', error));

    showEndScreen();
}

function showEndScreen() {
    const endTitles = {
        bad: 'Mauvaise Fin',
        okay: 'Fin Neutre',
        good: 'Fin Heureuse',
        great: 'Fin Heureuse!'
    };

    const endMessages = {
        bad: 'Tu es coincé dehors. Recommence et fais de meilleurs choix!',
        okay: 'Tu as survécu, mais ce n\'était pas parfait.',
        good: 'Tu as trouvé une bonne solution!',
        great: 'Excellent! Tu as trouvé le meilleur chemin!'
    };

    document.getElementById('endTitle').textContent = endTitles[gameState.endType] || '?';
    document.getElementById('endMessage').textContent = endMessages[gameState.endType] || '';
    document.getElementById('finalName').textContent = gameState.playerName;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('finalTime').textContent = formatTime(gameState.elapsedTime);
    document.getElementById('finalAnswer').textContent = gameState.riddleAnswer;

    riddleScreen.classList.remove('active');
    endScreen.classList.add('active');
}

async function restartGame() {
    if (gameState.playerName) {
        try {
            await deletePreviousAttempt(gameState.playerName);
        } catch (error) {
            console.warn('Could not delete previous attempt from Firebase:', error);
        }
    }

    const savedPlayerName = gameState.playerName;
    gameState = {
        playerName: savedPlayerName,
        currentNode: 'start',
        score: 0,
        startTime: null,
        elapsedTime: 0,
        riddleAnswer: '',
        firebaseId: null
    };

    nameInput.value = '';
    startBtn.disabled = true;

    nameInput.focus();
    endScreen.classList.remove('active');
    riddleScreen.classList.remove('active');
    nameScreen.classList.add('active');
}
