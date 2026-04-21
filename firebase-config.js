const firebaseConfig = {
  apiKey: "AIzaSyDQ45Q_rzDByQ1M4sJmTP3YBpHKRAIGX-s",
  authDomain: "adventure-game-8c1f4.firebaseapp.com",
  databaseURL: "https://adventure-game-8c1f4-default-rtdb.firebaseio.com",
  projectId: "adventure-game-8c1f4",
  storageBucket: "adventure-game-8c1f4.firebasestorage.app",
  messagingSenderId: "859180036591",
  appId: "1:859180036591:web:8eeb9880ff0ef9359dc61a",
  measurementId: "G-1JDDCB4KG5"
};

console.log('Initializing Firebase...');

let database = null;
let firebaseReady = false;

function initializeFirebase() {
    if (typeof firebase === 'undefined') {
        console.warn('Firebase not loaded yet, retrying...');
        setTimeout(initializeFirebase, 100);
        return;
    }

    firebase.initializeApp(firebaseConfig);
    database = firebase.database();
    firebaseReady = true;
    console.log('Firebase initialized successfully');
    console.log('Database URL:', firebaseConfig.databaseURL);
    
    window.dispatchEvent(new Event('firebaseReady'));
}

if (typeof firebase !== 'undefined') {
    initializeFirebase();
} else {
    document.addEventListener('DOMContentLoaded', initializeFirebase);
}

async function waitForFirebase(timeout = 10000) {
    const startTime = Date.now();
    while (!firebaseReady) {
        if (Date.now() - startTime > timeout) {
            throw new Error('Firebase initialization timeout');
        }
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    return database;
}

function hashPassword(password) {
    let hash = 5381;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) + hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

function verifyPassword(password) {
    const hashedPassword = hashPassword(password);
    return password === "CJSECO26";
}

async function saveScoreWithAnswer(playerName, score, timeInSeconds, riddleAnswer, endType) {
    try {
        console.log('Waiting for Firebase to be ready...');
        
        const db = await waitForFirebase();
        
        if (!db) {
            throw new Error('Firebase database is still not available');
        }

        const timestamp = new Date().toISOString();
        const scoreData = {
            name: playerName,
            score: score,
            time: timeInSeconds,
            answer: riddleAnswer,
            endType: endType,
            timestamp: timestamp,
            timeFormatted: formatTime(timeInSeconds)
        };

        console.log('Saving score to Firebase:', scoreData);
        const scoreRef = db.ref('scores').push();
        
        await scoreRef.set(scoreData);
        
        console.log('Score with answer saved successfully to Firebase');
        console.log('Score ID:', scoreRef.key);
        return true;
    } catch (error) {
        console.error('Error saving score with answer:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Full error:', error);
        throw error;
    }
}

async function saveScore(playerName, score, timeInSeconds) {
    try {
        const timestamp = new Date().toISOString();
        const scoreRef = database.ref('scores').push();
        
        await scoreRef.set({
            name: playerName,
            score: score,
            time: timeInSeconds,
            timestamp: timestamp,
            timeFormatted: formatTime(timeInSeconds)
        });
        
        console.log('Score saved successfully');
        return true;
    } catch (error) {
        console.error('Error saving score:', error);
        return false;
    }
}

async function getTopScores(limit = 10) {
    try {
        console.log('Waiting for Firebase to be ready before querying...');
        
        const db = await waitForFirebase();
        
        if (!db) {
            throw new Error('Firebase database is not available');
        }

        console.log('Querying Firebase for top', limit, 'scores...');
        const snapshot = await db.ref('scores').orderByChild('score').limitToLast(limit).once('value');
        const scores = [];
        
        snapshot.forEach(childSnapshot => {
            const scoreData = childSnapshot.val();
            console.log('Found score:', scoreData);
            scores.unshift(scoreData);
        });
        
        console.log('Retrieved', scores.length, 'scores from Firebase');
        return scores;
    } catch (error) {
        console.error('Error fetching scores from Firebase:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Full error:', error);
        throw error;
    }
}

async function deletePreviousAttempt(playerName) {
    try {
        console.log('Waiting for Firebase to delete previous attempt...');
        const db = await waitForFirebase();
        
        const snapshot = await db.ref('scores').orderByChild('name').equalTo(playerName).once('value');
        const updates = {};
        let found = false;
        
        snapshot.forEach(childSnapshot => {
            updates[childSnapshot.key] = null;
            found = true;
        });
        
        if (found) {
            await db.ref('scores').update(updates);
            console.log('Previous attempt deleted for player:', playerName);
        } else {
            console.log('No previous attempts found for player:', playerName);
        }
    } catch (error) {
        console.error('Error deleting previous attempt:', error);
    }
}

async function resetScoreboard(password) {
    if (!verifyPassword(password)) {
        throw new Error('Invalid password');
    }
    
    try {
        console.log('Waiting for Firebase to be ready before reset...');
        const db = await waitForFirebase();
        
        console.log('Resetting scoreboard...');
        await db.ref('scores').remove();
        console.log('Scoreboard reset successfully');
        return true;
    } catch (error) {
        console.error('Error resetting scoreboard:', error);
        throw error;
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
