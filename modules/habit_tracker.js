const HabitTracker = (function() {
    
    // --- State Management ---
    let state = {
        disciplineScore: 50,
        goodHabits: [],
        badHabits: [],
        deletedGoodHabits: [],
        deletedBadHabits: [],
        activeChallenge: null
    };

    // UI State Variables for flawless switching
    let activeView = 'main'; // 'main' or 'history'
    let activeHistoryTab = 'gh'; // 'gh' or 'bh'

    const CHALLENGES = {
        '75hard': { title: '75 Hard Challenge', tagline: 'For Mental Toughness', durationType: 'Days', duration: 75, rules: ['No cheat meals (Diet)', 'Two 45-min workouts', 'Drink 4L water', 'Read 10 pages'] },
        '66day': { title: '66-Day Habit Challenge', tagline: 'Build a Habit', durationType: 'Days', duration: 66, rules: ['No distractions during core habit', 'Complete habit daily without fail'] },
        'monkmode': { title: 'Monk Mode', tagline: 'Ultimate Deep Focus', durationType: 'Days', duration: 90, rules: ['12-14 hours deep study/work', '0% Social Media & Entertainment', 'Exercise & Meditation only'] },
        'dopamine_24': { title: 'Dopamine Detox', tagline: 'Reset Your Brain', durationType: 'Hours', duration: 24, rules: ['No music, video, or social media', 'Only books, notes, and simple food'] }
    };

    function loadData() {
        const data = Storage.load('antiplanner_habit_data');
        if (data) state = data;
        
        let todayStr = getTodayStr();

        // Safety & Migration 
        state.goodHabits.forEach(h => {
            if(!h.history) h.history = {}; 
            if(!h.start) h.start = todayStr;
            if(!h.repetitions) h.repetitions = 1;
            if(h.details === undefined) h.details = '';
            if(!h.createdAtTimestamp) h.createdAtTimestamp = Date.now();
            if(!h.editHistory) h.editHistory = [];
        });
        
        state.badHabits.forEach(h => {
            if(!h.history) h.history = {}; 
            if(!h.createdAt) h.createdAt = todayStr;
            if(!h.createdAtTimestamp) h.createdAtTimestamp = Date.now();
            if(!h.editHistory) h.editHistory = [];
        });

        if(!state.deletedGoodHabits) state.deletedGoodHabits = [];
        if(!state.deletedBadHabits) state.deletedBadHabits = [];
    }

    function saveData() {
        Storage.save('antiplanner_habit_data', state);
        render();
    }

    function updateScore(type) {
        if (type === 'good') state.disciplineScore += 0.2; 
        if (type === 'bad') state.disciplineScore -= 2.0;  
        if (type === 'challenge_boost') state.disciplineScore += 15.0; 
        if (type === 'challenge_fail') state.disciplineScore -= 10.0;

        if (state.disciplineScore > 100) state.disciplineScore = 100;
        if (state.disciplineScore < 0) state.disciplineScore = 0;
        saveData();
    }

    function getTodayStr() {
        let today = new Date();
        return new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    }
    
    function getExactTime() {
        return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    }

    function formatFullDateTime(ts) {
        if(!ts) return "Unknown";
        let d = new Date(ts);
        return d.toLocaleDateString('en-GB') + " " + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    }

    function calculateGoodStreak(history, reps, startDate) {
        let streak = 0; let d = new Date();
        let todayStr = getTodayStr();
        if (!history[todayStr] || history[todayStr].length < reps) { d.setDate(d.getDate() - 1); }
        
        let loopLimit = 0;
        while(loopLimit < 1000) { 
            loopLimit++;
            let dStr = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
            if (dStr < startDate) break; 

            if (history[dStr] && history[dStr].length >= reps) { streak++; d.setDate(d.getDate() - 1); }
            else break;
        }
        return streak;
    }

    function calculateBadStreak(history, startDate) {
        let streak = 0; let d = new Date();
        let loopLimit = 0;
        while(loopLimit < 1000) {
            loopLimit++;
            let dStr = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
            if (dStr < startDate) break; 

            let record = history[dStr];
            if (record && record.protected) { streak++; }
            else if (!record || !record.fails || record.fails.length === 0) {
                if(dStr !== getTodayStr()) streak++; 
            }
            else break; 
            
            d.setDate(d.getDate() - 1);
        }
        return streak;
    }

    // Grid Generator (Empty boxes are now visible like the photo)
    function generateGrid(history, type, reps) {
        let html = '<div style="display: grid; grid-template-rows: repeat(7, 1fr); grid-auto-flow: column; column-gap: 4px; row-gap: 4px; overflow-x: auto; margin-top: 10px; padding-bottom: 5px;">';
        let today = new Date();
        today.setHours(0,0,0,0);
        let startDay = new Date(today.getTime() - 90*24*60*60*1000);

        for(let i=0; i<=90; i++) {
            let d = new Date(startDay.getTime() + i*24*60*60*1000);
            let dateStr = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
            
            let bg = 'rgba(255, 255, 255, 0.06)'; // Visible Empty box
            let border = '1px solid rgba(255, 255, 255, 0.1)';
            
            if(type === 'good') {
                let ticks = history[dateStr] ? history[dateStr].length : 0;
                if(ticks >= reps) { bg = '#2ecc71'; border = '1px solid #2ecc71'; }
                else if(ticks > 0) { bg = '#27ae60'; border = '1px solid #27ae60'; } // Partial
            } else if (type === 'bad') {
                let data = history[dateStr];
                if (data && data.fails && data.fails.length > 0) { bg = '#e74c3c'; border = '1px solid #e74c3c'; } // Reddish fail
                else if (data && data.protected) { bg = '#3498db'; border = '1px solid #3498db'; } // Blue Shield Protection
            }
            html += `<div style="width: 12px; height: 12px; background: ${bg}; border: ${border}; border-radius: 3px;" title="${dateStr}"></div>`;
        }
        html += '</div>';
        return html;
    }

    // --- Temporary Variables for Modals ---
    let tempGoodHabit = null;
    let selectedChallengeKey = null;
    let pendingBadHabitIndex = null;
    let editingHabitIndex = null;
    let editingHabitType = null; 

    // --- UI Rendering ---
    function render() {
        const container = document.getElementById('view-habit');
        if (!container) return;

        const todayStr = getTodayStr();
        
        let mainDisplay = activeView === 'main' ? 'block' : 'none';
        let histDisplay = activeView === 'history' ? 'block' : 'none';
        let btnHistoryText = activeView === 'main' ? '⏱️ History' : '🔙 Back to Tracker';

        let html = `
            <style>
                .h-modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 1000; justify-content: center; align-items: center; }
                .h-modal-content { background: #222; padding: 20px; border-radius: 8px; width: 400px; color: white; max-height:85vh; overflow-y:auto;}
                .h-input { width: 90%; padding: 8px; margin: 10px 0; background: #333; color: white; border: 1px solid #555; outline:none; }
                .h-input:focus { border-color:#2ecc71; }
                .btn { padding: 8px 15px; border: none; border-radius: 4px; cursor: pointer; color: white; font-weight: bold; }
                
                .challenge-card { background: #2a2a2a; border: 1px solid #555; padding: 15px; border-radius: 8px; width: 200px; cursor: pointer; transition: all 0.3s ease; }
                .challenge-card:hover { transform: translateY(-5px); box-shadow: 0 5px 15px rgba(46, 204, 113, 0.4); border-color: #2ecc71; }
                .challenge-box { width: 40px; height: 40px; display: flex; justify-content: center; align-items: center; cursor: pointer; border-radius: 4px; border: 1px solid #555; user-select: none; }
                
                /* Compact Fancy Habit Cards */
                .habit-fancy-card { border-radius: 10px; padding: 12px 15px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
                .gh-card { background: #1a2b22; border: 1px solid #27ae60; } 
                .bh-card { background: #2d1b19; border: 1px solid #e74c3c; } /* Bad habit reddish border */
                
                .circular-tick { 
                    width: 45px; height: 45px; border-radius: 12px; 
                    display: flex; justify-content: center; align-items: center; 
                    cursor: pointer; color: white; font-size: 20px; font-weight: bold; 
                    transition: all 0.3s ease; user-select: none; border: 2px solid #555;
                }
                .circular-tick:active { transform: scale(0.9); }
                
                .btn-cross { background: #333; color: #e74c3c; border: 1px solid #e74c3c; border-radius: 10px; width: 45px; height: 45px; font-size: 18px; cursor: pointer; transition: 0.3s;}
                .btn-cross:hover { background: #e74c3c; color: white; }
                
                .btn-shield { background: #444; color: white; border: 1px solid #666; border-radius: 10px; width: 45px; height: 45px; font-size: 20px; cursor: pointer; transition: 0.3s; }
                .btn-shield:hover { transform: scale(1.05); }
                .btn-shield.done { background: #3498db; border-color: #3498db; box-shadow: 0 0 10px rgba(52, 152, 219, 0.4); }

                .card-actions { display:flex; gap:5px; }
                .card-actions button { background:transparent; border:none; color:#888; cursor:pointer; font-size:14px; padding:2px;}
                .card-actions button:hover { color:#fff; }

                /* History View UI */
                .history-tabs { display:flex; gap:10px; margin-bottom: 20px; border-bottom: 1px solid #444; padding-bottom: 10px;}
                .htab { background:transparent; color:#888; border:none; font-size:16px; font-weight:bold; cursor:pointer; padding:5px 10px; }
                .htab.active { color:#fff; border-bottom: 2px solid #3498db; }
                .hist-log-card { background:#121212; border: 1px solid #333; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #555;}
                .hist-gh { border-left-color: #2ecc71; }
                .hist-bh { border-left-color: #e74c3c; }
                .hist-del { border-left-color: #888; opacity: 0.7;}
            </style>

            <div id="habit-main-dashboard" style="display: ${mainDisplay};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 15px;">
                    <p style="font-size: 13px; color: #ccc; margin: 0; font-style: italic;">
                        Tip: Every choice matters. Be completely honest with your tracking.
                    </p>
                    <button onclick="HabitTracker.toggleHistoryView()" style="background:#2c3e50; color:white; border:none; padding:8px 15px; border-radius:20px; font-weight:bold; cursor:pointer;">${btnHistoryText}</button>
                </div>

                <div style="width: 100%; height: 30px; background-color: #ef9a9a; border-radius: 5px; position: relative; margin-bottom: 25px; box-shadow: inset 0 2px 5px rgba(0,0,0,0.2); overflow: hidden;">
                    <div style="height: 100%; width: ${state.disciplineScore}%; background-color: #a5d6a7; transition: width 0.5s ease;"></div>
                    <div style="position: absolute; top: 6px; left: 50%; transform: translateX(-50%); color: #222; font-weight: bold; font-size: 13px; text-shadow: 1px 1px 2px rgba(255,255,255,0.5);">Discipline Score: ${state.disciplineScore.toFixed(1)}%</div>
                </div>

                <div style="display: flex; gap: 20px; margin-bottom: 30px;">
                    <!-- Good Habits -->
                    <div style="flex: 1;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
                            <h3 style="color: #2ecc71; margin: 0; font-size: 18px;">Good Habit Tracker</h3>
                            <button onclick="HabitTracker.openModal('modal-good')" style="background: #2ecc71; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">+ Add</button>
                        </div>
                        <div>
                            ${state.goodHabits.map((h, i) => {
                                let history = h.history || {};
                                let ticksToday = history[todayStr] ? history[todayStr].length : 0;
                                let reps = h.repetitions || 1;
                                let progress = (ticksToday / reps) * 100;
                                if(progress > 100) progress = 100;
                                let isDone = ticksToday >= reps;
                                
                                return `
                                <div class="habit-fancy-card gh-card">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                        <div style="flex:1;">
                                            <div style="display:flex; align-items:center; gap: 10px;">
                                                <h3 style="margin: 0; color: white; font-size: 16px;">${h.name}</h3>
                                                <div class="card-actions">
                                                    <button onclick="HabitTracker.openEditGoodHabit(${i})" title="Edit">✏️</button>
                                                    <button onclick="HabitTracker.deleteHabit('good', ${i})" title="Delete">🗑️</button>
                                                </div>
                                            </div>
                                            ${h.details ? `<div style="font-size:11px; color:#aaa; margin-top:3px;">${h.details}</div>` : ''}
                                            <div style="font-size:12px; margin-top:6px; color: #ddd;">
                                                🔥 Streak: ${calculateGoodStreak(history, reps, h.start)} &nbsp;•&nbsp; ${ticksToday}/${reps} today
                                            </div>
                                        </div>
                                        <div class="circular-tick" onclick="HabitTracker.tickGood(${i})" style="${isDone ? 'background: #2ecc71; border-color: #2ecc71;' : `background: conic-gradient(#2ecc71 ${progress}%, #333 0);`}">
                                            ${isDone ? '✓' : ''}
                                        </div>
                                    </div>
                                    ${generateGrid(history, 'good', reps)}
                                </div>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Bad Habits -->
                    <div style="flex: 1;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
                            <h3 style="color: #e74c3c; margin: 0; font-size: 18px;">Bad Habit Tracker</h3>
                            <button onclick="HabitTracker.openModal('modal-bad')" style="background: #e74c3c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">+ Add</button>
                        </div>
                        <div>
                            ${state.badHabits.map((h, i) => {
                                let history = h.history || {};
                                let record = history[todayStr] || { protected: false, fails: [] };
                                let isProtected = record.protected;
                                let failCount = record.fails ? record.fails.length : 0;

                                return `
                                <div class="habit-fancy-card bh-card">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                        <div style="flex:1;">
                                            <div style="display:flex; align-items:center; gap: 10px;">
                                                <h3 style="margin: 0; color: white; font-size:16px;">${h.name}</h3>
                                                <div class="card-actions">
                                                    <button onclick="HabitTracker.openEditBadHabit(${i})" title="Edit">✏️</button>
                                                    <button onclick="HabitTracker.deleteHabit('bad', ${i})" title="Delete">🗑️</button>
                                                </div>
                                            </div>
                                            <div style="font-size:11px; color:#aaa; margin-top:3px;">Since: ${h.duration}</div>
                                            <div style="font-size:12px; margin-top:6px; color: #ddd;">
                                                🔥 Streak: ${calculateBadStreak(history, h.createdAt)} &nbsp;•&nbsp; <span style="color:#e74c3c">${failCount} fails today</span>
                                            </div>
                                        </div>
                                        <div style="display:flex; gap:8px; align-items:center;">
                                            <button class="btn-cross" onclick="HabitTracker.promptBadHabitTrigger(${i})" title="I failed">✖</button>
                                            <button class="btn-shield ${isProtected ? 'done' : ''}" onclick="HabitTracker.protectBadHabit(${i})" title="Protected today!">${isProtected ? '✓' : '🛡️'}</button>
                                        </div>
                                    </div>
                                    ${generateGrid(history, 'bad', 0)}
                                </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>

                <h2 style="border-bottom: 1px solid #555; padding-bottom: 5px; font-size:18px;">Challenges</h2>
                <div id="challenge-container">
                    ${renderChallenges()}
                </div>
            </div>

            <!-- History Full Page View (Flawless Toggle) -->
            <div id="habit-history-view" style="display: ${histDisplay}; background: #1e1e1e; padding: 20px; border-radius: 10px; min-height: 500px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px;">
                    <h2 style="margin:0; color:#3498db;">Habits History Vault</h2>
                    <button onclick="HabitTracker.toggleHistoryView()" style="background:#555; color:white; border:none; padding:8px 15px; border-radius:4px; cursor:pointer;">🔙 Back to Tracker</button>
                </div>
                <div class="history-tabs">
                    <button class="htab ${activeHistoryTab === 'gh' ? 'active' : ''}" onclick="HabitTracker.switchTab('gh')">Good Habits</button>
                    <button class="htab ${activeHistoryTab === 'bh' ? 'active' : ''}" onclick="HabitTracker.switchTab('bh')">Bad Habits</button>
                </div>
                <div id="hist-content-gh" style="display:${activeHistoryTab === 'gh' ? 'block' : 'none'};">${renderHistoryList('good')}</div>
                <div id="hist-content-bh" style="display:${activeHistoryTab === 'bh' ? 'block' : 'none'};">${renderHistoryList('bad')}</div>
            </div>

            <!-- ================= MODALS ================= -->
            
            <!-- Good Habit Modal (Add/Edit) -->
            <div id="modal-good" class="h-modal">
                <div class="h-modal-content" style="border: 2px solid #2ecc71;">
                    <h3 id="gh-modal-title" style="color: #2ecc71; margin-top:0;">Add Good Habit</h3>
                    <input type="text" id="gh-name" class="h-input" placeholder="Habit Name">
                    
                    <label style="font-size:12px; color:#aaa;">Details (Optional):</label>
                    <textarea id="gh-details" class="h-input" rows="2" placeholder="Explain what to do..."></textarea>
                    
                    <div style="display:flex; gap:15px; margin-top:5px;">
                        <div style="flex:1;">
                            <label style="font-size:12px; color:#aaa;">Start Date:</label>
                            <input type="date" id="gh-start" class="h-input" value="${todayStr}">
                        </div>
                        <div style="flex:1;">
                            <label style="font-size:12px; color:#aaa;">Repetitions/Day:</label>
                            <input type="number" id="gh-reps" class="h-input" value="1" min="1">
                        </div>
                    </div>
                    
                    <br><br>
                    <button class="btn" style="background: #2ecc71;" onclick="HabitTracker.saveGoodHabit()">Save</button>
                    <button class="btn" style="background: #555; margin-left: 10px;" onclick="HabitTracker.closeModals()">Cancel</button>
                </div>
            </div>

            <!-- Tomorrow Warning Modal -->
            <div id="modal-tomorrow" class="h-modal">
                <div class="h-modal-content" style="border: 2px solid #e74c3c; text-align: center;">
                    <h2 style="color: #e74c3c;">TOMORROW NEVER COMES</h2>
                    <p>Please be aware of your procrastination.</p>
                    <br>
                    <button class="btn" style="background: #e74c3c;" onclick="HabitTracker.confirmGoodHabit()">I Understand</button>
                    <button class="btn" style="background: #555; margin-left: 10px;" onclick="HabitTracker.closeModals()">Cancel</button>
                </div>
            </div>

            <!-- Bad Habit Modal (Add/Edit) -->
            <div id="modal-bad" class="h-modal">
                <div class="h-modal-content" style="border: 2px solid #e74c3c;">
                    <h3 id="bh-modal-title" style="color: #e74c3c; margin-top:0;">Add Bad Habit</h3>
                    <input type="text" id="bh-name" class="h-input" placeholder="What is the habit? (e.g. Smoke)">
                    <input type="text" id="bh-duration" class="h-input" placeholder="Since when? (e.g., 2 years)">
                    <br><br>
                    <button class="btn" style="background: #e74c3c;" onclick="HabitTracker.saveBadHabit()">Save</button>
                    <button class="btn" style="background: #555; margin-left: 10px;" onclick="HabitTracker.closeModals()">Cancel</button>
                </div>
            </div>

            <!-- Bad Habit Trigger Modal -->
            <div id="modal-trigger" class="h-modal">
                <div class="h-modal-content" style="border: 2px solid #e74c3c;">
                    <h3 style="color: #e74c3c; margin-top:0;">What did you do?</h3>
                    <p style="font-size: 13px; color: #ccc;">Write down your trigger before the penalty is applied.</p>
                    <textarea id="bh-trigger-text" class="h-input" rows="4" placeholder="I did it because... My trigger was..."></textarea>
                    <br><br>
                    <button class="btn" style="background: #e74c3c;" onclick="HabitTracker.submitBadHabitTrigger()">Submit & Take Penalty</button>
                    <button class="btn" style="background: #555; margin-left: 10px;" onclick="HabitTracker.closeModals()">Cancel</button>
                </div>
            </div>

            <!-- Challenge Modals... -->
            <div id="modal-challenge" class="h-modal"><div class="h-modal-content" style="border: 2px solid #3498db; width: 500px;"><h3 id="c-title" style="color: #3498db; margin-top:0;"></h3><p style="font-size: 12px; color: #aaa;">Edit rules below if needed:</p><textarea id="c-rules" class="h-input" rows="6"></textarea><div style="display:flex; gap:10px; align-items:center;"><input type="number" id="c-duration" class="h-input" style="width: 80px;"><select id="c-type" class="h-input" style="width: 100px;"><option value="Days">Days</option><option value="Hours">Hours</option></select></div><br><button class="btn" style="background: #3498db;" onclick="HabitTracker.startPredefinedChallenge()">Start Challenge</button><button class="btn" style="background: #555; margin-left: 10px;" onclick="HabitTracker.closeModals()">Cancel</button></div></div>
            <div id="modal-custom-challenge" class="h-modal"><div class="h-modal-content" style="border: 2px solid #f39c12; width: 500px;"><h3 style="color: #f39c12; margin-top:0;">Create Custom Challenge</h3><input type="text" id="cc-name" class="h-input" placeholder="Challenge Name"><input type="text" id="cc-purpose" class="h-input" placeholder="Purpose (e.g., For Fitness, For Code)"><label style="font-size:12px; color:#aaa;">Rules (One per line):</label><textarea id="cc-rules" class="h-input" rows="4" placeholder="Rule 1...&#10;Rule 2..."></textarea><div style="display:flex; gap:10px; align-items:center;"><input type="number" id="cc-duration" class="h-input" style="width: 80px;" placeholder="No."><select id="cc-type" class="h-input" style="width: 100px;"><option value="Days">Days</option><option value="Hours">Hours</option></select></div><br><button class="btn" style="background: #f39c12;" onclick="HabitTracker.startCustomChallenge()">Start Custom Challenge</button><button class="btn" style="background: #555; margin-left: 10px;" onclick="HabitTracker.closeModals()">Cancel</button></div></div>
        `;
        
        container.innerHTML = html;
    }

    // --- State Driven UI Switches ---
    function toggleHistoryView() {
        activeView = activeView === 'main' ? 'history' : 'main';
        render();
    }

    function switchTab(tab) {
        activeHistoryTab = tab;
        render();
    }

    function renderHistoryList(type) {
        let html = '';
        let activeList = type === 'good' ? state.goodHabits : state.badHabits;
        let deletedList = type === 'good' ? state.deletedGoodHabits : state.deletedBadHabits;
        let cls = type === 'good' ? 'hist-gh' : 'hist-bh';

        const generateLog = (h, isDeleted) => {
            let editLogs = (h.editHistory && h.editHistory.length > 0) 
                ? h.editHistory.map(e => `<li><small style="color:#aaa">${formatFullDateTime(e.time)}:</small> ${e.log}</li>`).join('') 
                : `<li style="color:#666; font-size:12px;">No edits.</li>`;
            
            let extraData = '';
            if (type === 'good') {
                let totalTicks = 0;
                if(h.history) Object.values(h.history).forEach(arr => totalTicks += arr.length);
                extraData = `<div style="font-size:13px; color:#2ecc71; margin-bottom:10px;">Total Repetitions: ${totalTicks}</div>`;
            } else {
                let allTriggers = [];
                if(h.history) {
                    for(let date in h.history) {
                        if(h.history[date].fails) {
                            h.history[date].fails.forEach(f => {
                                allTriggers.push(`<li><strong style="color:#e74c3c">[${date} ${f.time}]</strong> ${f.trigger}</li>`);
                            });
                        }
                    }
                }
                extraData = `<h5 style="margin:10px 0 5px 0; color:#e74c3c;">Trigger Log (${allTriggers.length})</h5>
                             <ul style="font-size:13px; padding-left:20px; color:#ddd; max-height:150px; overflow-y:auto; background:#1a1a1a; padding-top:10px; border-radius:5px;">
                                ${allTriggers.length>0 ? allTriggers.join('') : '<li style="color:#666; list-style:none;">No triggers recorded.</li>'}
                             </ul>`;
            }

            return `
                <div class="hist-log-card ${isDeleted ? 'hist-del' : cls}">
                    <div style="display:flex; justify-content:space-between;">
                        <h3 style="margin:0 0 5px 0; color:white;">${h.name} ${isDeleted ? '<span style="color:#ff4757; font-size:12px;">(DELETED)</span>' : ''}</h3>
                        <small style="color:#888;">Created: ${formatFullDateTime(h.createdAtTimestamp)}</small>
                    </div>
                    ${h.details ? `<div style="font-size:13px; color:#aaa; margin-bottom:5px;">Details: ${h.details}</div>` : ''}
                    ${extraData}
                    <h5 style="margin:10px 0 5px 0; color:#888;">Edit History</h5>
                    <ul style="font-size:12px; color:#ccc; padding-left:20px; margin:0;">${editLogs}</ul>
                    ${isDeleted ? `<div style="margin-top:10px; font-size:12px; color:#ff4757;">Deleted at: ${formatFullDateTime(h.deletedAt)}</div>` : ''}
                </div>
            `;
        };

        if(activeList.length > 0) {
            html += `<h4 style="color:#fff;">Active Habits</h4>` + activeList.map(h => generateLog(h, false)).join('');
        }
        if(deletedList.length > 0) {
            html += `<h4 style="color:#888; margin-top:30px;">Deleted Habits (>24 Hrs Old)</h4>` + deletedList.map(h => generateLog(h, true)).join('');
        }
        
        if(html === '') return `<p style="color:#666; text-align:center; padding: 20px;">No history data found.</p>`;
        return html;
    }

    function renderChallenges() {
        if (!state.activeChallenge) {
            let cardsHtml = `<div style="display: flex; flex-wrap: wrap; gap: 15px;">`;
            cardsHtml += `
                <div class="challenge-card" onclick="HabitTracker.openModal('modal-custom-challenge')" style="border-color: #f39c12;">
                    <h4 style="margin: 0 0 5px 0; color: #f39c12;">➕ Add Custom Challenge</h4>
                    <small style="color: #aaa;">Create your own rules</small><br>
                    <small style="color: #fff; background: #444; padding: 2px 5px; border-radius: 3px; display: inline-block; margin-top: 8px;">Custom</small>
                </div>`;
            for (let key in CHALLENGES) {
                let c = CHALLENGES[key];
                cardsHtml += `
                    <div class="challenge-card" onclick="HabitTracker.setupPredefinedChallenge('${key}')">
                        <h4 style="margin: 0 0 5px 0; color: #3498db;">${c.title}</h4>
                        <small style="color: #aaa;">${c.tagline}</small><br>
                        <small style="color: #fff; background: #444; padding: 2px 5px; border-radius: 3px; display: inline-block; margin-top: 8px;">${c.duration} ${c.durationType}</small>
                    </div>`;
            }
            return cardsHtml + `</div>`;
        } else {
            let ac = state.activeChallenge;
            let rulesList = ac.rules.map(r => `<li>${r}</li>`).join('');
            let gridHtml = `<div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 15px;">`;
            for(let i=0; i<ac.duration; i++) {
                let isDone = ac.progress[i];
                let bg = isDone ? '#27ae60' : '#333';
                let content = isDone ? `<span style="color:red; font-size:24px; font-weight:bold;">❌</span>` : i+1;
                gridHtml += `<div class="challenge-box" style="background: ${bg};" onclick="HabitTracker.tickChallengeDay(${i})">${content}</div>`;
            }
            gridHtml += `</div>`;
            return `
                <div style="background: #222; padding: 20px; border: 1px solid #3498db; border-radius: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div>
                            <h3 style="color: #3498db; margin-top: 0;">Active: ${ac.title}</h3>
                            <p style="font-size: 13px; color: #aaa; margin: 0;">${ac.tagline} (${ac.duration} ${ac.durationType})</p>
                            <ul style="color: #ccc; margin: 10px 0;">${rulesList}</ul>
                        </div>
                        <button onclick="HabitTracker.abandonChallenge()" style="background: transparent; color: #e74c3c; border: 1px solid #e74c3c; padding: 8px 12px; border-radius: 4px; cursor: pointer;">Abandon</button>
                    </div>
                    ${gridHtml}
                </div>`;
        }
    }

    // --- Good Habit Logic ---
    function openEditGoodHabit(index) {
        editingHabitIndex = index;
        editingHabitType = 'good';
        let h = state.goodHabits[index];
        document.getElementById('gh-modal-title').innerText = "Edit Good Habit";
        document.getElementById('gh-name').value = h.name;
        document.getElementById('gh-details').value = h.details || '';
        document.getElementById('gh-reps').value = h.repetitions || 1;
        
        let dateInput = document.getElementById('gh-start');
        dateInput.value = h.start;
        dateInput.disabled = true; 
        dateInput.style.opacity = '0.5';

        openModal('modal-good');
    }

    function saveGoodHabit() {
        const name = document.getElementById('gh-name').value;
        const details = document.getElementById('gh-details').value;
        const reps = parseInt(document.getElementById('gh-reps').value) || 1;
        if(!name) return alert("Name is required!");

        if (editingHabitIndex !== null && editingHabitType === 'good') {
            let h = state.goodHabits[editingHabitIndex];
            let changes = [];
            if(h.name !== name) changes.push(`Name: '${h.name}' to '${name}'`);
            if(h.details !== details) changes.push(`Details updated`);
            if(h.repetitions !== reps) changes.push(`Reps: '${h.repetitions}' to '${reps}'`);
            
            if(changes.length > 0) {
                h.editHistory.push({ time: Date.now(), log: changes.join(' | ') });
                h.name = name; h.details = details; h.repetitions = reps;
                saveData();
            }
            closeModals();
        } else {
            const start = document.getElementById('gh-start').value;
            tempGoodHabit = { name, details, start, repetitions: reps, history: {}, createdAtTimestamp: Date.now(), editHistory: [] };
            if (start > getTodayStr()) { closeModals(); openModal('modal-tomorrow'); } 
            else { confirmGoodHabit(); }
        }
    }

    function confirmGoodHabit() {
        if(tempGoodHabit) { state.goodHabits.push(tempGoodHabit); tempGoodHabit = null; saveData(); closeModals(); }
    }

    function tickGood(index) {
        let h = state.goodHabits[index];
        let todayStr = getTodayStr();
        if(!h.history[todayStr]) h.history[todayStr] = [];

        if(h.history[todayStr].length >= h.repetitions) {
            h.history[todayStr] = []; 
        } else {
            h.history[todayStr].push(getExactTime()); 
            if(h.history[todayStr].length === h.repetitions) updateScore('good');
        }
        saveData(); 
    }

    // --- Bad Habit Logic ---
    function openEditBadHabit(index) {
        editingHabitIndex = index;
        editingHabitType = 'bad';
        let h = state.badHabits[index];
        document.getElementById('bh-modal-title').innerText = "Edit Bad Habit";
        document.getElementById('bh-name').value = h.name;
        document.getElementById('bh-duration').value = h.duration || '';
        openModal('modal-bad');
    }

    function saveBadHabit() {
        const name = document.getElementById('bh-name').value;
        const duration = document.getElementById('bh-duration').value;
        if(!name) return;

        if (editingHabitIndex !== null && editingHabitType === 'bad') {
            let h = state.badHabits[editingHabitIndex];
            let changes = [];
            if(h.name !== name) changes.push(`Name: '${h.name}' to '${name}'`);
            if(h.duration !== duration) changes.push(`Since duration updated`);
            if(changes.length > 0) {
                h.editHistory.push({ time: Date.now(), log: changes.join(' | ') });
                h.name = name; h.duration = duration;
                saveData();
            }
            closeModals();
        } else {
            state.badHabits.push({ name, duration, history: {}, createdAt: getTodayStr(), createdAtTimestamp: Date.now(), editHistory: [] });
            saveData();
            closeModals();
        }
    }
    
    function protectBadHabit(index) {
        let h = state.badHabits[index]; let todayStr = getTodayStr();
        if(!h.history[todayStr]) h.history[todayStr] = { protected: false, fails: [] };
        h.history[todayStr].protected = true; saveData();
    }

    function promptBadHabitTrigger(index) {
        pendingBadHabitIndex = index;
        document.getElementById('bh-trigger-text').value = '';
        openModal('modal-trigger');
        // Auto-focus functionality requested by user
        setTimeout(() => document.getElementById('bh-trigger-text').focus(), 100);
    }

    function submitBadHabitTrigger() {
        const triggerText = document.getElementById('bh-trigger-text').value;
        if (!triggerText.trim()) return alert("You must write your trigger or reason!");
        
        let h = state.badHabits[pendingBadHabitIndex]; let todayStr = getTodayStr();
        if(!h.history[todayStr]) h.history[todayStr] = { protected: false, fails: [] };

        h.history[todayStr].fails.push({ time: getExactTime(), trigger: triggerText });
        h.history[todayStr].protected = false;
        updateScore('bad'); pendingBadHabitIndex = null; closeModals();
    }

    // --- Deletion Logic with 24-Hour Rule ---
    function deleteHabit(type, index) {
        if(!confirm(`Are you sure you want to delete this ${type} habit?`)) return;
        
        let list = type === 'good' ? state.goodHabits : state.badHabits;
        let deletedList = type === 'good' ? state.deletedGoodHabits : state.deletedBadHabits;
        let h = list[index];

        // 24 Hour Check (86400000 ms)
        if (Date.now() - h.createdAtTimestamp > 86400000) {
            h.deletedAt = Date.now();
            deletedList.push(h); // Save permanently to history
        }
        
        list.splice(index, 1);
        saveData();
    }

    // --- Common Modals Reset ---
    function openModal(id) { 
        if(id === 'modal-good') {
            if(editingHabitIndex === null) {
                document.getElementById('gh-modal-title').innerText = "Add Good Habit";
                document.getElementById('gh-name').value = '';
                document.getElementById('gh-details').value = '';
                document.getElementById('gh-reps').value = 1;
                document.getElementById('gh-start').disabled = false;
                document.getElementById('gh-start').style.opacity = '1';
            }
        }
        if(id === 'modal-bad') {
            if(editingHabitIndex === null) {
                document.getElementById('bh-modal-title').innerText = "Add Bad Habit";
                document.getElementById('bh-name').value = '';
                document.getElementById('bh-duration').value = '';
            }
        }
        document.getElementById(id).style.display = 'flex'; 
    }
    
    function closeModals() { 
        document.querySelectorAll('.h-modal').forEach(m => m.style.display = 'none'); 
        editingHabitIndex = null;
        editingHabitType = null;
    }

    // --- Challenge Logic ---
    function setupPredefinedChallenge(k) { selectedChallengeKey = k; const c = CHALLENGES[k]; document.getElementById('c-title').innerText = c.title; document.getElementById('c-rules').value = c.rules.join('\n'); document.getElementById('c-duration').value = c.duration; document.getElementById('c-type').value = c.durationType; openModal('modal-challenge'); }
    function startPredefinedChallenge() { const title = document.getElementById('c-title').innerText; const rules = document.getElementById('c-rules').value.split('\n').filter(r => r.trim() !== ''); const dur = parseInt(document.getElementById('c-duration').value); const t = document.getElementById('c-type').value; createActiveChallenge(title, "Mental/Habit Program", dur, t, rules); }
    function startCustomChallenge() { const title = document.getElementById('cc-name').value; const tagline = document.getElementById('cc-purpose').value; const rules = document.getElementById('cc-rules').value.split('\n').filter(r => r.trim() !== ''); const dur = parseInt(document.getElementById('cc-duration').value); const t = document.getElementById('cc-type').value; if(!title || !dur || rules.length===0) return alert("Please fill Name, Rules, and Duration."); createActiveChallenge(title, tagline, dur, t, rules); }
    function createActiveChallenge(t, tag, dur, dType, rules) { state.activeChallenge = { title:t, tagline:tag, duration:dur, durationType:dType, rules, progress: new Array(dur).fill(false), currentStep: 0 }; saveData(); closeModals(); }
    function tickChallengeDay(sIdx) { if (sIdx !== state.activeChallenge.currentStep) return alert(`Focus on #${state.activeChallenge.currentStep + 1}`); if(confirm("Followed ALL rules?")) { state.activeChallenge.progress[sIdx] = true; state.activeChallenge.currentStep++; saveData(); if(state.activeChallenge.currentStep === state.activeChallenge.duration) { setTimeout(() => { alert("COMPLETE!"); updateScore('challenge_boost'); state.activeChallenge = null; saveData(); }, 300); } } else { if(confirm("Broke a rule? Resets entirely.")) { state.activeChallenge.progress = new Array(state.activeChallenge.duration).fill(false); state.activeChallenge.currentStep = 0; updateScore('challenge_fail'); } } }
    function abandonChallenge() { if(confirm("Abandon? Lowers score.")) { state.activeChallenge = null; updateScore('challenge_fail'); } }

    function init() { loadData(); render(); }
    document.addEventListener("DOMContentLoaded", init);

    return {
        init, render, openModal, closeModals, toggleHistoryView, switchTab,
        saveGoodHabit, confirmGoodHabit, tickGood, openEditGoodHabit,
        saveBadHabit, protectBadHabit, promptBadHabitTrigger, submitBadHabitTrigger, openEditBadHabit,
        deleteHabit,
        setupPredefinedChallenge, startPredefinedChallenge, startCustomChallenge, tickChallengeDay, abandonChallenge
    };
})();