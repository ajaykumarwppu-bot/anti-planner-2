// ==========================================
// Anti Planner 2 - Time Tracker Module (UI & Modals)
// Component-Based Architecture: STRICTLY Global UI & Modals Only
// ==========================================

Object.assign(window.TimeTrackerManager, {

    // 1. INJECT GLOBAL CSS (Base Layout & Overlays ONLY)
    injectGlobalUI: function() {
        if (!document.getElementById('time-tracker-styles')) {
            const style = document.createElement('style');
            style.id = 'time-tracker-styles';
            
            // 🌟 सिर्फ बेसिक लेआउट और पॉप-अप्स का CSS यहाँ है।
            // Timeline और Entry System का CSS अब उनकी अपनी फाइलों में होगा!
            style.innerHTML = `
                /* --- BASE APP LAYOUT --- */
                #time-tracker-view { padding: 20px; color: #fff; height: 100%; overflow-y: auto; position: relative; }
                .tt-header { text-align: left; margin-bottom: 25px; border-bottom: 1px solid #333; padding-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
                .tt-header h2 { color: #bb86fc; font-size: 28px; margin: 0; }
                .btn-nuke { background: rgba(255, 85, 85, 0.1); color: #ff5555; border: 1px solid #ff5555; padding: 8px 15px; border-radius: 6px; font-weight: bold; cursor: pointer; transition: 0.2s; }
                .btn-nuke:hover { background: #ff5555; color: #fff; }
                .tt-row { display: flex; gap: 20px; margin-bottom: 25px; flex-wrap: wrap; align-items: stretch; }
                .tt-card { background: #1e1e1e; border: 1px solid #333; border-radius: 10px; padding: 20px; flex: 1; min-width: 300px; box-shadow: 0 4px 6px rgba(0,0,0,0.3); }
                
                /* --- TOOLTIP --- */
                #tt-tooltip { position: absolute; background: #2a2a2a; border: 1px solid #03dac6; border-radius: 8px; padding: 15px; color: #fff; width: 280px; z-index: 999999; box-shadow: 0 10px 25px rgba(0,0,0,0.8); pointer-events: none; opacity: 0; transition: opacity 0.1s; display: flex; flex-direction: column; gap: 8px; }
                .tt-tooltip-header { font-size: 12px; text-transform: uppercase; color: #888; font-weight: bold; margin-bottom: 4px; border-bottom: 1px solid #444; padding-bottom: 4px; }
                .tt-tooltip-ctx { font-size: 15px; font-weight: bold; color: #bb86fc; margin-bottom: 4px; }
                .tt-tooltip-act { font-size: 13px; color: #ddd; background: #121212; padding: 8px; border-radius: 4px; border-left: 3px solid #03dac6; margin-bottom: 6px; }
                .tt-tooltip-time { font-size: 11px; color: #aaa; text-align: right; }

                /* --- CUSTOM MODALS SYSTEM --- */
                .tt-cm-box { background: #1e1e1e; border: 1px solid #bb86fc; border-radius: 12px; padding: 25px; width: 350px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.8); pointer-events: auto; }
                .tt-cm-title { color: #fff; margin: 0 0 15px 0; font-size: 18px; }
                .tt-cm-msg { color: #aaa; font-size: 14px; margin-bottom: 20px; line-height: 1.5; }
                .tt-cm-input { width: 100%; padding: 10px; margin-bottom: 20px; background: #121212; border: 1px solid #444; color: #fff; border-radius: 5px; outline: none; box-sizing: border-box; }
                .tt-cm-btn-group { display: flex; gap: 10px; }
                .tt-cm-btn-cancel { flex: 1; padding: 10px; background: #333; color: #fff; border: none; border-radius: 5px; cursor: pointer; }
                .tt-cm-btn-ok { flex: 1; padding: 10px; background: #bb86fc; color: #000; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; }

                /* --- INTEGRATION MODAL --- */
                .tt-int-box { background: #1e1e1e; border: 1px solid #03dac6; border-radius: 12px; padding: 25px; width: 350px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); pointer-events: auto; }
                .tt-int-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
                .tt-int-header h3 { margin: 0; color: #03dac6; font-size: 18px; }
                .tt-int-close { background: none; border: none; color: #aaa; font-size: 20px; cursor: pointer; }
                .tt-int-close:hover { color: #fff; }
                .tt-int-context { font-size: 12px; color: #aaa; margin-bottom: 20px; background: #121212; padding: 8px; border-radius: 4px; border-left: 3px solid #03dac6; }
                .tt-int-btn { display: block; width: 100%; padding: 12px; margin-bottom: 10px; border-radius: 6px; border: none; font-weight: bold; cursor: pointer; text-align: center; font-size: 14px; transition: 0.2s; }
                .tt-int-btn-live { background: #03dac6; color: #000; }
                .tt-int-btn-silent { background: #bb86fc; color: #000; }

                /* --- RED ALERT MODAL --- */
                .red-alert-box { background: #111; border: 3px solid #fff; border-radius: 15px; padding: 30px; text-align: center; box-shadow: 0 0 50px rgba(0,0,0,0.8); width: 450px; pointer-events: auto; }
                .red-alert-box h1 { color: #ff5555; font-size: 30px; margin: 0 0 15px 0; }
                .red-alert-box p { color: #fff; font-size: 16px; line-height: 1.6; margin-bottom: 25px; }

                /* --- FLOATING WIDGET --- */
                @keyframes pulseGreen { 0% { opacity: 1; transform: scale(1); box-shadow: 0 0 5px #03dac6; } 50% { opacity: 0.4; transform: scale(0.8); box-shadow: 0 0 0px transparent; } 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 5px #03dac6; } }
                @keyframes pulsePurple { 0% { opacity: 1; transform: scale(1); box-shadow: 0 0 5px #bb86fc; } 50% { opacity: 0.4; transform: scale(0.8); box-shadow: 0 0 0px transparent; } 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 5px #bb86fc; } }
                @keyframes pulseOrange { 0% { opacity: 1; transform: scale(1); box-shadow: 0 0 5px #ffb86c; } 50% { opacity: 0.4; transform: scale(0.8); box-shadow: 0 0 0px transparent; } 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 5px #ffb86c; } }
                
                .tt-dot-live { width: 12px; height: 12px; background-color: #03dac6; border-radius: 50%; animation: pulseGreen 1.2s infinite; }
                .tt-dot-silent { width: 12px; height: 12px; background-color: #bb86fc; border-radius: 50%; animation: pulsePurple 1.5s infinite; }
                .tt-dot-countdown { width: 12px; height: 12px; background-color: #ffb86c; border-radius: 50%; animation: pulseOrange 1.2s infinite; }
                
                #global-floating-timer {
                    display: none; position: fixed; top: 20px; right: 20px; z-index: 999999;
                    background: #1e1e1e; border: 2px solid #03dac6; border-radius: 8px; padding: 15px;
                    width: 220px; box-shadow: 0 10px 25px rgba(0,0,0,0.8); cursor: grab; pointer-events: auto;
                }
                #global-floating-timer:active { cursor: grabbing; }
            `;
            document.head.appendChild(style);
        }

        let globalWrapper = document.getElementById('tt-global-overlays');
        if(!globalWrapper) {
            globalWrapper = document.createElement('div');
            globalWrapper.id = 'tt-global-overlays';
            globalWrapper.style.cssText = "position: fixed; top: 0; left: 0; width: 0; height: 0; pointer-events: none; z-index: 9999999;";
            document.body.appendChild(globalWrapper);
        }

        globalWrapper.innerHTML = `
            <div id="red-alert-modal" style="display:none; position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(200,0,0,0.95); justify-content:center; align-items:center; flex-direction:column; pointer-events:auto;">
                <div class="red-alert-box">
                    <h1 id="alert-main-title">⚠️ LIMIT CROSSED</h1>
                    <p id="red-alert-text">You are crossing your time limit!</p>
                    <div style="display: flex; gap: 10px; justify-content: center;">
                        <button onclick="window.TimeTrackerManager.handleUnderstand()" style="flex:1; background:#4CAF50; color:#fff; font-weight:bold; padding:10px; border:none; border-radius:8px; cursor:pointer;">I Understand</button>
                        <button id="btn-continue-limit" onclick="window.TimeTrackerManager.handleContinue()" style="flex:1; background:#333; color:#fff; font-weight:bold; padding:10px; border:1px solid #777; border-radius:8px; cursor:pointer;">Continue Anyway</button>
                    </div>
                </div>
            </div>
            
            <div id="tt-integration-modal" style="display:none; position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); justify-content:center; align-items:center; pointer-events:auto;">
                <div class="tt-int-box">
                    <div class="tt-int-header">
                        <h3 id="tt-int-modal-title">Track Time</h3>
                        <button class="tt-int-close" onclick="window.TimeTrackerManager.closeIntegrationModal()">✖</button>
                    </div>
                    <div class="tt-int-context" id="tt-int-context-text">Loading...</div>
                    <div id="tt-int-body-actions"></div>
                </div>
            </div>

            <div id="tt-custom-modal" style="display:none; position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); justify-content:center; align-items:center; pointer-events:auto;">
                <div class="tt-cm-box" id="tt-cm-box">
                    <h3 class="tt-cm-title" id="tt-cm-title">Title</h3>
                    <p class="tt-cm-msg" id="tt-cm-msg"></p>
                    <input type="text" class="tt-cm-input" id="tt-cm-input" autocomplete="off">
                    <div class="tt-cm-btn-group">
                        <button class="tt-cm-btn-cancel" id="tt-cm-btn-cancel" onclick="window.TimeTrackerManager.closeCustomModal()">Cancel</button>
                        <button class="tt-cm-btn-ok" id="tt-cm-btn-ok" onclick="window.TimeTrackerManager.submitCustomModal()">OK</button>
                    </div>
                </div>
            </div>

            <div id="global-floating-timer">
                <div style="display:flex; justify-content:space-between; margin-bottom:5px; pointer-events:none;">
                    <span id="gft-title" style="font-size:12px; color:#03dac6; font-weight:bold;">🟢 Live Timer</span>
                    <div id="gft-dot" class="tt-dot-live"></div>
                </div>
                <div id="gft-context" style="font-size:11px; color:#aaa; margin-bottom:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; pointer-events:none;">Context</div>
                <div id="gft-time" style="font-size:32px; font-family:monospace; color:#fff; text-align:center; pointer-events:none; margin-bottom:10px;">00:00:00</div>
                <button id="gft-stop-btn" onclick="window.TimeTrackerManager.triggerGlobalFloatingStop();" style="width:100%; background:#ff5555; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:14px; pointer-events:auto;">⏹ Stop & Save</button>
            </div>

            <div id="tt-tooltip"></div>
        `;
    },

    // 2. MODAL LOGIC & ACTIONS
    showModal: function(type, title, msg, placeholder, action, data, isRed = false) {
        this.modalAction = action;
        this.modalData = data;
        
        const box = document.getElementById('tt-cm-box');
        const titleEl = document.getElementById('tt-cm-title');
        const msgEl = document.getElementById('tt-cm-msg');
        const inputEl = document.getElementById('tt-cm-input');
        const btnCancel = document.getElementById('tt-cm-btn-cancel');
        const btnOk = document.getElementById('tt-cm-btn-ok');

        box.style.borderColor = isRed ? '#ff5555' : '#bb86fc';
        titleEl.style.color = isRed ? '#ff5555' : '#fff';
        btnOk.style.background = isRed ? '#ff5555' : '#bb86fc';
        btnOk.style.color = isRed ? '#fff' : '#000';

        titleEl.innerText = title;
        if(msg) { msgEl.style.display = 'block'; msgEl.innerHTML = msg; } else { msgEl.style.display = 'none'; }

        if(type === 'prompt') {
            inputEl.style.display = 'block'; inputEl.value = ''; inputEl.placeholder = placeholder || '';
            btnCancel.style.display = 'block'; setTimeout(() => inputEl.focus(), 100);
        } else if(type === 'confirm') {
            inputEl.style.display = 'none'; btnCancel.style.display = 'block';
        } else if(type === 'alert') {
            inputEl.style.display = 'none'; btnCancel.style.display = 'none'; btnOk.innerText = 'Got it';
        }
        document.getElementById('tt-custom-modal').style.display = 'flex';
    },

    closeCustomModal: function() {
        document.getElementById('tt-custom-modal').style.display = 'none';
        this.modalAction = null; this.modalData = null;
    },

    // 🌟 3. COMPONENT-BASED DYNAMIC ROUTING 🌟
    submitCustomModal: function() {
        const val = document.getElementById('tt-cm-input').value.trim();
        const action = this.modalAction; 
        const data = this.modalData;
        this.closeCustomModal();

        // अब ui.js को यह जानने की ज़रूरत नहीं है कि कौन सा फीचर क्या करता है। 
        // जिस फीचर ने मोडल खोला है, उसी फीचर की फाइल में 'action' नाम का फंक्शन होना चाहिए।
        // जैसे: entry.js के अंदर 'stop-live-timer': function() { ... }
        if (typeof this[action] === 'function') {
            this[action](val, data);
        } else {
            console.error("TimeTracker Component Error: Handler missing for action ->", action);
        }
    },

    // =========================================================================
    // ⚠️ TEMPORARY HANDLERS 
    // चूंकि हम अभी ऐप को तोड़ रहे हैं, ऐप क्रैश न हो इसलिए मैंने इन फंक्शन को 
    // अभी यहीं रखा है। जैसे ही तुम मुझे 'entry.js' या 'timeline.js' दोगे, 
    // हम उनके लॉजिक को वहाँ मूव कर देंगे!
    // =========================================================================
    
    'nuke-data': function() {
        Storage.remove('time_logs'); Storage.remove('time_limitations'); Storage.remove('tt_active_session'); Storage.remove('tt_silent_session'); Storage.remove('tt_countdown_session');
        for (let i = 0; i < localStorage.length; i++) {
            let key = localStorage.key(i); if (key && key.startsWith('ut_custom_tasks_')) localStorage.removeItem(key);
        }
        Storage.save('time_logs', []); Storage.save('time_limitations', []);
        if(this.render) this.render(); this.showModal('alert', 'System Reset', 'All time tracker data has been permanently deleted.', null, null, null, true);
    },
    'add-custom-task': function(val) {
        if(!val) return;
        let dateStr = this.formatDateObj(this.tlDate);
        let tasks = Storage.load('ut_custom_tasks_' + dateStr) || [];
        if(!tasks.includes(val)) { tasks.push(val); Storage.save('ut_custom_tasks_' + dateStr, tasks); if(this.render) this.render(); }
    },
    'delete-custom-task': function(val, data) {
        let dateStr = this.formatDateObj(this.tlDate);
        let tasks = Storage.load('ut_custom_tasks_' + dateStr) || [];
        Storage.save('ut_custom_tasks_' + dateStr, tasks.filter(t => t !== data));
        let logs = Storage.load('time_logs') || [];
        Storage.save('time_logs', logs.filter(l => !(l.date === dateStr && l.category === data)));
        if(this.render) this.render();
    },
    'delete-limit': function(val, data) {
        let limits = Storage.load('time_limitations') || [];
        let lim = limits.find(l => l.id === data);
        if(lim && lim.isDaily === false) { 
            let todayStr = this.getTodayStr();
            let logs = Storage.load('time_logs') || [];
            Storage.save('time_logs', logs.filter(l => !(l.date === todayStr && l.category === lim.name)));
        }
        Storage.save('time_limitations', limits.filter(l => l.id !== data)); 
        if(this.render) this.render();
    },
    'edit-limit': function(val, data) {
        let mins = parseInt(val);
        if(!isNaN(mins) && mins > 0) {
            let limits = Storage.load('time_limitations') || [];
            let lim = limits.find(l => l.id === data);
            if(lim) { lim.limitMins = mins; Storage.save('time_limitations', limits); if(this.render) this.render(); }
        } else {
            this.showModal('alert', 'Error', 'Please enter a valid number of minutes.', null, null, null, true);
        }
    },
    'stop-live-timer': function(val, data) {
        let finalTitle = data.session.titleHint ? `[${data.session.titleHint}] ${val || 'Live Tracking'}` : (val || 'Live Tracking');
        this.addLog(data.session.category, data.diffMins, finalTitle, data.session.startTime);
        if(this.render) this.render(); if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    },
    'stop-silent-timer': function(val, data) {
        let finalTitle = data.session.titleHint ? `[${data.session.titleHint}] ${val || 'Silent Tracking'}` : (val || 'Silent Tracking');
        this.addLog(data.session.category, data.diffMins, finalTitle, data.session.startTime);
        if(this.render) this.render(); if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    },
    'stop-countdown-timer': function(val, data) {
        let finalTitle = data.session.titleHint ? `[${data.session.titleHint}] ${val || 'Countdown'}` : (val || 'Countdown');
        this.addLog(data.session.category, data.diffMins, finalTitle, data.session.startTime);
        if(this.render) this.render(); if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    },
    
    // UI Triggers for Buttons
    triggerNukeData: function() { this.showModal('confirm', '⚠️ RESET ALL DATA?', 'Are you sure you want to completely erase ALL time logs, limitations, and custom tasks? This cannot be undone.', null, 'nuke-data', null, true); },
    addCustomTask: function() { this.showModal('prompt', 'Add Custom Task', 'Enter a task for TODAY (e.g. Travel, Break).', 'Task Name...', 'add-custom-task', null); },
    deleteCustomTask: function(taskName) { this.showModal('confirm', 'Delete Task?', `Remove "${taskName}" and all its time logs for today?`, null, 'delete-custom-task', taskName, true); },
    deleteLimitation: function(id) { this.showModal('confirm', 'Delete Limitation?', 'Remove this task limit?', null, 'delete-limit', id, true); },
    editLimitation: function(id) {
        let limits = Storage.load('time_limitations') || [];
        let lim = limits.find(l => l.id === id);
        if(lim) {
            this.showModal('prompt', 'Edit Limit Duration', `Enter new total time limit in MINUTES for "<b>${lim.name}</b>":`, 'e.g. 90', 'edit-limit', id);
        }
    }
});