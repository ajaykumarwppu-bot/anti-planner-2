// ==========================================
// Anti Planner 2 - Time Tracker Module (Core Manager & Data Hub)
// Phase 2: Modularized Architecture with Countdown Timer Support
// ==========================================

window.TimeTrackerManager = {
    containerId: 'view-time',
    timerInterval: null,       // For Live Timer
    countdownInterval: null,   // For New Countdown Timer
    
    tlDate: new Date(),
    tlView: 'Day', 
    intCategory: null,
    intTitle: null,
    
    pendingIntCountdownMins: 25, // Default for Integration Modal Countdown

    modalAction: null,
    modalData: null,

    // 1. MAIN SETUP
    setup: function() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        // Ensure database exists
        if(!Storage.load('time_logs')) Storage.save('time_logs', []);
        if(!Storage.load('time_limitations')) Storage.save('time_limitations', []); 
        if(!Storage.load('ut_custom_tasks')) Storage.save('ut_custom_tasks', []);

        // These methods will be injected by our other modular files
        if(this.injectGlobalUI) this.injectGlobalUI();
        
        this.initFloatingDrag();

        if(this.render) this.render();
        if(this.checkActiveTimer) this.checkActiveTimer(); 
    },

    // 2. FLOATING WIDGET DRAG LOGIC
    initFloatingDrag: function() {
        const widget = document.getElementById('global-floating-timer');
        if(!widget) return;
        let isDragging = false, dragStartX, dragStartY, initialX, initialY;

        widget.addEventListener('mousedown', (e) => {
            if(e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return; 
            isDragging = true;
            dragStartX = e.clientX; dragStartY = e.clientY;
            initialX = widget.offsetLeft; initialY = widget.offsetTop;
        });
        document.addEventListener('mousemove', (e) => {
            if(!isDragging) return;
            widget.style.left = `${initialX + (e.clientX - dragStartX)}px`;
            widget.style.top = `${initialY + (e.clientY - dragStartY)}px`;
            widget.style.right = 'auto'; 
        });
        document.addEventListener('mouseup', () => { isDragging = false; });
    },

    // 3. CORE DATA & UTILITY FUNCTIONS
    formatDateObj: function(d) { return d.getFullYear() + '-' + (d.getMonth()+1).toString().padStart(2,'0') + '-' + d.getDate().toString().padStart(2,'0'); },
    getTodayStr: function() { return this.formatDateObj(new Date()); },
    getDisplayDate: function(d) { const opts = { month: 'short', day: 'numeric', year: 'numeric' }; return d.toLocaleDateString('en-US', opts); },
    formatMins: function(minutes) { let h = Math.floor(minutes / 60); let m = minutes % 60; return h === 0 ? `${m}m` : `${h}h ${m}m`; },
    
    changeTlDate: function(offset) { this.tlDate.setDate(this.tlDate.getDate() + offset); if(this.render) this.render(); },
    changeTlView: function(view) { this.tlView = view; if(this.render) this.render(); },

    getColor: function(cat) {
        const colors = { 'Subject Tracker': '#bb86fc', 'Goal Tracker': '#ffb86c', 'Habit Tracker': '#4CAF50', 'Task Tracker': '#2196F3', 'Untracked': '#333333' };
        if(colors[cat]) return colors[cat];
        let hash = 0; for (let i = 0; i < cat.length; i++) hash = cat.charCodeAt(i) + ((hash << 5) - hash);
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + '00000'.substring(0, 6 - c.length) + c;
    },

    addLog: function(category, durationMinutes, title, explicitStartTime = null) {
        let logs = Storage.load('time_logs') || [];
        logs.push({ id: 'log_' + Date.now(), date: this.getTodayStr(), category: category, durationMinutes: durationMinutes, title: title, startTime: explicitStartTime || Date.now() - (durationMinutes*60000) });
        Storage.save('time_logs', logs);

        let limits = Storage.load('time_limitations') || [];
        let lim = limits.find(l => l.name === category);
        if (lim && (lim.isDaily !== false || lim.date === this.getTodayStr())) {
            let totalMins = 0;
            logs.filter(l => l.date === this.getTodayStr() && l.category === category).forEach(l => totalMins += l.durationMinutes);
            if(totalMins > lim.limitMins && this.showModal) {
                setTimeout(() => {
                    this.showModal('alert', '⚠️ Daily Limit Exceeded!', `You saved this time, but you have exceeded your daily limit for <b>${category}</b> by ${this.formatMins(totalMins - lim.limitMins)}!`, null, null, null, true);
                }, 500);
            }
        }
    },

    getActiveLimitations: function(dateStr) {
        let limits = Storage.load('time_limitations') || [];
        return limits.filter(l => l.isDaily !== false || l.date === dateStr);
    },

    getUniversalLogs: function(dateStr) {
        let allLogs = [];
        let timeLogs = Storage.load('time_logs') || [];
        const baseModules = ['Subject Tracker', 'Goal Tracker', 'Habit Tracker', 'Task Tracker'];
        const customTasks = Storage.load('ut_custom_tasks_' + dateStr) || [];
        const limitations = this.getActiveLimitations(dateStr);
        const limitNames = limitations.map(l => l.name);
        
        const allowedTracks = [...baseModules, ...customTasks, ...limitNames];
        
        timeLogs.filter(l => l.date === dateStr && l.startTime).forEach(l => {
            let mod = l.category;
            if(allowedTracks.includes(mod)) {
                allLogs.push({ module: mod, parent: l.category, child: l.title, startTime: l.startTime, durationMinutes: l.durationMinutes, color: this.getColor(mod), originalCat: l.category });
            }
        });
        allLogs.sort((a, b) => a.startTime - b.startTime);
        return allLogs;
    },

    calculateTodayData: function() {
        const todayStr = this.getTodayStr();
        const logs = Storage.load('time_logs') || [];
        const todayLogs = logs.filter(l => l.date === todayStr);

        let dataMap = { 'Subject Tracker': 0, 'Goal Tracker': 0, 'Habit Tracker': 0, 'Task Tracker': 0, 'Untracked': 1440 };
        let totalTracked = 0;

        todayLogs.forEach(l => {
            if(dataMap[l.category] === undefined) dataMap[l.category] = 0;
            dataMap[l.category] += l.durationMinutes;
            totalTracked += l.durationMinutes;
        });
        dataMap['Untracked'] = Math.max(0, 1440 - totalTracked);
        return dataMap;
    },

    // 4. INTEGRATION MODAL (WITH SELF-CONTAINED COUNTDOWN UI & LOGIC)
    openIntegrationModal: function(category, title) {
        this.intCategory = category; this.intTitle = title;
        this.renderIntegrationModal();
        const modal = document.getElementById('tt-integration-modal');
        if(modal) modal.style.display = 'flex';
    },
    
    closeIntegrationModal: function() {
        const modal = document.getElementById('tt-integration-modal');
        if(modal) modal.style.display = 'none';
        this.intCategory = null; this.intTitle = null;
    },

    // Inline Editor Handlers
    showIntTimeEditor: function() {
        document.getElementById('int-cd-display-area').style.display = 'none';
        document.getElementById('int-cd-edit-area').style.display = 'block';
    },

    saveIntTimeEditor: function() {
        let hh = parseInt(document.getElementById('int-cd-hh').value) || 0;
        let mm = parseInt(document.getElementById('int-cd-mm').value) || 0;
        let total = (hh * 60) + mm;
        this.pendingIntCountdownMins = total > 0 ? total : 25; // fallback
        this.renderIntegrationModal(); 
    },
    
    renderIntegrationModal: function() {
        const body = document.getElementById('tt-int-body-actions');
        const ctxText = document.getElementById('tt-int-context-text');
        if(!body || !ctxText) return;

        ctxText.innerHTML = `<b>Feature:</b> ${this.intCategory} <br> <b>Context:</b> ${this.intTitle}`;

        const activeSess = Storage.load('tt_active_session');
        const silentSess = Storage.load('tt_silent_session');
        const countSess = Storage.load('tt_countdown_session');

        // Check if any session is running for this context
        if (activeSess && activeSess.category === this.intCategory && activeSess.titleHint === this.intTitle) {
            body.innerHTML = `<div style="text-align:center; padding: 15px; border:1px solid #03dac6; border-radius:6px; margin-bottom:15px;"><span style="color:#03dac6; font-weight:bold;">🟢 Live Timer is Running</span></div><button class="tt-int-btn" style="background:#ff5555; color:#fff;" onclick="window.TimeTrackerManager.closeIntegrationModal(); window.TimeTrackerManager.triggerStopLive();">⏹ Stop & Save Session</button>`; return;
        }
        if (silentSess && silentSess.category === this.intCategory && silentSess.titleHint === this.intTitle) {
            body.innerHTML = `<div style="text-align:center; padding: 15px; border:1px solid #bb86fc; border-radius:6px; margin-bottom:15px;"><span style="color:#bb86fc; font-weight:bold;">🥷 Silent Tracker is Running</span></div><button class="tt-int-btn" style="background:#ff5555; color:#fff;" onclick="window.TimeTrackerManager.closeIntegrationModal(); window.TimeTrackerManager.triggerStopSilent();">⏹ End Silent Session</button>`; return;
        }
        if (countSess && countSess.category === this.intCategory && countSess.titleHint === this.intTitle) {
            body.innerHTML = `<div style="text-align:center; padding: 15px; border:1px solid #ffb86c; border-radius:6px; margin-bottom:15px;"><span style="color:#ffb86c; font-weight:bold;">⏱️ Countdown is Running</span></div><button class="tt-int-btn" style="background:#ff5555; color:#fff;" onclick="window.TimeTrackerManager.closeIntegrationModal(); window.TimeTrackerManager.triggerStopCountdown();">⏹ Stop & Save Countdown</button>`; return;
        }

        // If another session is running globally, warn them
        if(activeSess || silentSess || countSess) {
            let activeType = activeSess ? 'Live Timer' : (silentSess ? 'Silent Timer' : 'Countdown');
            let activeName = activeSess?.titleHint || silentSess?.titleHint || countSess?.titleHint || 'another task';
            body.innerHTML = `<div style="color:#ff5555; text-align:center; padding:20px; border:1px dashed #ff5555; border-radius:8px;">⚠️ A ${activeType} is already running for <b>${activeName}</b>. Stop it first.</div>`;
            return;
        }

        let pH = Math.floor(this.pendingIntCountdownMins / 60).toString().padStart(2, '0');
        let pM = (this.pendingIntCountdownMins % 60).toString().padStart(2, '0');

        // DEFAULT VIEW: Show all Options integrated nicely
        body.innerHTML = `
            <button class="tt-int-btn tt-int-btn-live" onclick="window.TimeTrackerManager.intStartLive()">🟢 Start Live Timer</button>
            <button class="tt-int-btn tt-int-btn-silent" onclick="window.TimeTrackerManager.intStartSilent()">🥷 Start Silent Tracker</button>
            
            <div style="margin:15px 0; border:1px solid #333; border-radius:8px; padding:15px; background:#121212;">
                <div style="color:#ffb86c; font-weight:bold; text-align:center; margin-bottom:10px;">⏱️ Custom Countdown</div>
                
                <div id="int-cd-display-area" style="text-align:center;">
                    <div onclick="window.TimeTrackerManager.showIntTimeEditor()" style="font-size:30px; font-family:monospace; color:#ffb86c; cursor:pointer; border:1px dashed #444; border-radius:8px; padding:5px; background:#1a1a1a; transition:0.2s;" title="Click to edit time" onmouseover="this.style.borderColor='#ffb86c'" onmouseout="this.style.borderColor='#444'">
                        ${pH}:${pM}:00
                    </div>
                    <div style="font-size:10px; color:#888; margin-top:5px; margin-bottom:12px;">👆 Click timer to edit</div>
                </div>
                
                <div id="int-cd-edit-area" style="display:none; text-align:center; margin-bottom:15px; border:1px solid #ffb86c; padding:10px; border-radius:8px; background:#1a1a1a;">
                    <div style="color:#aaa; font-size:12px; margin-bottom:5px;">Set Hours & Minutes:</div>
                    <div style="display:flex; gap:10px; justify-content:center;">
                        <input type="number" id="int-cd-hh" min="0" value="${Math.floor(this.pendingIntCountdownMins / 60)}" style="width:50px; font-size:16px; font-weight:bold; background:#111; color:#fff; border:1px solid #444; text-align:center; padding:5px; border-radius:4px; outline:none;">
                        <span style="color:#fff; font-size:20px; font-weight:bold;">:</span>
                        <input type="number" id="int-cd-mm" min="0" max="59" value="${this.pendingIntCountdownMins % 60}" style="width:50px; font-size:16px; font-weight:bold; background:#111; color:#fff; border:1px solid #444; text-align:center; padding:5px; border-radius:4px; outline:none;">
                    </div>
                    <button onclick="window.TimeTrackerManager.saveIntTimeEditor()" style="margin-top:10px; width:100%; background:#ffb86c; color:#000; border:none; padding:8px; border-radius:4px; font-weight:bold; cursor:pointer;">✅ Set Time</button>
                </div>

                <button class="tt-int-btn" style="background:#ffb86c; color:#000; margin:0;" onclick="window.TimeTrackerManager.intStartCountdown()">▶ Start Countdown</button>
            </div>

            <div style="margin: 15px 0; border-top: 1px solid #333; padding-top: 15px;">
                <p style="font-size:12px; color:#aaa; margin:0 0 10px 0;">Or Add Manually (Past Logging):</p>
                <div style="display:flex; gap:10px; margin-bottom:10px;">
                    <input type="time" id="int-manual-start" style="flex:1; background:#1a1a1a; border:1px solid #444; color:#fff; padding:8px; border-radius:4px; outline:none;">
                    <input type="time" id="int-manual-end" style="flex:1; background:#1a1a1a; border:1px solid #444; color:#fff; padding:8px; border-radius:4px; outline:none;">
                </div>
                <button class="tt-int-btn" style="background:#333; color:#fff; border:1px solid #555;" onclick="window.TimeTrackerManager.intSaveManual()">📝 Save Manual Entry</button>
            </div>
        `;
    },
    
    intStartLive: function() { Storage.save('tt_active_session', { startTime: Date.now(), category: this.intCategory, titleHint: this.intTitle, warned: false, overtime: false }); this.closeIntegrationModal(); if(this.checkActiveTimer) this.checkActiveTimer(); if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); },
    intStartSilent: function() { Storage.save('tt_silent_session', { startTime: Date.now(), category: this.intCategory, titleHint: this.intTitle }); this.closeIntegrationModal(); if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); },
    intStartCountdown: function() { 
        Storage.save('tt_countdown_session', { startTime: Date.now(), category: this.intCategory, titleHint: this.intTitle, totalMins: this.pendingIntCountdownMins, warned: false }); 
        this.closeIntegrationModal(); 
        if(this.checkActiveTimer) this.checkActiveTimer(); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    },
    intSaveManual: function() {
        let sTime = document.getElementById('int-manual-start').value; let eTime = document.getElementById('int-manual-end').value;
        if(!sTime || !eTime) return this.showModal('alert', 'Error', 'Select both Start and End times.');
        let d = new Date(); let sDate = new Date(d.toDateString() + ' ' + sTime); let eDate = new Date(d.toDateString() + ' ' + eTime);
        if (eDate <= sDate) eDate.setDate(eDate.getDate() + 1); 
        let totalMins = Math.round((eDate - sDate) / 60000);
        this.addLog(this.intCategory, totalMins, `[${this.intTitle}] Manual Entry`, sDate.getTime());
        this.closeIntegrationModal(); if(this.render) this.render();
    }
};

