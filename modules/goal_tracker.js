// ==========================================
// Anti Planner 2 - Goal Tracker Module (UPDATED)
// With Editable Goals, History View, Arrows & Smart Daily Reset
// ==========================================

const GoalTracker = (function() {
    let goals = [];
    let activityLogs = {}; 
    
    // 🌟 NEW STATE VARIABLES
    let currentViewDate = new Date(); // ऐरो बटन से डेट बदलने के लिए
    let isHistoryView = false; // हिस्ट्री और एक्टिव व्यू के बीच स्विच करने के लिए

    function loadData() {
        const savedGoals = Storage.load('goal_tracker_goals');
        const savedLogs = Storage.load('goal_tracker_logs');
        
        if (savedGoals) { 
            // पुराने गोल्स में नए फीचर्स ऐड करने के लिए फॉलबैक
            goals = savedGoals.map(g => ({
                ...g,
                createdAt: g.createdAt || Date.now(),
                editHistory: g.editHistory || [],
                monthlyTargets: g.monthlyTargets.map(t => ({
                    ...t,
                    completedDates: t.completedDates || [] // डेली ट्रैकिंग के लिए
                }))
            }));
        } else { goals = []; }
        
        if (savedLogs) { activityLogs = savedLogs; } 
        else { activityLogs = {}; }
    }

    function saveData() {
        Storage.save('goal_tracker_goals', goals);
        Storage.save('goal_tracker_logs', activityLogs);
    }

    function getDateString(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    
    function getTodayString() {
        return getDateString(new Date());
    }

    // 🌟 UPDATED: जिस डेट को हम देख रहे हैं (ऐरो से), उसे सुंदर बनाना
    function getFormattedViewDate() {
        const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
        return currentViewDate.toLocaleDateString('en-IN', options);
    }

    function autoSyncFromCanvas(goal) {
        const globalTasks = Storage.load('global_canvas_tasks') || [];
        const canvasId = 'canvas_goal_' + goal.id;
        const myCanvasTasks = globalTasks.filter(t => t.canvasId === canvasId);
        let updated = false;

        myCanvasTasks.forEach(ct => {
            const exists = goal.monthlyTargets.find(t => t.text === ct.taskName && t.dateRaw === ct.dateRaw);
            if (!exists) {
                goal.monthlyTargets.push({
                    id: ct.id,
                    text: ct.taskName,
                    dateRaw: ct.dateRaw || '',
                    isDone: false,
                    completedDates: [], // 🌟 NEW: डेली टास्क के लिए एरे
                    proof: ''
                });
                updated = true;
            }
        });
        if (updated) saveData();
    }

    // 🌟 UPDATED: अब यह "आज" नहीं, बल्कि "Current View Date" (जो ऐरो से सेलेक्ट है) चेक करेगा
    function isTaskActiveForViewDate(dateRaw) {
        if (!dateRaw) return true; 
        
        const viewTime = currentViewDate.getTime();
        const parts = dateRaw.split('to').map(s => s.trim());
        
        function parseCanvasDate(str) {
            const p = str.split(' ');
            if (p.length === 3) {
                return new Date(p[2], parseInt(p[1]) - 1, p[0]).getTime();
            }
            return 0;
        }

        if (parts.length === 1) {
            const taskTime = parseCanvasDate(parts[0]);
            return taskTime === new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), currentViewDate.getDate()).getTime();
        } else if (parts.length === 2) {
            const startTime = parseCanvasDate(parts[0]);
            const endTime = parseCanvasDate(parts[1]);
            // टाइम को इग्नोर करके सिर्फ दिन चेक करने के लिए
            const checkTime = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), currentViewDate.getDate()).getTime();
            return checkTime >= startTime && checkTime <= endTime;
        }
        return false;
    }

    function showModal(htmlContent) {
        let modalContainer = document.getElementById('gt-custom-modal');
        if (!modalContainer) {
            modalContainer = document.createElement('div');
            modalContainer.id = 'gt-custom-modal';
            modalContainer.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:10000; display:flex; justify-content:center; align-items:center;';
            document.body.appendChild(modalContainer);
        }
        modalContainer.innerHTML = htmlContent;
        modalContainer.style.display = 'flex';
    }

    function closeModal() {
        const modalContainer = document.getElementById('gt-custom-modal');
        if (modalContainer) modalContainer.style.display = 'none';
    }

    function render() {
        const container = document.getElementById('view-goal');
        if (!container) return;

        const realToday = new Date();
        realToday.setHours(0,0,0,0);

        // 🌟 NEW: ऑटो-आर्काइव लॉजिक (डेडलाइन खत्म तो हिस्ट्री में)
        const activeGoals = [];
        const historyGoals = [];

        goals.forEach(goal => {
            const endDate = new Date(goal.deadline);
            endDate.setHours(0,0,0,0);
            if (realToday > endDate) {
                historyGoals.push(goal); // डेडलाइन पार हो गई
            } else {
                activeGoals.push(goal); // अभी चालू है
            }
        });

        const goalsToShow = isHistoryView ? historyGoals : activeGoals;
        const viewTitle = isHistoryView ? "🕰️ Goal History (Completed/Expired)" : "🎯 Active Goals";

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="color:${isHistoryView ? '#ffb86c' : '#bb86fc'}; margin:0;">${viewTitle}</h2>
                <div style="display:flex; gap:10px;">
                    <button onclick="GoalTracker.toggleView()" style="background:#2a2a2a; color:#fff; border:1px solid #444; padding:10px 15px; border-radius:5px; cursor:pointer;">
                        ${isHistoryView ? '🔙 Back to Active' : '🕰️ History'}
                    </button>
                    ${!isHistoryView ? `<button onclick="GoalTracker.addGoal()" style="background:#bb86fc; color:#000; font-weight:bold; border:none; padding:10px 20px; border-radius:5px; cursor:pointer;">+ Add New Goal</button>` : ''}
                </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:25px;">
        `;

        if (goalsToShow.length === 0) {
            html += `<p style="color:#aaa; font-style:italic;">No ${isHistoryView ? 'history' : 'goals'} found.</p>`;
        } else {
            goalsToShow.forEach(goal => {
                if (!isHistoryView) autoSyncFromCanvas(goal);

                const pledge = goal.pledge || 'weekly';
                const totalTargets = goal.monthlyTargets.length;
                const completedTargets = goal.monthlyTargets.filter(t => t.isDone || t.completedDates.length > 0).length;
                let baseProgress = totalTargets > 0 ? Math.round((completedTargets / totalTargets) * 100) : 0;

                const startDate = new Date(goal.startDate);
                const endDate = new Date(goal.deadline);
                
                let totalDaysText = "";
                let totalDays = 0;
                let isDateValid = true;

                if (startDate > endDate) {
                    isDateValid = false;
                    totalDaysText = ` <span style="color:#ff5555;">(Date Error)</span>`;
                } else {
                    const timeDiff = endDate.getTime() - startDate.getTime();
                    totalDays = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
                    totalDaysText = ` - Total: ${totalDays} Days`;
                }

                const timePassed = realToday.getTime() - startDate.getTime();
                const daysPassed = Math.max(0, Math.floor(timePassed / (1000 * 3600 * 24)));
                let expected = 0;
                if (pledge === 'daily') expected = daysPassed;
                else if (pledge === 'weekly') expected = Math.floor(daysPassed / 7);
                else if (pledge === 'monthly') expected = Math.floor(daysPassed / 30);

                let penalty = 0;
                if (expected > completedTargets) penalty = (expected - completedTargets) * 5; 
                let finalProgress = Math.max(0, baseProgress - penalty);
                let penaltyHtml = penalty > 0 ? `<span style="color:#ff5555; margin-left:10px;">📉 Penalty: -${penalty}%</span>` : '';

                html += `
                    <div style="background:#121212; border:1px solid #333; border-left:4px solid ${isHistoryView ? '#ffb86c' : '#bb86fc'}; border-radius:8px; padding:20px; position:relative;">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:15px;">
                            <div>
                                <h3 style="color:#fff; margin:0 0 5px 0; font-size:22px;">${goal.name}</h3>
                                <div style="color:#888; font-size:12px; display:flex; gap:15px; flex-wrap:wrap;">
                                    <span>🗓️ Start: ${goal.startDate}</span>
                                    <span>🏁 Deadline: ${goal.deadline}</span>
                                    <span style="color:#03dac6;">🔄 Pledge: ${pledge.toUpperCase()}</span>
                                </div>
                            </div>
                            <div style="display:flex; gap:10px;">
                                ${!isHistoryView ? `
                                <button onclick="FreeCanvasManager.openCanvas('canvas_goal_${goal.id}', '${goal.name}')" style="background:#2a2a2a; color:#bb86fc; border:1px solid #bb86fc; padding:8px 12px; border-radius:5px; cursor:pointer; font-weight:bold; font-size:13px;">🎨 Canvas</button>
                                <button onclick="GoalTracker.editGoal('${goal.id}')" style="background:none; border:none; color:#ffb86c; cursor:pointer; font-size:18px;" title="Edit Goal">✏️</button>
                                ` : ''}
                                <button onclick="GoalTracker.deleteGoal('${goal.id}')" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:18px;" title="Delete">🗑️</button>
                            </div>
                        </div>

                        ${isHistoryView && goal.editHistory && goal.editHistory.length > 0 ? `
                        <div style="background:#222; padding:10px; border-radius:5px; margin-bottom:15px; font-size:11px; color:#aaa; max-height:100px; overflow-y:auto;">
                            <strong style="color:#ffb86c;">Edit History:</strong><br>
                            ${goal.editHistory.map(h => `- ${h}`).join('<br>')}
                        </div>
                        ` : ''}

                        <div style="background:#1a1a1a; border:1px solid #222; border-radius:6px; padding:15px; margin-bottom:20px;">
                            <h4 style="color:#ffb86c; margin:0 0 10px 0; font-size:13px;">🔥 The Journey (Every Day Matters)${totalDaysText}</h4>
                            <div style="display:flex; flex-wrap:wrap; gap:3px; max-height:150px; overflow-y:auto; padding-right:5px;">
                `;

                if (isDateValid) {
                    for (let i = 0; i < totalDays; i++) {
                        const d = new Date(startDate);
                        d.setDate(d.getDate() + i);
                        d.setHours(0,0,0,0);
                        
                        const dateStr = getDateString(d);
                        const logKey = `${goal.id}_${dateStr}`;
                        const hasActivity = activityLogs[logKey];
                        
                        let boxColor = '#222', borderColor = '#333', tooltip = `${dateStr} (Future)`;

                        if (hasActivity) {
                            boxColor = '#03dac6'; borderColor = '#029b8c'; tooltip = `${dateStr} (Worked on it! ✅)`;
                        } else if (d < realToday) {
                            boxColor = '#121212'; borderColor = '#ff5555'; tooltip = `${dateStr} (Zero Day ❌)`;
                        } else if (d.getTime() === realToday.getTime()) {
                            boxColor = '#ffb86c'; borderColor = '#cc9356'; tooltip = `${dateStr} (TODAY)`;
                        }
                        html += `<div title="${tooltip}" style="width:8px; height:8px; background:${boxColor}; border:1px solid ${borderColor}; border-radius:1px; cursor:help;"></div>`;
                    }
                }

                html += `</div></div>`;

                if (!isHistoryView) {
                    html += `
                        <div style="background:#1e1e1e; border:1px solid #444; border-radius:6px; padding:15px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                                <!-- 🌟 NEW: ARROW NAVIGATION FOR DATES -->
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <button onclick="GoalTracker.changeDate(-1)" style="background:#333; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">◀</button>
                                    <h4 style="color:#03dac6; margin:0; font-size:15px; text-align:center; min-width:180px;">
                                        🎯 Actions - <span style="color:#fff; font-size:13px; font-weight:normal;">${getFormattedViewDate()}</span>
                                    </h4>
                                    <button onclick="GoalTracker.changeDate(1)" style="background:#333; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">▶</button>
                                </div>
                                <button onclick="GoalTracker.addTarget('${goal.id}')" style="background:#333; color:#fff; border:none; padding:5px 10px; border-radius:4px; font-size:12px; cursor:pointer;">+ Manual Task</button>
                            </div>
                            <div style="display:flex; flex-direction:column; gap:10px;">
                    `;

                    // 🌟 SMART FILTER FOR VIEW DATE
                    const activeTasksForView = goal.monthlyTargets.filter(target => isTaskActiveForViewDate(target.dateRaw));
                    const viewDateStr = getDateString(currentViewDate);

                    if (activeTasksForView.length === 0) {
                        html += `<div style="color:#666; font-size:12px; font-style:italic;">No tasks active for ${getFormattedViewDate()}.</div>`;
                    } else {
                        activeTasksForView.forEach(target => {
                            // 🌟 NEW: SMART PLEDGE LOGIC (डेली के लिए अलग, वीकली/मंथली के लिए अलग)
                            let isTaskDoneForViewDate = false;
                            
                            if (pledge === 'daily') {
                                // अगर डेली है, तो चेक करो कि क्या आज की डेट completedDates एरे में है?
                                isTaskDoneForViewDate = target.completedDates && target.completedDates.includes(viewDateStr);
                            } else {
                                // वीकली/मंथली में एक बार हो गया तो हो गया
                                isTaskDoneForViewDate = target.isDone;
                            }

                            const textStyle = isTaskDoneForViewDate ? 'text-decoration:line-through; color:#666;' : 'color:#ddd;';
                            html += `
                                <div style="background:#121212; border:1px solid #333; padding:10px; border-radius:5px;">
                                    <div style="display:flex; align-items:center; gap:10px;">
                                        <button onclick="GoalTracker.toggleTarget('${goal.id}', '${target.id}')" style="background:none; border:none; font-size:20px; cursor:pointer; padding:0; line-height:1;">${isTaskDoneForViewDate ? '✅' : '⬜'}</button>
                                        <div style="flex:1;">
                                            <div style="font-size:14px; ${textStyle}">${target.text}</div>
                                            ${target.dateRaw ? `<div style="font-size:11px; color:#bb86fc; margin-top:2px;">📅 Range: ${target.dateRaw}</div>` : ''}
                                        </div>
                                        <button onclick="GoalTracker.deleteTarget('${goal.id}', '${target.id}')" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:14px;">✖</button>
                                    </div>
                            `;
                            
                            if (isTaskDoneForViewDate && target.proof) {
                                html += `
                                    <div style="margin-top:10px; margin-left:30px; padding:8px 12px; background:#2a2a2a; border-left:3px solid #03dac6; border-radius:4px; font-size:12px; color:#aaa;">
                                        <strong style="color:#fff;">Proof:</strong> ${target.proof}
                                    </div>
                                `;
                            }
                            html += `</div>`;
                        });
                    }
                    html += `</div></div>`;
                }
                html += `</div>`;
            });
        }
        html += `</div>`;
        container.innerHTML = html;
    }

    return {
        init: function() {
            loadData();
            if(document.getElementById('view-goal').style.display !== 'none') { render(); }
        },
        refresh: function() { render(); },
        closeModal: function() { closeModal(); },

        // 🌟 NEW: View Toggle and Date Change Functions
        toggleView: function() {
            isHistoryView = !isHistoryView;
            render();
        },
        changeDate: function(days) {
            currentViewDate.setDate(currentViewDate.getDate() + days);
            render();
        },

        addGoal: function() {
            const today = getTodayString();
            const html = `
                <div style="background:#2a2a2a; padding:25px; border-radius:10px; border:1px solid #bb86fc; width:320px;">
                    <h3 style="color:#fff; margin:0 0 15px 0;">📝 Add New Goal</h3>
                    <input type="text" id="mod-goal-name" placeholder="Goal Name" style="width:100%; padding:10px; margin-bottom:10px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                    <div style="display:flex; gap:10px; margin-bottom:10px;">
                        <div style="flex:1;">
                            <label style="color:#888; font-size:11px;">Start Date</label>
                            <input type="date" id="mod-goal-start" value="${today}" style="width:100%; padding:8px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                        </div>
                        <div style="flex:1;">
                            <label style="color:#888; font-size:11px;">Deadline</label>
                            <input type="date" id="mod-goal-end" style="width:100%; padding:8px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                        </div>
                    </div>
                    <label style="color:#888; font-size:11px;">Your Pledge</label>
                    <select id="mod-goal-pledge" style="width:100%; padding:10px; margin-bottom:20px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                        <option value="daily">Daily (Every single day)</option>
                        <option value="weekly" selected>Weekly (At least once a week)</option>
                        <option value="monthly">Monthly (At least once a month)</option>
                    </select>
                    <div style="display:flex; justify-content:flex-end; gap:10px;">
                        <button onclick="GoalTracker.closeModal()" style="padding:8px 15px; border:none; border-radius:5px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                        <button onclick="GoalTracker.saveNewGoal()" style="padding:8px 15px; border:none; border-radius:5px; background:#bb86fc; color:#000; font-weight:bold; cursor:pointer;">Save</button>
                    </div>
                </div>
            `;
            showModal(html);
        },

        saveNewGoal: function() {
            const name = document.getElementById('mod-goal-name').value.trim();
            const start = document.getElementById('mod-goal-start').value;
            const end = document.getElementById('mod-goal-end').value;
            const pledge = document.getElementById('mod-goal-pledge').value;
            
            if (!name || !end) return alert("Name and Deadline are required!");
            const newGoalId = 'g_' + Date.now();

            const initialNode = [{
                id: 'n1', text: `@goal ${name}\n\nType @task followed by @date here!`,
                x: 4800, y: 4800, w: 250, h: 100, color: '#1e1e1e'
            }];
            Storage.save('canvas_goal_' + newGoalId + '_nodes', initialNode);
            Storage.save('canvas_goal_' + newGoalId + '_edges', []);

            goals.push({
                id: newGoalId,
                name: name, startDate: start, deadline: end, pledge: pledge,
                createdAt: Date.now(), // 🌟 NEW
                editHistory: [],       // 🌟 NEW
                monthlyTargets: []
            });

            saveData(); closeModal(); render();
        },

        // 🌟 NEW: Edit Goal Function
        editGoal: function(goalId) {
            const goal = goals.find(g => g.id === goalId);
            if(!goal) return;

            const html = `
                <div style="background:#2a2a2a; padding:25px; border-radius:10px; border:1px solid #ffb86c; width:320px;">
                    <h3 style="color:#ffb86c; margin:0 0 15px 0;">✏️ Edit Goal</h3>
                    <input type="text" id="edit-goal-name" value="${goal.name}" style="width:100%; padding:10px; margin-bottom:10px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                    <div style="display:flex; gap:10px; margin-bottom:10px;">
                        <div style="flex:1;">
                            <label style="color:#888; font-size:11px;">Start Date</label>
                            <input type="date" id="edit-goal-start" value="${goal.startDate}" style="width:100%; padding:8px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                        </div>
                        <div style="flex:1;">
                            <label style="color:#888; font-size:11px;">Deadline</label>
                            <input type="date" id="edit-goal-end" value="${goal.deadline}" style="width:100%; padding:8px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                        </div>
                    </div>
                    <label style="color:#888; font-size:11px;">Your Pledge</label>
                    <select id="edit-goal-pledge" style="width:100%; padding:10px; margin-bottom:20px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                        <option value="daily" ${goal.pledge === 'daily' ? 'selected' : ''}>Daily</option>
                        <option value="weekly" ${goal.pledge === 'weekly' ? 'selected' : ''}>Weekly</option>
                        <option value="monthly" ${goal.pledge === 'monthly' ? 'selected' : ''}>Monthly</option>
                    </select>
                    <div style="display:flex; justify-content:flex-end; gap:10px;">
                        <button onclick="GoalTracker.closeModal()" style="padding:8px 15px; border:none; border-radius:5px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                        <button onclick="GoalTracker.saveEditGoal('${goal.id}')" style="padding:8px 15px; border:none; border-radius:5px; background:#ffb86c; color:#000; font-weight:bold; cursor:pointer;">Update</button>
                    </div>
                </div>
            `;
            showModal(html);
        },

        // 🌟 NEW: Save Edit & History Tracking Logic
        saveEditGoal: function(goalId) {
            const goal = goals.find(g => g.id === goalId);
            if(!goal) return;

            const newName = document.getElementById('edit-goal-name').value.trim();
            const newStart = document.getElementById('edit-goal-start').value;
            const newEnd = document.getElementById('edit-goal-end').value;
            const newPledge = document.getElementById('edit-goal-pledge').value;

            if (!newName || !newEnd) return alert("Name and Deadline are required!");

            // Check if 24 hours have passed since creation
            const hoursPassed = (Date.now() - goal.createdAt) / (1000 * 60 * 60);
            if (hoursPassed > 24) {
                let changes = [];
                if(goal.name !== newName) changes.push(`Name: ${goal.name} ➡️ ${newName}`);
                if(goal.startDate !== newStart) changes.push(`Start: ${goal.startDate} ➡️ ${newStart}`);
                if(goal.deadline !== newEnd) changes.push(`Deadline: ${goal.deadline} ➡️ ${newEnd}`);
                if(goal.pledge !== newPledge) changes.push(`Pledge: ${goal.pledge} ➡️ ${newPledge}`);

                if (changes.length > 0) {
                    const timeString = new Date().toLocaleString('en-IN');
                    goal.editHistory.push(`[${timeString}] Modified: ${changes.join(', ')}`);
                }
            }

            goal.name = newName;
            goal.startDate = newStart;
            goal.deadline = newEnd;
            goal.pledge = newPledge;

            saveData(); closeModal(); render();
        },

        deleteGoal: function(goalId) {
            const html = `
                <div style="background:#2a2a2a; padding:25px; border-radius:10px; border:1px solid #ff5555; width:300px; text-align:center;">
                    <h3 style="color:#ff5555; margin:0 0 10px 0;">⚠️ Delete Goal?</h3>
                    <p style="color:#ccc; font-size:13px; margin-bottom:20px;">This will destroy all your progress for this goal.</p>
                    <div style="display:flex; justify-content:center; gap:10px;">
                        <button onclick="GoalTracker.closeModal()" style="padding:8px 15px; border:none; border-radius:5px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                        <button onclick="GoalTracker.confirmDeleteGoal('${goalId}')" style="padding:8px 15px; border:none; border-radius:5px; background:#ff5555; color:#fff; font-weight:bold; cursor:pointer;">Yes, Delete</button>
                    </div>
                </div>
            `;
            showModal(html);
        },

        confirmDeleteGoal: function(goalId) {
            goals = goals.filter(g => g.id !== goalId);
            Storage.remove('canvas_goal_' + goalId + '_nodes');
            Storage.remove('canvas_goal_' + goalId + '_edges');
            saveData(); closeModal(); render();
        },

        addTarget: function(goalId) {
            const html = `
                <div style="background:#2a2a2a; padding:25px; border-radius:10px; border:1px solid #bb86fc; width:300px;">
                    <h3 style="color:#fff; margin:0 0 10px 0;">➕ Add Task Manually</h3>
                    <input type="text" id="mod-target-text" placeholder="What's the task?" style="width:100%; padding:10px; margin-bottom:20px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box;">
                    <div style="display:flex; justify-content:flex-end; gap:10px;">
                        <button onclick="GoalTracker.closeModal()" style="padding:8px 15px; border:none; border-radius:5px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                        <button onclick="GoalTracker.saveTarget('${goalId}')" style="padding:8px 15px; border:none; border-radius:5px; background:#bb86fc; color:#000; font-weight:bold; cursor:pointer;">Add</button>
                    </div>
                </div>
            `;
            showModal(html);
        },

        saveTarget: function(goalId) {
            const text = document.getElementById('mod-target-text').value.trim();
            if (!text) return;
            const goal = goals.find(g => g.id === goalId);
            if (goal) {
                goal.monthlyTargets.push({ id: 't_' + Date.now(), text: text, dateRaw: '', isDone: false, completedDates: [], proof: '' });
                saveData(); closeModal(); render();
            }
        },

        deleteTarget: function(goalId, targetId) {
            const html = `
                <div style="background:#2a2a2a; padding:20px; border-radius:10px; border:1px solid #ff5555; width:280px; text-align:center;">
                    <h4 style="color:#ff5555; margin:0 0 10px 0;">Delete Task?</h4>
                    <div style="display:flex; justify-content:center; gap:10px;">
                        <button onclick="GoalTracker.closeModal()" style="padding:6px 12px; border:none; border-radius:4px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                        <button onclick="GoalTracker.confirmDeleteTarget('${goalId}', '${targetId}')" style="padding:6px 12px; border:none; border-radius:4px; background:#ff5555; color:#fff; font-weight:bold; cursor:pointer;">Delete</button>
                    </div>
                </div>
            `;
            showModal(html);
        },

        confirmDeleteTarget: function(goalId, targetId) {
            const goal = goals.find(g => g.id === goalId);
            if (goal) { 
                goal.monthlyTargets = goal.monthlyTargets.filter(t => t.id !== targetId); 
                saveData(); closeModal(); render(); 
            }
        },

        toggleTarget: function(goalId, targetId) {
            const goal = goals.find(g => g.id === goalId);
            if (!goal) return;
            const target = goal.monthlyTargets.find(t => t.id === targetId);
            if (!target) return;

            const viewDateStr = getDateString(currentViewDate);
            
            // 🌟 SMART PLEDGE CHECK FOR TOGGLE
            let isTaskDoneForViewDate = false;
            if (goal.pledge === 'daily') {
                isTaskDoneForViewDate = target.completedDates && target.completedDates.includes(viewDateStr);
            } else {
                isTaskDoneForViewDate = target.isDone;
            }

            if (!isTaskDoneForViewDate) {
                const html = `
                    <div style="background:#2a2a2a; padding:25px; border-radius:10px; border:1px solid #03dac6; width:300px;">
                        <h3 style="color:#03dac6; margin:0 0 10px 0;">✅ Proof of Work</h3>
                        <p style="color:#aaa; font-size:12px; margin-bottom:10px;">For date: ${getFormattedViewDate()}</p>
                        <textarea id="mod-proof-text" rows="3" style="width:100%; padding:10px; background:#111; color:#fff; border:1px solid #444; border-radius:5px; box-sizing:border-box; margin-bottom:15px; font-family:inherit;"></textarea>
                        <div style="display:flex; justify-content:flex-end; gap:10px;">
                            <button onclick="GoalTracker.closeModal()" style="padding:8px 15px; border:none; border-radius:5px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                            <button onclick="GoalTracker.submitProof('${goalId}', '${targetId}')" style="padding:8px 15px; border:none; border-radius:5px; background:#03dac6; color:#000; font-weight:bold; cursor:pointer;">Submit</button>
                        </div>
                    </div>
                `;
                showModal(html);
            } else {
                const html = `
                    <div style="background:#2a2a2a; padding:20px; border-radius:10px; border:1px solid #ffb86c; width:280px; text-align:center;">
                        <h4 style="color:#ffb86c; margin:0 0 10px 0;">Undo Completion?</h4>
                        <p style="color:#aaa; font-size:12px; margin-bottom:15px;">Remove proof for ${getFormattedViewDate()}</p>
                        <div style="display:flex; justify-content:center; gap:10px;">
                            <button onclick="GoalTracker.closeModal()" style="padding:6px 12px; border:none; border-radius:4px; background:#444; color:#fff; cursor:pointer;">Cancel</button>
                            <button onclick="GoalTracker.undoTarget('${goalId}', '${targetId}')" style="padding:6px 12px; border:none; border-radius:4px; background:#ffb86c; color:#000; font-weight:bold; cursor:pointer;">Undo</button>
                        </div>
                    </div>
                `;
                showModal(html);
            }
        },

        submitProof: function(goalId, targetId) {
            const proof = document.getElementById('mod-proof-text').value.trim();
            const goal = goals.find(g => g.id === goalId);
            const target = goal.monthlyTargets.find(t => t.id === targetId);
            
            const viewDateStr = getDateString(currentViewDate);

            // 🌟 SMART PLEDGE SAVE
            if (goal.pledge === 'daily') {
                if(!target.completedDates) target.completedDates = [];
                if(!target.completedDates.includes(viewDateStr)) {
                    target.completedDates.push(viewDateStr);
                }
            } else {
                target.isDone = true;
            }
            
            target.proof = proof || "Completed with actions.";
            const logKey = `${goalId}_${viewDateStr}`;
            activityLogs[logKey] = true;
            
            saveData(); closeModal(); render();
        },

        undoTarget: function(goalId, targetId) {
            const goal = goals.find(g => g.id === goalId);
            const target = goal.monthlyTargets.find(t => t.id === targetId);
            const viewDateStr = getDateString(currentViewDate);

            // 🌟 SMART PLEDGE UNDO
            if (goal.pledge === 'daily') {
                if(target.completedDates) {
                    target.completedDates = target.completedDates.filter(d => d !== viewDateStr);
                }
            } else {
                target.isDone = false; 
            }
            
            target.proof = '';
            // Note: हम activityLogs से डिलीट नहीं कर रहे क्योंकि हो सकता है उसने कोई और टास्क किया हो आज।
            saveData(); closeModal(); render();
        }
    };
})();

document.addEventListener("DOMContentLoaded", () => {
    GoalTracker.init();
    const goalTab = document.getElementById('nav-goal');
    if (goalTab) { 
        goalTab.addEventListener('click', () => { 
            // 🌟 Tab बदलने पर हमेशा आज की डेट पर रीसेट हो जाए
            GoalTracker.changeDate(0); 
            GoalTracker.refresh(); 
        }); 
    }
});