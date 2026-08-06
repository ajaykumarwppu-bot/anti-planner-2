// ==========================================
// ANTI PLANNER 2 - MASTER CALENDAR MODULE
// (Ultimate Edition: Nested Subtasks, Priorities & Canvas Mapping)
// ==========================================

const AntiPlannerCalendar = (function() {
    // 1. INJECT ADVANCED STYLES (Includes Subtask Indentation & Priority Colors)
    const injectStyles = () => {
        if (document.getElementById('cal-master-styles')) return;
        const style = document.createElement('style');
        style.id = 'cal-master-styles';
        style.innerHTML = `
            .cal-master-wrapper {
                display: flex;
                width: 100%;
                height: 80vh;
                color: #e0e0e0;
                background-color: #121212;
                font-family: 'Segoe UI', Arial, sans-serif;
                box-sizing: border-box;
            }
            .cal-left {
                width: 55%;
                padding: 15px;
                border-right: 1px solid #333;
                box-sizing: border-box;
                overflow-y: auto;
            }
            .cal-right {
                width: 45%;
                padding: 15px;
                background: #181818;
                box-sizing: border-box;
                overflow-y: auto;
            }
            .cal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 15px;
            }
            .cal-header h2 {
                margin: 0;
                font-size: 22px;
                color: #ffffff;
                letter-spacing: 1px;
            }
            .cal-btn {
                background: #1e1e1e;
                color: #fff;
                border: 1px solid #444;
                padding: 6px 12px;
                border-radius: 4px;
                cursor: pointer;
            }
            .cal-btn:hover { background: #333; }
            .cal-grid {
                display: grid;
                grid-template-columns: repeat(7, 1fr);
                gap: 8px;
            }
            .cal-day {
                background: #1e1e1e;
                border: 1px solid #2a2a2a;
                border-radius: 6px;
                height: 75px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                cursor: pointer;
                position: relative;
                box-sizing: border-box;
            }
            .cal-day:hover {
                background: #2a2a2a;
                border-color: #555;
            }
            .cal-day.active-day {
                border: 2px solid #bb86fc !important;
                background: #231b30;
            }
            .cal-day.empty {
                background: transparent;
                border: none;
                cursor: default;
            }
            .day-number {
                font-size: 18px;
                font-weight: bold;
                color: #fff;
            }
            .day-name {
                font-size: 11px;
                color: #888;
                margin-top: 2px;
            }
            .task-badge {
                position: absolute;
                top: 4px;
                right: 4px;
                background: #ff5555;
                color: #fff;
                font-size: 10px;
                font-weight: bold;
                padding: 1px 5px;
                border-radius: 8px;
                z-index: 10;
            }
            .cal-right h3 {
                margin-top: 0;
                color: #bb86fc;
                border-bottom: 1px solid #333;
                padding-bottom: 8px;
                font-size: 18px;
            }
            .task-section {
                margin-bottom: 18px;
            }
            .section-title {
                font-size: 13px;
                color: #aaa;
                text-transform: uppercase;
                letter-spacing: 1px;
                margin-bottom: 8px;
                font-weight: bold;
            }
            
            /* NESTED GOAL BLOCK */
            .parent-goal-block {
                background: #1c1c1c;
                border: 1px solid #333;
                border-radius: 6px;
                padding: 10px;
                margin-bottom: 10px;
            }
            .parent-goal-title {
                font-size: 14px;
                color: #18e3f2;
                font-weight: bold;
                margin-bottom: 6px;
                border-bottom: 1px dashed #444;
                padding-bottom: 4px;
            }

            /* BASE TASK CARD */
            .task-card {
                background: #222;
                padding: 10px 12px;
                border-radius: 4px;
                margin-bottom: 6px;
                border-left: 4px solid #555;
                font-size: 13px;
                color: #e0e0e0;
                word-wrap: break-word;
            }
            
            /* Default Section Colors */
            .task-card.subj-card { border-left-color: #1ddfed; }
            .task-card.goal-card { border-left-color: #18e3f2; background: #282828; }
            .task-card.habit-card { border-left-color: #cdf218; }
            .task-card.canvas-card { border-left-color: #bb86fc; }
            
            /* TASK TRACER PRIORITY COLORS (NEW!) */
            .task-card.task-high { border-left-color: #ff5555 !important; }
            .task-card.task-medium { border-left-color: #ffb86c !important; }
            .task-card.task-low { border-left-color: #8be9fd !important; }
            
            /* SUBTASK STYLE ARCHITECTURE (NEW!) */
            .subtask-container {
                margin-left: 15px;
                border-left: 1px dashed #444;
                padding-left: 8px;
                margin-top: 4px;
            }
            .subtask-item {
                font-size: 12px;
                padding: 6px 8px;
                background: #1a1a1a;
                border-radius: 3px;
                margin-bottom: 3px;
                color: #ccc;
            }

            /* METADATA STRIP */
            .task-meta {
                font-size: 11px;
                color: #777;
                margin-top: 3px;
            }
            
            /* STATES */
            .task-card.deadline-card {
                background: rgba(255, 85, 85, 0.15) !important;
                border-left-color: #ff5555 !important;
                color: #ff9999 !important;
                font-weight: bold !important;
            }
            .task-card.done-state-card, .subtask-item.done-subtask {
                background: rgba(46, 125, 50, 0.15) !important;
                border-left-color: #4caf50 !important;
                color: #81c784 !important;
                text-decoration: line-through !important;
                opacity: 0.7;
            }
            .task-card.missed-state-card, .subtask-item.missed-subtask {
                background: rgba(211, 47, 47, 0.12) !important;
                border-left-color: #d32f2f !important;
                color: #ef9a9a !important;
            }
            
            .no-tasks {
                color: #555;
                font-style: italic;
                font-size: 12px;
            }
        `;
        document.head.appendChild(style);
    };

    let displayYear = new Date().getFullYear();
    let displayMonth = new Date().getMonth(); 
    let selectedDateStr = ""; 
    let allAppData = {};

    const makeDateString = (y, m, d) => {
        const mm = String(m + 1).padStart(2, '0');
        const dd = String(d).padStart(2, '0');
        return `${y}-${mm}-${dd}`;
    };

    const getPrettyDateStr = (dateStr) => {
        const p = dateStr.split('-');
        if(p.length !== 3) return dateStr;
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        return `${parseInt(p[2])} ${months[parseInt(p[1]) - 1]} ${p[0]}`;
    };

    const parseFlexibleDate = (str) => {
        if (!str) return null;
        str = str.trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
            const parts = str.split('-');
            return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
        }
        let parsed = new Date(str);
        if (!isNaN(parsed.getTime())) {
            return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
        }
        return null;
    };

    const cleanRawDateStr = (str) => {
        let chunk = str.trim().split(' ');
        if(chunk.length === 3) return `${chunk[2]}-${chunk[1]}-${chunk[0]}`;
        return str;
    };

    const isTargetInsideRange = (targetStr, startStr, endStr) => {
        const t = parseFlexibleDate(targetStr);
        const start = parseFlexibleDate(startStr);
        const end = parseFlexibleDate(endStr);
        if (!t) return false;
        if (start && end) return (t >= start && t <= end);
        if (start) return (t === start);
        return false;
    };

    const fetchAllData = () => {
        try {
            allAppData = {
                tasks: JSON.parse(localStorage.getItem('app_tasks') || '{}'),
                planner: JSON.parse(localStorage.getItem('planner_data') || localStorage.getItem('antiPlannerData') || '{"studyPlanner":[]}'),
                goals: JSON.parse(localStorage.getItem('goal_tracker_goals') || '[]'),
                habits: JSON.parse(localStorage.getItem('antiplanner_habit_data') || '{"goodHabits":[]}'),
                canvas: JSON.parse(localStorage.getItem('global_canvas_tasks') || '[]')
            };
        } catch (e) {
            console.error("Data fetch collapsed", e);
        }
    };

    // 4. MAP OBJECTIVES AND STATE FILTERS
    const getCombinedObjectives = (dateStr) => {
        let results = { subjects: [], goals: {}, habits: [], tasks: [], canvases: [] };
        
        const todayStr = makeDateString(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
        const isPastDate = parseFlexibleDate(dateStr) < parseFlexibleDate(todayStr);

        // A. Task Tracker (Advanced Priority & Deep Subtask Mapping)
        if (allAppData.tasks) {
            const fetchFromKey = (k) => {
                if (allAppData.tasks[k]) {
                    allAppData.tasks[k].forEach(t => {
                        if (t.title) {
                            let isDone = t.status === "Completed";
                            let isMissed = !isDone && isPastDate;
                            let isDeadline = t.deadline && t.deadline.includes(dateStr);

                            results.tasks.push({
                                text: t.title,
                                priority: (t.priority || 'low').toLowerCase(),
                                category: t.category || 'General',
                                deadlineTime: t.deadline || '',
                                subtasks: t.subtasks || [],
                                isDone: isDone,
                                isMissed: isMissed,
                                isDeadline: isDeadline
                            });
                        }
                    });
                }
            };
            fetchFromKey(dateStr);
            const alternateKey = new Date(dateStr.split('-')[0], dateStr.split('-')[1]-1, dateStr.split('-')[2]).toLocaleDateString();
            if (alternateKey !== dateStr) fetchFromKey(alternateKey);
        }

        // B. Subject Tracker
        if (allAppData.planner && allAppData.planner.studyPlanner) {
            allAppData.planner.studyPlanner.forEach(sub => {
                if (sub.chapters) {
                    sub.chapters.forEach(chap => {
                        if (isTargetInsideRange(dateStr, chap.startDateTime, chap.endDateTime)) {
                            let t = parseFlexibleDate(dateStr);
                            let start = parseFlexibleDate(chap.startDateTime);
                            let end = parseFlexibleDate(chap.endDateTime);
                            
                            let isStart = (t === start);
                            let isEnd = (t === end);
                            let statusText = isEnd ? "(Deadline)" : (isStart ? "(Start)" : "(In Progress)");
                            
                            results.subjects.push({
                                text: `[${sub.title.toUpperCase()}] ${chap.title} <span style="color:#aaa; font-size:11px;">${statusText}</span>`,
                                isDeadline: isEnd,
                                isDone: false,
                                isMissed: !isEnd && isPastDate
                            });
                        }
                    });
                }
            });
        }

        // C. Goal Tracker (Anti-Ghosting + Mapped Elements)
        if (allAppData.goals && Array.isArray(allAppData.goals)) {
            allAppData.goals.forEach(goal => {
                let goalId = goal.id;
                let goalName = goal.name;
                
                if (allAppData.canvas && Array.isArray(allAppData.canvas)) {
                    allAppData.canvas.forEach(ctask => {
                        if (ctask.canvasId === `canvas_goal_${goalId}` || ctask.canvasId === goalId) {
                            if (ctask.dateRaw) {
                                const span = ctask.dateRaw.toLowerCase().split(' to ');
                                let dateMatch = false;
                                let isDeadline = false;

                                if (span.length === 2) {
                                    dateMatch = isTargetInsideRange(dateStr, cleanRawDateStr(span[0]), cleanRawDateStr(span[1]));
                                    if (dateMatch && parseFlexibleDate(dateStr) === parseFlexibleDate(cleanRawDateStr(span[1]))) {
                                        isDeadline = true;
                                    }
                                } else {
                                    dateMatch = isTargetInsideRange(dateStr, cleanRawDateStr(ctask.dateRaw), null);
                                }

                                if (dateMatch) {
                                    if (!results.goals[goalName]) results.goals[goalName] = [];
                                    let isDone = ctask.isCompleted || false;
                                    let label = ctask.taskName || ctask.category || "Goal Task";
                                    if(isDeadline) label += ` <span style="font-size:11px; color:#ff5555;">(Deadline 🚩)</span>`;

                                    results.goals[goalName].push({
                                        text: label,
                                        isDone: isDone,
                                        isMissed: !isDone && isPastDate,
                                        isDeadline: isDeadline
                                    });
                                }
                            }
                        }
                    });
                }

                if (goal.monthlyTargets) {
                    goal.monthlyTargets.forEach(mt => {
                        if (mt.dateRaw) {
                            const span = mt.dateRaw.toLowerCase().split(' to ');
                            let match = false;
                            let isDeadline = false;
                            
                            if(span.length === 2) {
                                match = isTargetInsideRange(dateStr, cleanRawDateStr(span[0]), cleanRawDateStr(span[1]));
                                if (match && parseFlexibleDate(dateStr) === parseFlexibleDate(cleanRawDateStr(span[1]))) {
                                    isDeadline = true;
                                }
                            } else {
                                match = isTargetInsideRange(dateStr, cleanRawDateStr(mt.dateRaw), null);
                            }

                            if (match) {
                                if (!results.goals[goalName]) results.goals[goalName] = [];
                                let duplicate = results.goals[goalName].find(g => g.text.includes(mt.text));
                                if (!duplicate) {
                                    let isDone = mt.isDone || false;
                                    let label = mt.text;
                                    if(isDeadline) label += ` <span style="font-size:11px; color:#ff5555;">(Deadline 🚩)</span>`;
                                    
                                    results.goals[goalName].push({
                                        text: label,
                                        isDone: isDone,
                                        isMissed: !isDone && isPastDate,
                                        isDeadline: isDeadline
                                    });
                                }
                            }
                        }
                    });
                }
            });
        }

        // E. Free Canvas (With Source Canvas Mapping - NEW!)
        if (allAppData.canvas && Array.isArray(allAppData.canvas)) {
            allAppData.canvas.forEach(ctask => {
                if (ctask.canvasId && ctask.canvasId.includes('goal')) return; 
                if (ctask.dateRaw) {
                    const span = ctask.dateRaw.toLowerCase().split(' to ');
                    let match = false;
                    let isDeadline = false;

                    if (span.length === 2) {
                        match = isTargetInsideRange(dateStr, cleanRawDateStr(span[0]), cleanRawDateStr(span[1]));
                        if (match && parseFlexibleDate(dateStr) === parseFlexibleDate(cleanRawDateStr(span[1]))) {
                            isDeadline = true;
                        }
                    } else {
                        match = isTargetInsideRange(dateStr, cleanRawDateStr(ctask.dateRaw), null);
                    }

                    if (match) {
                        let isDone = ctask.isCompleted || false;
                        
                        // Canvas Source Board Mapping Injection
                        let canvasSource = ctask.canvasName || "Free Board";
                        let label = `<span style="color: #bb86fc; font-weight: bold;">[Canvas: ${canvasSource}]</span> ➔ ${ctask.taskName || ctask.category || "Canvas Task"}`;
                        
                        if(isDeadline) label += ` <span style="font-size:11px; color:#ff5555;">(Deadline 🚩)</span>`;

                        results.canvases.push({
                            text: label,
                            isDone: isDone,
                            isMissed: !isDone && isPastDate,
                            isDeadline: isDeadline
                        });
                    }
                }
            });
        }

        // D. Habit Tracker
        if (allAppData.habits && allAppData.habits.goodHabits) {
            const thisDayTimestamp = parseFlexibleDate(dateStr);
            allAppData.habits.goodHabits.forEach(habit => {
                if (habit.start) {
                    let habitStartTimestamp = parseFlexibleDate(habit.start);
                    if (habitStartTimestamp && thisDayTimestamp >= habitStartTimestamp) {
                        let doneReps = 0;
                        if(habit.history && habit.history[dateStr]) {
                            doneReps = habit.history[dateStr].length;
                        }
                        
                        let targetReps = parseInt(habit.repetitions) || 1;
                        let pct = Math.min(Math.round((doneReps / targetReps) * 100), 100);
                        
                        let isHabitFullyDone = doneReps >= targetReps;
                        let isMissed = !isHabitFullyDone && isPastDate;
                        
                        let label = `${habit.name} <span style="color:#aaa; font-size:11px;">(${doneReps}/${targetReps} Reps Done - ${pct}%)</span>`;

                        results.habits.push({ 
                            text: label, 
                            isDone: isHabitFullyDone, 
                            isMissed: isMissed,
                            isDeadline: false 
                        });
                    }
                }
            });
        }

        return results;
    };

    // 5. RECURSIVE SUBTASK RENDER ENGINE (NEW!)
    const compileSubtasksHTML = (subtasks, isPastDate) => {
        if (!subtasks || subtasks.length === 0) return '';
        let html = '<div class="subtask-container">';
        
        subtasks.forEach(st => {
            let isDone = st.status === "Completed" || st.isDone === true;
            let substateClass = "";
            let doneBadge = "";
            
            if (isDone) {
                substateClass = "done-subtask";
                doneBadge = " [DONE]";
            } else if (isPastDate) {
                substateClass = "missed-subtask";
            }
            
            html += `<div class="subtask-item ${substateClass}">
                        ↳ ${isDone ? "✅ " : ""}${st.title}${doneBadge}
                     </div>`;
            
            // Call recursively if inner subtasks exist
            if (st.subtasks && st.subtasks.length > 0) {
                html += compileSubtasksHTML(st.subtasks, isPastDate);
            }
        });
        
        html += '</div>';
        return html;
    };

    const renderRightSidebar = () => {
        const rightContainer = document.getElementById('cal-right-panel');
        if (!rightContainer) return;

        const obj = getCombinedObjectives(selectedDateStr);
        let html = `<h3>${getPrettyDateStr(selectedDateStr)}</h3>`;
        
        const todayStr = makeDateString(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
        const isPastDate = parseFlexibleDate(selectedDateStr) < parseFlexibleDate(todayStr);

        const getCardMarkup = (item, uiClass) => {
            let stateClass = "";
            let doneTag = "";
            if (item.isDeadline) stateClass += " deadline-card";
            
            if (item.isDone) {
                stateClass += " done-state-card";
                doneTag = " [DONE]";
            } else if (item.isMissed) {
                stateClass += " missed-state-card";
            }
            
            return `<div class="task-card ${uiClass} ${stateClass}">${item.isDone ? "✅ " : ""}${item.text}${doneTag}</div>`;
        };

        const appendSectionHTML = (title, items, uiClass) => {
            html += `<div class="task-section">
                        <div class="section-title">${title}</div>`;
            if (items.length > 0) {
                items.forEach(item => { html += getCardMarkup(item, uiClass); });
            } else {
                html += `<div class="no-tasks">No targets mapped.</div>`;
            }
            html += `</div>`;
        };

        // B. Subject Tracker
        appendSectionHTML("Subject Tracker", obj.subjects, "subj-card");

        // C. Goal Tracker (Nested Blocks)
        html += `<div class="task-section">
                    <div class="section-title">Goal Tracker</div>`;
        let goalNames = Object.keys(obj.goals);
        if (goalNames.length > 0) {
            goalNames.forEach(name => {
                html += `<div class="parent-goal-block">
                            <div class="parent-goal-title">🎯 Goal: ${name.toUpperCase()}</div>`;
                obj.goals[name].forEach(item => {
                    html += getCardMarkup(item, "goal-card");
                });
                html += `</div>`;
            });
        } else {
            html += `<div class="no-tasks">No goal tasks mapped.</div>`;
        }
        html += `</div>`;

        // D. Habit Tracker
        appendSectionHTML("Habit Tracker", obj.habits, "habit-card");

        // E. TASK TRACKER CORE (NEW DESIGN: Priority badges + Metadata Strip + Subtask Tree)
        html += `<div class="task-section">
                    <div class="section-title">Task Tracker</div>`;
        if (obj.tasks.length > 0) {
            obj.tasks.forEach(t => {
                let stateClass = "";
                let doneTag = "";
                let priorityIcons = { high: "🔴 [HIGH]", medium: "🟡 [MEDIUM]", low: "🟢 [LOW]" };
                let pLabel = priorityIcons[t.priority] || "🟢 [LOW]";

                if (t.isDeadline) stateClass += " deadline-card";
                if (t.isDone) {
                    stateClass += " done-state-card";
                    doneTag = " [DONE]";
                } else if (t.isMissed) {
                    stateClass += " missed-state-card";
                }

                // Append Task Shell Card
                html += `<div class="task-card task-${t.priority} ${stateClass}" style="margin-bottom: 2px;">
                            <div style="font-weight: bold;">${t.isDone ? "✅ " : ""}${pLabel} ${t.text}${doneTag}</div>
                            <div class="task-meta">
                                📁 Category: ${t.category} ${t.deadlineTime ? ` | ⏰ Time: ${t.deadlineTime}` : ''}
                            </div>
                         </div>`;

                // Render all recursive subtasks loops immediately below the target shell card
                html += compileSubtasksHTML(t.subtasks, isPastDate);
            });
        } else {
            html += `<div class="no-tasks">No targets mapped.</div>`;
        }
        html += `</div>`;

        // F. Free Canvas
        appendSectionHTML("Free Canvas", obj.canvases, "canvas-card");

        rightContainer.innerHTML = html;
    };

    const renderCalendarGrid = () => {
        const gridContainer = document.getElementById('cal-grid-container');
        const headerTitle = document.getElementById('cal-month-year');
        if (!gridContainer || !headerTitle) return;

        const firstDayIndex = new Date(displayYear, displayMonth, 1).getDay();
        const totalDays = new Date(displayYear, displayMonth + 1, 0).getDate();

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        
        headerTitle.innerText = `${monthNames[displayMonth]} ${displayYear}`;

        let gridHtml = '';

        for (let i = 0; i < firstDayIndex; i++) {
            gridHtml += `<div class="cal-day empty"></div>`;
        }

        for (let day = 1; day <= totalDays; day++) {
            const loopDateStr = makeDateString(displayYear, displayMonth, day);
            const loopDayIndex = new Date(displayYear, displayMonth, day).getDay();
            const dayNameLabel = dayNames[loopDayIndex];
            
            let activeClass = (loopDateStr === selectedDateStr) ? 'active-day' : '';

            const obj = getCombinedObjectives(loopDateStr);
            let goalTasksCount = 0;
            Object.keys(obj.goals).forEach(k => { goalTasksCount += obj.goals[k].length; });
            
            const totalSum = obj.subjects.length + goalTasksCount + obj.habits.length + obj.tasks.length + obj.canvases.length;
            let badgeText = totalSum > 0 ? `<div class="task-badge">${totalSum}</div>` : '';

            gridHtml += `
                <div class="cal-day ${activeClass}" onclick="AntiPlannerCalendar.selectDate('${loopDateStr}')">
                    ${badgeText}
                    <div class="day-number">${day}</div>
                    <div class="day-name">${dayNameLabel}</div>
                </div>
            `;
        }

        gridContainer.innerHTML = gridHtml;
    };

    const init = () => {
        injectStyles();
        
        const today = new Date();
        selectedDateStr = makeDateString(today.getFullYear(), today.getMonth(), today.getDate());
        displayYear = today.getFullYear();
        displayMonth = today.getMonth();

        fetchAllData();

        const rootContainer = document.getElementById('view-calendar');
        if (!rootContainer) return;

        rootContainer.innerHTML = `
            <div class="cal-master-wrapper">
                <div class="cal-left">
                    <div class="cal-header">
                        <button class="cal-btn" onclick="AntiPlannerCalendar.changeMonth(-1)">&#8592; Prev</button>
                        <h2 id="cal-month-year">...</h2>
                        <button class="cal-btn" onclick="AntiPlannerCalendar.changeMonth(1)">Next &#8594;</button>
                    </div>
                    <div id="cal-grid-container" class="cal-grid"></div>
                </div>
                <div id="cal-right-panel" class="cal-right"></div>
            </div>
        `;

        renderCalendarGrid();
        renderRightSidebar();
    };

    return {
        init: init,
        changeMonth: (dir) => {
            displayMonth += dir;
            if (displayMonth > 11) { displayMonth = 0; displayYear++; }
            else if (displayMonth < 0) { displayMonth = 11; displayYear--; }
            fetchAllData();
            renderCalendarGrid();
        },
        selectDate: (dateStr) => {
            selectedDateStr = dateStr;
            renderCalendarGrid();
            renderRightSidebar();
        },
        refresh: () => {
            fetchAllData();
            renderCalendarGrid();
            renderRightSidebar();
        }
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    AntiPlannerCalendar.init();
    const navBtn = document.getElementById('nav-calendar');
    if(navBtn) {
        navBtn.addEventListener('click', () => {
            setTimeout(() => { AntiPlannerCalendar.refresh(); }, 50);
        });
    }
});