// 5. INITIALIZATION & GLOBAL HOOKS (UPDATED WITH DELAY FIX)
document.addEventListener("DOMContentLoaded", () => { 
    setTimeout(() => {
        try {
            window.TimeTrackerManager.setup(); 
            const originalSwitchTab = window.switchTab;
            if(typeof originalSwitchTab === 'function') {
                window.switchTab = function(tabId, title) {
                    originalSwitchTab(tabId, title);
                    if (tabId === 'time' && window.TimeTrackerManager.render) {
                        window.TimeTrackerManager.render();
                    }
                };
            }
            if (window.TimeTrackerManager.render) {
                window.TimeTrackerManager.render();
            }
        } catch(e) {
            const container = document.getElementById('view-time');
            if(container) {
                container.innerHTML = `<div style="color:#ff5555; background:#222; padding:20px; border:1px solid #ff5555; border-radius:8px;">
                    <h3>⚠️ Error Loading Time Tracker</h3>
                    <p>मुमकिन है कि किसी फाइल में कोई स्पेलिंग मिस्टेक है। Error: <b>${e.message}</b></p>
                </div>`;
            }
            console.error("Time Tracker Error:", e);
        }
    }, 150);
});

window.openTimeTrackerIntegration = function(category, contextTitle) { 
    if(window.TimeTrackerManager.openIntegrationModal) {
        window.TimeTrackerManager.openIntegrationModal(category, contextTitle); 
    }
};