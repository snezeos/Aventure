document.addEventListener('DOMContentLoaded', () => {
    loadScores();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('backBtn').addEventListener('click', () => {
        window.location.href = '../index.html';
    });

    document.getElementById('refreshBtn').addEventListener('click', loadScores);
    document.getElementById('adminBtn').addEventListener('click', openAdminModal);
    
    const modal = document.getElementById('adminModal');
    const closeBtn = document.querySelector('.close');
    const resetBtn = document.getElementById('resetBtn');
    const adminPassword = document.getElementById('adminPassword');

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    resetBtn.addEventListener('click', handleResetScoreboard);
    
    adminPassword.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleResetScoreboard();
        }
    });
}

function openAdminModal() {
    document.getElementById('adminModal').style.display = 'block';
    document.getElementById('adminPassword').focus();
    document.getElementById('adminFeedback').innerHTML = '';
    document.getElementById('adminPassword').value = '';
}

async function handleResetScoreboard() {
    const password = document.getElementById('adminPassword').value;
    const feedback = document.getElementById('adminFeedback');
    
    if (!password) {
        feedback.innerHTML = '<span class="error">Please enter the password.</span>';
        return;
    }

    try {
        await resetScoreboard(password);
        feedback.innerHTML = '<span class="success">Scoreboard reset successfully!</span>';
        setTimeout(() => {
            document.getElementById('adminModal').style.display = 'none';
            loadScores();
        }, 1500);
    } catch (error) {
        feedback.innerHTML = '<span class="error">Invalid password or error resetting scoreboard.</span>';
        console.error('Error:', error);
    }
}

async function loadScores() {
    const tableBody = document.getElementById('scoresTableBody');
    tableBody.innerHTML = '<tr><td colspan="5" class="state-loading">Loading rankings...</td></tr>';

    let scores = [];
    try {
        console.log('Attempting to load scores from Firebase...');
        scores = await getTopScores(100);
        console.log('Successfully loaded scores from Firebase:', scores);
    } catch (error) {
        console.error('Error loading from Firebase:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        tableBody.innerHTML = '<tr><td colspan="5" class="state-empty">Error loading scores from Firebase.<br>Please check your database configuration.</td></tr>';
        return;
    }

    // Sort by score (descending)
    scores.sort((a, b) => b.score - a.score);

    if (scores.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="state-empty">No scores recorded yet. Be the first!</td></tr>';
    } else {
        tableBody.innerHTML = '';
        scores.forEach((score, index) => {
            const row = document.createElement('tr');
            
            let positionClass = '';
            if (index === 0) {
                positionClass = 'position-1';
            } else if (index === 1) {
                positionClass = 'position-2';
            } else if (index === 2) {
                positionClass = 'position-3';
            }

            const answer = score.answer || '-';
            const displayAnswer = answer.length > 20 ? answer.substring(0, 20) + '...' : answer;

            row.innerHTML = `
                <td class="${positionClass}">${index + 1}</td>
                <td class="entry-label">${escapeHtml(score.name)}</td>
                <td class="entry-value">${score.score} pts</td>
                <td class="entry-answer" title="${escapeHtml(answer)}">${escapeHtml(displayAnswer)}</td>
                <td class="entry-meta">${score.timeFormatted || formatTime(score.time)}</td>
            `;
            tableBody.appendChild(row);
        });

        // Update info
        document.getElementById('lastUpdate').textContent = `Updated: ${new Date().toLocaleString()}`;
    }document.getElementById('resultCount').textContent = `Total scores: ${scores.length}`;
        
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
