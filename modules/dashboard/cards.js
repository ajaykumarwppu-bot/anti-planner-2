// ==========================================
// 2. DASHBOARD - CARDS.JS (UI & Trackers View) - UPDATED FOR INDEXEDDB
// ==========================================

const DashboardCards = (function() {
    // 1. INJECT STYLES
    const injectStyles = () => {
        if (document.getElementById('dash-cards-styles')) return;
        const style = document.createElement('style');
        style.id = 'dash-cards-styles';
        style.innerHTML = `
            /* Container styling managed by master CSS, focusing on internal cards here */
            .dash-section {
                background: #1a1a1a; border: 1px solid #333; border-radius: 10px;
                padding: 20px; margin-bottom: 25px; box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                font-family: 'Segoe UI', Arial, sans-serif; color: #e0e0e0;
            }
            .dash-section-header {
                font-size: 18px; font-weight: bold; text-transform: uppercase;
                margin-bottom: 15px; display: flex; align-items: center; gap: 10px;
            }
            .dash-section-header::after { content: ''; flex: 1; height: 1px; background: #444; }
            .sub-card { background: #222; border-left: 4px solid #1ddfed; padding: 15px; border-radius: 6px; margin-bottom: 10px; }
            .sub-title { font-size: 16px; font-weight: bold; color: #1ddfed; margin-bottom: 5px; }
            .sub-meta { font-size: 13px; color: #aaa; display: flex; justify-content: space-between; margin-top: 8px;}
            .sub-warning { color: #ff5555; font-weight: bold; }
            .goal-item { background: #252525; padding: 12px; border-radius: 6px; border-left: 4px solid #18e3f2; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
            .goal-item.done { opacity: 0.5; text-decoration: line-through; border-color: #4caf50; }
            .btn-done { background: #4caf50; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: bold; }
            .btn-done:hover { background: #388e3c; }
            .habit-split { display: flex; gap: 20px; }
            .habit-col { flex: 1; background: #222; padding: 15px; border-radius: 6px; }
            .habit-col h4 { margin-top: 0; border-bottom: 1px dashed #444; padding-bottom: 8px; }
            .habit-card { background: #2a2a2a; padding: 10px; border-radius: 4px; margin-bottom: 10px; border-left: 3px solid #cdf218; }
            .habit-card.bad { border-left-color: #ff5555; }
            .habit-meta { font-size: 11px; color: #888; margin-top: 6px; }
            .challenge-card { margin-top: 15px; background: #3a2218; border: 1px solid #ff9800; padding: 15px; border-radius: 6px; }
            .task-3col { display: flex; gap: 15px; }
            .task-col { flex: 1; background: #1e1e1e; padding: 15px; border-radius: 8px; border-top: 4px solid #555; }
            .col-high { border-top-color: #ff5555; } .col-med { border-top-color: #ffb86c; } .col-low { border-top-color: #8be9fd; }
            .task-col h4 { text-align: center; margin-top: 0; color: #eee; }
            .d-task-card { background: #282828; padding: 10px; border-radius: 4px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-start; font-size: 13px; }
            .d-task-card.done { opacity: 0.5; text-decoration: line-through; }
            .t-check { cursor: pointer; width: 18px; height: 18px; border: 2px solid #aaa; border-radius: 3px; display: inline-block; flex-shrink: 0; margin-left: 10px; }
            .d-task-card.done .t-check { background: #4caf50; border-color: #4caf50; }
        `;
        document.head.appendChild(style);
    };

    let allAppData = {};
    let todayStr = "";

    const makeDateString = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    
    const parseDate = (str) => {
        if (!str) return null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
            const parts = str.split('-');
            return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
        }
        let parsed = new Date(str);
        if (!isNaN(parsed.getTime())) return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
        return null;
    };

    const getDaysDifference = (startTs, endTs) => Math.ceil(Math.abs(endTs - startTs) / (1000 * 60 * 60 * 24));

    const isDateInRange = (targetStr, startStr, endStr) => {
        const t = parseDate(targetStr), start = parseDate(startStr), end = parseDate(endStr);
        if (!t) return false;
        if (start && end) return (t >= start && t <= end);
        if (start) return (t === start);
        return false;
    };

    // ⚡️ UPDATED: Now uses Storage.load (IndexedDB Cache) instead of localStorage
    const fetchData = () => {
        allAppData = {
            tasks: Storage.load('app_tasks') || {},
            planner: Storage.load('planner_data') || Storage.load('antiPlannerData') || { studyPlanner: [] },
            goals: Storage.load('goal_tracker_goals') || [],
            habits: Storage.load('antiplanner_habit_data') || { goodHabits: [], badHabits: [] },
            canvas: Storage.load('global_canvas_tasks') || []
        };
    };

    // ⚡️ UPDATED: Now uses Storage.save (IndexedDB)
    const saveData = (key, data) => {
        Storage.save(key, data);
        fetchData();
        renderCards();
    };

    // --- RENDER SECTIONS ---
    const renderSubjectTracker = () => {
        let html = `<div class="dash-section"><div class="dash-section-header" style="color:#1ddfed;">📚 Subject Tracker (Today's Classes)</div>`;
        let found = false;
        const t = parseDate(todayStr);

        if (allAppData.planner && allAppData.planner.studyPlanner) {
            allAppData.planner.studyPlanner.forEach(sub => {
                if (sub.chapters) {
                    sub.chapters.forEach(chap => {
                        if (isDateInRange(todayStr, chap.startDateTime, chap.endDateTime)) {
                            found = true;
                            const end = parseDate(chap.endDateTime);
                            let remaining = getDaysDifference(t, end);
                            let remText = remaining === 0 ? `<span class="sub-warning">DEADLINE IS TODAY! 🚩</span>` : `${remaining} days remaining`;

                            html += `
                                <div class="sub-card">
                                    <div class="sub-title">${sub.title.toUpperCase()} ➔ ${chap.title}</div>
                                    <div class="sub-meta">
                                        <span>Status: <b>In Progress</b></span>
                                        <span>Start: ${chap.startDateTime}</span>
                                        <span>Deadline: <b>${chap.endDateTime}</b></span>
                                    </div>
                                    <div class="sub-meta">${remText}</div>
                                </div>`;
                        }
                    });
                }
            });
        }
        if (!found) html += `<div style="color:#888;">No active chapters mapped for today.</div>`;
        html += `</div>`;
        return html;
    };

    const renderGoalTracker = () => {
        let html = `<div class="dash-section"><div class="dash-section-header" style="color:#18e3f2;">🎯 Goal Tracker (Today's Actionables)</div>`;
        let found = false;
        if (allAppData.canvas && Array.isArray(allAppData.canvas)) {
            allAppData.canvas.forEach((ctask, index) => {
                if (ctask.canvasId && (ctask.canvasId.includes('goal') || ctask.canvasId.startsWith('g_'))) {
                    let inRange = false;
                    if (ctask.dateRaw) {
                        const span = ctask.dateRaw.toLowerCase().split(' to ');
                        if (span.length === 2) {
                            inRange = isDateInRange(todayStr, span[0].replace(/ /g, '-'), span[1].replace(/ /g, '-'));
                        } else {
                            inRange = isDateInRange(todayStr, ctask.dateRaw.replace(/ /g, '-'), null);
                        }
                    }
                    if (inRange) {
                        found = true;
                        let isDone = ctask.isCompleted;
                        html += `
                            <div class="goal-item ${isDone ? 'done' : ''}">
                                <div>
                                    <div style="font-size:12px; color:#18e3f2;">Goal Source: ${ctask.canvasName || 'Main Goal'}</div>
                                    <div style="font-size:14px; font-weight:bold;">${ctask.taskName || ctask.category}</div>
                                    ${ctask.proof ? `<div style="font-size:11px; color:#aaa; margin-top:4px;">Proof: "${ctask.proof}"</div>` : ''}
                                </div>
                                ${!isDone ? `<button class="btn-done" onclick="DashboardCards.completeGoalTask(${index})">Mark Done</button>` : '✅ Completed'}
                            </div>`;
                    }
                }
            });
        }
        if (!found) html += `<div style="color:#888;">No goal targets set for today.</div>`;
        html += `</div>`;
        return html;
    };

    const renderHabitTracker = () => {
        let html = `<div class="dash-section"><div class="dash-section-header" style="color:#cdf218;">🌱 Habit Tracker</div><div class="habit-split">`;
        // Good Habits
        html += `<div class="habit-col"><h4 style="color:#4caf50;">Good Habits</h4>`;
        let gFound = false;
        if (allAppData.habits && allAppData.habits.goodHabits) {
            allAppData.habits.goodHabits.forEach((habit, idx) => {
                if (parseDate(todayStr) >= parseDate(habit.start)) {
                    gFound = true;
                    let repsDone = (habit.history && habit.history[todayStr]) ? habit.history[todayStr].length : 0;
                    let totalReps = parseInt(habit.repetitions) || 1;
                    let isDone = repsDone >= totalReps;
                    html += `
                        <div class="habit-card" style="border-left-color: ${isDone ? '#4caf50' : '#cdf218'}">
                            <div style="display:flex; justify-content:space-between;">
                                <strong>${habit.name}</strong>
                                ${!isDone ? `<button class="btn-done" style="background:#cdf218; color:#000;" onclick="DashboardCards.tickHabit(${idx})">+ Tick (${repsDone}/${totalReps})</button>` : '✅'}
                            </div>
                            <div class="habit-meta">Target: ${totalReps} Reps/Day</div>
                        </div>`;
                }
            });
        }
        if(!gFound) html += `<div style="color:#888; font-size:12px;">No good habits active.</div>`;
        html += `</div>`;

        // Bad Habits
        html += `<div class="habit-col"><h4 style="color:#ff5555;">Bad Habits (To Avoid)</h4>`;
        let bFound = false;
        if (allAppData.habits && allAppData.habits.badHabits) {
            allAppData.habits.badHabits.forEach(habit => {
                bFound = true;
                html += `<div class="habit-card bad"><strong>${habit.name}</strong><div class="habit-meta">Since: ${habit.createdAt} | Stay strong!</div></div>`;
            });
        }
        if(!bFound) html += `<div style="color:#888; font-size:12px;">No bad habits tracked.</div>`;
        html += `</div></div></div>`;
        return html;
    };

    const renderTaskTracker = () => {
        let html = `<div class="dash-section"><div class="dash-section-header" style="color:#caed1d;">📝 Task Tracker (Today's Priority Board)</div><div class="task-3col">`;
        let high = [], med = [], low = [];
        
        const extractTasks = (dateKey) => {
            if (allAppData.tasks && allAppData.tasks[dateKey]) {
                allAppData.tasks[dateKey].forEach((t, i) => {
                    let p = (t.priority || 'low').toLowerCase();
                    t._origIndex = i; t._origKey = dateKey;
                    if (p === 'high') high.push(t); else if (p === 'medium') med.push(t); else low.push(t);
                });
            }
        };

        extractTasks(todayStr);
        let altKey = new Date(todayStr.split('-')[0], todayStr.split('-')[1]-1, todayStr.split('-')[2]).toLocaleDateString();
        if (altKey !== todayStr) extractTasks(altKey);

        const buildTaskCol = (title, arr, colClass) => {
            let colHtml = `<div class="task-col ${colClass}"><h4>${title}</h4>`;
            if (arr.length === 0) colHtml += `<div style="color:#666; font-size:12px; text-align:center;">Empty</div>`;
            arr.forEach(t => {
                let isDone = t.status === "Completed";
                colHtml += `
                    <div class="d-task-card ${isDone ? 'done' : ''}">
                        <div style="flex:1;">
                            <b>${t.title}</b>
                            <div style="font-size:11px; color:#888; margin-top:4px;">${t.category} ${t.deadline ? `| ⏰ ${t.deadline}` : ''}</div>
                        </div>
                        <div class="t-check" onclick="DashboardCards.toggleTask('${t._origKey}', ${t._origIndex})"></div>
                    </div>`;
            });
            colHtml += `</div>`;
            return colHtml;
        };

        html += buildTaskCol("HIGH", high, "col-high");
        html += buildTaskCol("MEDIUM", med, "col-med");
        html += buildTaskCol("LOW", low, "col-low");
        html += `</div></div>`;
        return html;
    };

    // ⚡️ UPDATED: Added Import Button UI next to Export
    const renderLocalBackupUI = () => {
        return `
        <div class="dash-section" style="border-color: #bb86fc; background: #1a1a1a;">
            <div class="dash-section-header" style="color:#bb86fc;">💾 Local Data Management</div>
            <p style="color:#aaa; font-size:13px; margin-top:0; margin-bottom:15px;">Backup or restore your complete planner data securely.</p>
            <div style="display:flex; gap: 15px;">
                <button onclick="DashboardCards.downloadLocalBackup()" style="padding:10px 15px; background:#bb86fc; color:#000; border:none; border-radius:5px; font-weight:bold; cursor:pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.3); transition: 0.2s;">
                    📥 Export / Download Backup
                </button>
                
                <button onclick="DashboardCards.triggerImport()" style="padding:10px 15px; background:#1ddfed; color:#000; border:none; border-radius:5px; font-weight:bold; cursor:pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.3); transition: 0.2s;">
                    📤 Import Backup
                </button>
                <input type="file" id="import-file-input" accept=".json" style="display:none;" onchange="DashboardCards.importLocalBackup(event)">
            </div>
        </div>`;
    };

    // ⚡️ UPDATED: Now gets data directly from the new Storage Cache (IndexedDB)
    const downloadLocalBackup = () => {
        let data = JSON.stringify(Storage.cache); 
        let blob = new Blob([data], { type: "application/json" });
        let url = URL.createObjectURL(blob);
        let a = document.createElement('a');
        a.href = url;
        let dateStr = new Date().toISOString().split('T')[0];
        a.download = `NT_Planner_Backup_${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        alert("✅ Backup Successfully Downloaded to your computer!");
    };

    // 🌟 NEW FUNCTION: Triggers the hidden file input
    const triggerImport = () => {
        document.getElementById('import-file-input').click();
    };

    // 🌟 FIX: Smart Import Logic (Handles Double-Stringified JSON)
    const importLocalBackup = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                let importedData = JSON.parse(e.target.result);
                
                // अगर डेटा अभी भी टेक्स्ट (String) है, तो उसे एक बार और खोलें (Parse करें)
                if (typeof importedData === 'string') {
                    importedData = JSON.parse(importedData);
                }
                
                if(!confirm("Warning: This will overwrite your current data with the backup. Do you want to proceed?")) {
                    event.target.value = ''; // Reset file input
                    return;
                }

                // Loop through keys and save to IndexedDB via our new Storage system
                for (let key in importedData) {
                    let value = importedData[key];
                    // Old localStorage data is stringified. We parse it back into real objects for IndexedDB.
                    try {
                        if(typeof value === 'string') {
                            value = JSON.parse(value);
                        }
                    } catch(err) {
                        // If it's just a normal string, leave it as is
                    }
                    Storage.save(key, value);
                }

                alert("✅ Data Imported Successfully! The app will now reload to apply changes.");
                location.reload();

            } catch (error) {
                console.error("Import Error:", error);
                alert("❌ Error: Invalid backup file format.");
            }
        };
        reader.readAsText(file);
    };

    const renderCards = () => {
        const container = document.getElementById('dashboard-cards-container');
        if (!container) return;
        
        container.innerHTML = `
            ${renderSubjectTracker()}
            ${renderGoalTracker()}
            ${renderHabitTracker()}
            ${renderTaskTracker()}
            ${renderLocalBackupUI()}
        `;
    };

    // --- ACTION HANDLERS ---
    const completeGoalTask = (canvasIndex) => {
        let proof = prompt("Excellent! Please enter your proof of completion for this target:");
        if (proof !== null && proof.trim() !== "") {
            let canvasData = allAppData.canvas;
            canvasData[canvasIndex].isCompleted = true;
            canvasData[canvasIndex].proof = proof;
            saveData('global_canvas_tasks', canvasData);
        } else if (proof !== null) {
            alert("Proof is required to mark a goal target as completed!");
        }
    };

    const tickHabit = (habitIdx) => {
        let hData = allAppData.habits;
        let habit = hData.goodHabits[habitIdx];
        if (!habit.history) habit.history = {};
        if (!habit.history[todayStr]) habit.history[todayStr] = [];
        let timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        habit.history[todayStr].push(timeNow);
        saveData('antiplanner_habit_data', hData);
    };

    const toggleTask = (dateKey, taskIdx) => {
        let tData = allAppData.tasks;
        let currentStatus = tData[dateKey][taskIdx].status;
        tData[dateKey][taskIdx].status = (currentStatus === "Completed") ? "In Progress" : "Completed";
        saveData('app_tasks', tData);
    };

    // --- INITIALIZATION ---
    const init = () => {
        injectStyles();
        const d = new Date();
        todayStr = makeDateString(d.getFullYear(), d.getMonth(), d.getDate());
        fetchData();
        renderCards();
    };

    return { 
        init, 
        completeGoalTask, 
        tickHabit, 
        toggleTask,
        downloadLocalBackup,
        triggerImport,      // एक्सपोज़ किया गया
        importLocalBackup   // एक्सपोज़ किया गया
    };
})();