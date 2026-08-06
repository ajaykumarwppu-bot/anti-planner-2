// ==========================================
// Anti Planner 2 - Time Tracker Module (Entry System Component)
// Self-Contained: CSS, HTML, and Logic for Tracking & Integration
// ==========================================

Object.assign(window.TimeTrackerManager, {

    pendingMainCountdownMins: 25, 

    // 🌟 1. COMPONENT CSS
    injectEntryCSS: function() {
        if (!document.getElementById('tt-entry-styles')) {
            const style = document.createElement('style');
            style.id = 'tt-entry-styles';
            style.innerHTML = `
                .tracker-box { border: 1px solid #444; background: #121212; border-radius: 8px; padding: 15px; margin-bottom: 15px; border-left: 4px solid; }
                .mode-live { border-left-color: #03dac6; }
                .mode-countdown { border-left-color: #ffb86c; }
                .mode-silent { border-left-color: #bb86fc; }
                .mode-manual { border-left-color: #4CAF50; }
                
                .tracker-title { font-size: 14px; font-weight: bold; margin: 0 0 10px 0; color: #fff; display: flex; justify-content: space-between; }
                .btn-start { background: #03dac6; color: #000; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; width: 100%; margin-top: 10px; transition: 0.2s; }
                .btn-stop { background: #ff5555; color: #fff; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; width: 100%; margin-top: 10px; display: none; }
                .btn-silent-start { background: #bb86fc; color: #000; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; width: 100%; margin-top: 10px; }
                .btn-countdown-start { background: #ffb86c; color: #000; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; width: 100%; margin-top: 10px; }
                
                .timer-display { font-size: 30px; text-align: center; margin: 10px 0; font-family: monospace; color: #03dac6; transition: color 0.3s; }
                .timer-display.overtime { color: #ff5555 !important; animation: pulseRed 1s infinite alternate; }
                .timer-display.countdown { color: #ffb86c; }
                
                #discipline-container { display: none; margin-bottom: 15px; }
                .disc-bar-bg { width: 100%; height: 12px; background: #222; border-radius: 6px; overflow: hidden; border: 1px solid #444; }
                .disc-bar-fill { height: 100%; background: #4CAF50; transition: width 0.5s, background-color 0.5s; width: 100%; }
                
                .inputs-row { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; align-items: center; }
                .inputs-row input, .inputs-row select { background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 8px; border-radius: 4px; flex: 1; min-width: 100px; outline:none; }
                .btn-save { background: #4CAF50; color: #000; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-weight: bold; }
            `;
            document.head.appendChild(style);
        }
    },

    // 🌟 2. COMPONENT HTML GENERATOR
    getEntryHTML: function() {
        const tlDateStr = this.formatDateObj(this.tlDate);
        const activeLimitations = this.getActiveLimitations(tlDateStr);
        const dayCustomTasks = Storage.load('ut_custom_tasks_' + tlDateStr) || [];
        
        let entrySet = new Set();
        activeLimitations.forEach(lim => entrySet.add(lim.name));
        dayCustomTasks.forEach(ct => entrySet.add(ct));
        if(entrySet.size === 0) entrySet.add('Extra Work');
        
        let cleanEntryOptions = '';
        entrySet.forEach(cat => { cleanEntryOptions += `<option value="${cat}">${cat}</option>`; });

        const silentSession = Storage.load('tt_silent_session');
        let silentUI = silentSession 
            ? `<div style="color:#bb86fc; font-weight:bold; margin-bottom:10px; display:flex; align-items:center; gap:8px;"><div class="tt-dot-silent"></div> 🤫 Silent Tracker Running</div>
               <button class="btn-stop" style="display:block;" onclick="window.TimeTrackerManager.triggerStopSilent()">⏹ End Silent Session</button>`
            : `<select id="silent-cat" class="inputs-row" style="width:100%; margin-bottom:10px;">${cleanEntryOptions}</select>
               <button class="btn-silent-start" onclick="window.TimeTrackerManager.startSilentTracker()">🥷 Start Silent Tracker</button>`;

        const countSession = Storage.load('tt_countdown_session');
        let pendingMins = this.pendingMainCountdownMins || 25;
        let pH = Math.floor(pendingMins / 60).toString().padStart(2, '0');
        let pM = (pendingMins % 60).toString().padStart(2, '0');

        let countdownUI = countSession
            ? `<div style="color:#ffb86c; font-weight:bold; margin-bottom:10px; display:flex; align-items:center; gap:8px;"><div class="tt-dot-countdown"></div> ⏱️ Countdown Running</div>
               <div class="timer-display countdown" id="tt-countdown-display" style="cursor:default; border:none; background:transparent;">00:00:00</div>
               <button class="btn-stop" style="display:block; background:#ff5555;" id="btn-count-stop" onclick="window.TimeTrackerManager.triggerStopCountdown()">⏹ Stop & Save</button>`
            : `<select id="countdown-cat" class="inputs-row" style="width:100%; margin-bottom:10px;">${cleanEntryOptions}</select>
               <div class="timer-display countdown" id="tt-countdown-display" onclick="window.TimeTrackerManager.promptMainCountdownTime()" style="cursor:pointer; border:1px dashed #444; border-radius:8px; padding:5px; background:#151515; transition:0.2s; margin-bottom:5px;" title="Click to edit time" onmouseover="this.style.borderColor='#ffb86c'" onmouseout="this.style.borderColor='#444'">
                   ${pH}:${pM}:00
               </div>
               <div style="font-size:10px; color:#888; text-align:center; margin-bottom:10px;">👆 Click the timer to set custom time</div>
               <button class="btn-countdown-start" id="btn-count-start" onclick="window.TimeTrackerManager.startCountdownTimer()">▶ Start Countdown</button>`;

        return `
            <div class="tt-card">
                <h3 style="margin:0 0 15px 0; color:#fff;">⚙️ Time Entry System</h3>
                <p style="font-size:12px; color:#888; margin-top:-5px; margin-bottom:15px;">Main modules track themselves. Use this for custom daily tasks.</p>
                
                <div class="tracker-box mode-live">
                    <div class="tracker-title"><span style="color:#03dac6;">🟢 Live Workspace Timer</span></div>
                    <select id="live-timer-cat" class="inputs-row" style="width:100%;">${cleanEntryOptions}</select>
                    <div class="timer-display" id="tt-timer-display">00:00:00</div>
                    <div id="discipline-container">
                        <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px; font-weight:bold;"><span style="color:#4CAF50;">Discipline</span><span id="discipline-text" style="color:#fff;">100%</span></div>
                        <div class="disc-bar-bg"><div class="disc-bar-fill" id="discipline-fill"></div></div>
                        <div style="font-size:10px; color:#888; margin-top:4px;">-2.5% per min over limit.</div>
                    </div>
                    <button class="btn-start" id="btn-tt-start" onclick="window.TimeTrackerManager.startLiveTimer()">▶ Start Active Timer</button>
                    <button class="btn-stop" id="btn-tt-stop" onclick="window.TimeTrackerManager.triggerStopLive()">⏹ Stop & Save</button>
                </div>

                <div class="tracker-box mode-countdown">
                    <div class="tracker-title"><span style="color:#ffb86c;">⏱️ Custom Countdown</span></div>
                    ${countdownUI}
                </div>

                <div class="tracker-box mode-silent">
                    <div class="tracker-title"><span style="color:#bb86fc;">🥷 Silent Background Tracker</span></div>
                    ${silentUI}
                </div>

                <div class="tracker-box mode-manual">
                    <div class="tracker-title"><span style="color:#4CAF50;">📝 Time-Range Manual Entry</span></div>
                    <div class="inputs-row"><select id="manual-cat" style="flex:2;">${cleanEntryOptions}</select></div>
                    <div class="inputs-row">
                        <span style="font-size:12px; color:#aaa;">From:</span><input type="time" id="manual-start-time" required>
                        <span style="font-size:12px; color:#aaa;">To:</span><input type="time" id="manual-end-time" required>
                    </div>
                    <div class="inputs-row"><input type="text" id="manual-desc" placeholder="Details/Notes..." style="flex:3;"><button class="btn-save" onclick="window.TimeTrackerManager.saveManualRange()">Log Time</button></div>
                </div>
            </div>
        `;
    },

    // 🌟 3. COMPONENT LOGIC 
    promptMainCountdownTime: function() {
        let msg = `
            <div style="display:flex; gap:15px; justify-content:center; margin-top:10px;">
                <div style="flex:1;">
                    <label style="font-size:12px; color:#aaa; display:block; margin-bottom:5px;">Hours</label>
                    <input type="number" id="main-cd-hh-input" class="tt-cm-input" placeholder="0" min="0" value="${Math.floor(this.pendingMainCountdownMins/60)}" style="margin-bottom:0; text-align:center; font-size:18px;">
                </div>
                <div style="flex:1;">
                    <label style="font-size:12px; color:#aaa; display:block; margin-bottom:5px;">Minutes</label>
                    <input type="number" id="main-cd-mm-input" class="tt-cm-input" placeholder="25" min="0" max="59" value="${this.pendingMainCountdownMins%60}" style="margin-bottom:0; text-align:center; font-size:18px;">
                </div>
            </div>
        `;
        this.showModal('confirm', '⏱️ Set Countdown Time', msg, null, 'set-main-countdown-time', null);
    },

    'set-main-countdown-time': function() {
        let hh = parseInt(document.getElementById('main-cd-hh-input').value) || 0;
        let mm = parseInt(document.getElementById('main-cd-mm-input').value) || 0;
        let total = (hh * 60) + mm;
        this.pendingMainCountdownMins = total > 0 ? total : 25; 
        if(this.render) this.render();
    },

    startLiveTimer: function() {
        let cat = document.getElementById('live-timer-cat').value;
        let limitMins = (Storage.load('time_limitations') || []).find(l => l.name === cat)?.limitMins || null;
        Storage.save('tt_active_session', { startTime: Date.now(), category: cat, limitMins: limitMins, warned: false, overtime: false, zeroWarned: false });
        if(this.checkActiveTimer) this.checkActiveTimer(); 
        if(this.render) this.render(); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    },

    triggerStopLive: function() {
        const session = Storage.load('tt_active_session'); if(!session) return;
        const diffMins = Math.max(1, Math.floor((Date.now() - session.startTime) / 60000));
        clearInterval(this.timerInterval); 
        Storage.remove('tt_active_session');
        
        let floatingWidget = document.getElementById('global-floating-timer');
        if(floatingWidget) floatingWidget.style.display = 'none';
        let redAlert = document.getElementById('red-alert-modal');
        if(redAlert) redAlert.style.display = 'none'; 
        let discBox = document.getElementById('discipline-container'); 
        if(discBox) discBox.style.display = 'none';
        
        this.showModal('prompt', 'Session Finished!', `Category: ${session.category}<br>Time: ${this.formatMins(diffMins)}<br><br>What did you do?`, 'e.g. Read Chapter 1', 'stop-live-timer', {diffMins: diffMins, session: session});
    },

    startSilentTracker: function() {
        let cat = document.getElementById('silent-cat').value;
        Storage.save('tt_silent_session', { category: cat, startTime: Date.now() }); 
        if(this.render) this.render(); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    },

    triggerStopSilent: function() {
        const session = Storage.load('tt_silent_session'); if(!session) return;
        const diffMins = Math.max(1, Math.floor((Date.now() - session.startTime) / 60000));
        Storage.remove('tt_silent_session');
        this.showModal('prompt', 'Session Finished!', `Category: ${session.category}<br>Time: ${this.formatMins(diffMins)}<br><br>What did you do?`, 'e.g. Read Chapter 1', 'stop-silent-timer', {diffMins: diffMins, session: session});
    },

    startCountdownTimer: function() {
        let cat = document.getElementById('countdown-cat').value;
        let mins = this.pendingMainCountdownMins || 25;
        Storage.save('tt_countdown_session', { startTime: Date.now(), category: cat, totalMins: mins, warned: false });
        if(this.checkActiveTimer) this.checkActiveTimer();
        if(this.render) this.render();
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    },

    triggerStopCountdown: function() {
        const session = Storage.load('tt_countdown_session'); if(!session) return;
        const diffMins = Math.floor((Date.now() - session.startTime) / 60000);
        const finalMins = Math.max(1, diffMins);
        
        clearInterval(this.countdownInterval);
        Storage.remove('tt_countdown_session');

        let floatingWidget = document.getElementById('global-floating-timer');
        if(floatingWidget) floatingWidget.style.display = 'none';

        this.showModal('prompt', 'Countdown Finished!', `Category: ${session.category}<br>Time Tracked: ${this.formatMins(finalMins)}<br><br>What did you do?`, 'e.g. Deep Work / Break', 'stop-countdown-timer', {diffMins: finalMins, session: session});
    },

    saveManualRange: function() {
        let cat = document.getElementById('manual-cat').value;
        let sTimeStr = document.getElementById('manual-start-time').value;
        let eTimeStr = document.getElementById('manual-end-time').value;
        let desc = document.getElementById('manual-desc').value.trim() || 'Manual Entry';
        
        if(!sTimeStr || !eTimeStr) return this.showModal('alert', 'Error', 'Please select both Start and End times.');
        
        let d = new Date(); let sDate = new Date(d.toDateString() + ' ' + sTimeStr); let eDate = new Date(d.toDateString() + ' ' + eTimeStr);
        if (eDate <= sDate) eDate.setDate(eDate.getDate() + 1); 
        let totalMins = Math.round((eDate - sDate) / 60000);
        
        this.addLog(cat, totalMins, desc, sDate.getTime()); 
        if(this.render) this.render();
    },

    triggerGlobalFloatingStop: function() {
        if(Storage.load('tt_active_session')) this.triggerStopLive();
        else if(Storage.load('tt_countdown_session')) this.triggerStopCountdown();
    },

    // 🌟 SMART ENGINE FIX (Prevents Null Error Crashes on Tabs)
    checkActiveTimer: function() {
        const activeSess = Storage.load('tt_active_session');
        const countSess = Storage.load('tt_countdown_session');
        
        const display = document.getElementById('tt-timer-display');
        const btnStart = document.getElementById('btn-tt-start');
        const btnStop = document.getElementById('btn-tt-stop');
        
        const countDisplay = document.getElementById('tt-countdown-display');
        const btnCountStart = document.getElementById('btn-count-start');
        const btnCountStop = document.getElementById('btn-count-stop');

        const floatingWidget = document.getElementById('global-floating-timer');
        const floatTitle = document.getElementById('gft-title');
        const floatDot = document.getElementById('gft-dot');
        const floatCtx = document.getElementById('gft-context');
        const floatTime = document.getElementById('gft-time');

        if(this.timerInterval) clearInterval(this.timerInterval);
        if(this.countdownInterval) clearInterval(this.countdownInterval);

        if(activeSess) {
            if(display) { 
                if(btnStart) btnStart.style.display = 'none'; 
                if(btnStop) btnStop.style.display = 'block'; 
                if(activeSess.overtime) display.classList.add('overtime');
            }
            
            if(floatingWidget) {
                floatingWidget.style.display = 'block';
                floatTitle.innerText = "🟢 Live Timer"; floatTitle.style.color = "#03dac6";
                floatDot.className = "tt-dot-live";
                floatCtx.innerText = activeSess.titleHint ? activeSess.titleHint : activeSess.category;
            }
            
            this.timerInterval = setInterval(() => {
                let diff = Date.now() - activeSess.startTime;
                let diffMins = Math.floor(diff / 60000);
                let h = Math.floor(diff / 3600000).toString().padStart(2, '0');
                let m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
                let s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
                let timeStr = `${h}:${m}:${s}`;
                
                if(display) display.innerText = timeStr;
                if(floatTime) floatTime.innerText = timeStr;
                
                if(display && activeSess.overtime && activeSess.limitMins) {
                    let extraMins = diffMins - activeSess.limitMins;
                    if(extraMins > 0) {
                        let currentProgress = Math.max(0, 100 - (extraMins * 2.5));
                        let discContainer = document.getElementById('discipline-container');
                        if(discContainer) discContainer.style.display = 'block';
                        let discFill = document.getElementById('discipline-fill');
                        if(discFill) {
                            discFill.style.width = currentProgress + '%';
                            discFill.style.backgroundColor = currentProgress > 50 ? '#4CAF50' : currentProgress > 20 ? '#ffb86c' : '#ff5555';
                        }
                        let discText = document.getElementById('discipline-text');
                        if(discText) discText.innerText = currentProgress.toFixed(1) + '%';
                        
                        if (currentProgress === 0 && !activeSess.zeroWarned) {
                            document.getElementById('alert-main-title').innerText = "❌ DISCIPLINE FAILED";
                            document.getElementById('red-alert-text').innerHTML = "आपने अपने दिमाग को लिटरली यह बताया है कि आपको लिमिटेशन तो बनानी है पर डिसिप्लिन में रहना ही नहीं है! <br><br>प्लीज अपनी इस गलती को सुधारें।";
                            document.getElementById('btn-continue-limit').style.display = 'none'; 
                            document.getElementById('red-alert-modal').style.display = 'flex';
                            activeSess.zeroWarned = true; Storage.save('tt_active_session', activeSess);
                        }
                    }
                }

                if (activeSess.limitMins && diffMins >= activeSess.limitMins && !activeSess.warned) {
                    document.getElementById('alert-main-title').innerText = "⚠️ LIMIT CROSSED";
                    document.getElementById('red-alert-text').innerText = `Warning: You are crossing your limit of ${window.TimeTrackerManager.formatMins(activeSess.limitMins)}!`;
                    document.getElementById('btn-continue-limit').style.display = 'block';
                    document.getElementById('red-alert-modal').style.display = 'flex';
                    activeSess.warned = true; Storage.save('tt_active_session', activeSess);
                }
            }, 1000);
        } 
        else if(countSess) {
            if(countDisplay) { 
                if(btnCountStart) btnCountStart.style.display = 'none'; 
                if(btnCountStop) btnCountStop.style.display = 'block'; 
                countDisplay.style.cursor = 'default'; 
                countDisplay.style.borderColor = 'transparent'; 
            }
            
            if(floatingWidget) {
                floatingWidget.style.display = 'block';
                floatTitle.innerText = "⏱️ Countdown"; floatTitle.style.color = "#ffb86c";
                floatDot.className = "tt-dot-countdown";
                floatCtx.innerText = countSess.titleHint ? countSess.titleHint : countSess.category;
            }

            this.countdownInterval = setInterval(() => {
                let diff = Date.now() - countSess.startTime;
                let remainingMs = (countSess.totalMins * 60000) - diff;
                
                if (remainingMs <= 0) {
                    clearInterval(this.countdownInterval);
                    if(floatTime) floatTime.innerText = "00:00:00";
                    if(countDisplay) countDisplay.innerText = "00:00:00";
                    if(!countSess.warned) {
                        countSess.warned = true; Storage.save('tt_countdown_session', countSess);
                        this.triggerStopCountdown(); 
                    }
                    return;
                }

                let h = Math.floor(remainingMs / 3600000).toString().padStart(2, '0');
                let m = Math.floor((remainingMs % 3600000) / 60000).toString().padStart(2, '0');
                let s = Math.floor((remainingMs % 60000) / 1000).toString().padStart(2, '0');
                let timeStr = `${h}:${m}:${s}`;
                
                if(countDisplay) countDisplay.innerText = timeStr;
                if(floatTime) floatTime.innerText = timeStr;
            }, 1000);
        }
        else {
            if(floatingWidget) floatingWidget.style.display = 'none';
        }
    },

    handleUnderstand: function() {
        this.showModal('alert', 'Promise Reminder', 'You promised to be honest with this Second Brain. Stay disciplined.', null, null, null, true);
        document.getElementById('red-alert-modal').style.display = 'none';
        this.triggerStopLive();
    },
    
    handleContinue: function() {
        const session = Storage.load('tt_active_session');
        if(session) { session.warned = true; session.overtime = true; Storage.save('tt_active_session', session); }
        document.getElementById('red-alert-modal').style.display = 'none'; 
        if(this.checkActiveTimer) this.checkActiveTimer(); 
    },

    // =========================================================
    // 🌟 INTEGRATION MODAL LOGIC (Handled strictly within Entry System)
    // =========================================================
    intStartLive: function() { 
        Storage.save('tt_active_session', { startTime: Date.now(), category: this.intCategory, titleHint: this.intTitle, warned: false, overtime: false }); 
        this.closeIntegrationModal(); 
        if(this.checkActiveTimer) this.checkActiveTimer(); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    },
    
    intStartSilent: function() { 
        Storage.save('tt_silent_session', { startTime: Date.now(), category: this.intCategory, titleHint: this.intTitle }); 
        this.closeIntegrationModal(); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    },
    
    intStartCountdown: function() { 
        // Component-isolated fallback
        let mins = window.TimeTrackerManager.pendingIntCountdownMins || 25;
        Storage.save('tt_countdown_session', { startTime: Date.now(), category: this.intCategory, titleHint: this.intTitle, totalMins: mins, warned: false }); 
        this.closeIntegrationModal(); 
        if(this.checkActiveTimer) this.checkActiveTimer(); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    },
    
    intSaveManual: function() {
        let sTime = document.getElementById('int-manual-start').value; 
        let eTime = document.getElementById('int-manual-end').value;
        if(!sTime || !eTime) return this.showModal('alert', 'Error', 'Select both Start and End times.');
        let d = new Date(); 
        let sDate = new Date(d.toDateString() + ' ' + sTime); 
        let eDate = new Date(d.toDateString() + ' ' + eTime);
        if (eDate <= sDate) eDate.setDate(eDate.getDate() + 1); 
        let totalMins = Math.round((eDate - sDate) / 60000);
        this.addLog(this.intCategory, totalMins, `[${this.intTitle}] Manual Entry`, sDate.getTime());
        this.closeIntegrationModal(); 
        if(this.render) this.render();
    }
});