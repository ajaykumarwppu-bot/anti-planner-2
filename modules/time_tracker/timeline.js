// ==========================================
// Anti Planner 2 - Time Tracker Module (Timeline Component)
// Phase 4: Self-Contained Component (With Smart Zoom & Tooltip Bounds)
// ==========================================

Object.assign(window.TimeTrackerManager, {

    timelineZoomIndex: 0,

    injectTimelineCSS: function() {
        if (!document.getElementById('tt-timeline-styles')) {
            const style = document.createElement('style');
            style.id = 'tt-timeline-styles';
            style.innerHTML = `
                .ut-wrapper { background: #111216; border: 1px solid #2a2b30; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; box-shadow: 0 8px 24px rgba(0,0,0,0.4); width: 100%; }
                .ut-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; border-bottom: 1px solid #2a2b30; background: #15161a; flex-wrap: wrap; gap: 15px; }
                .ut-title-area { display: flex; flex-direction: column; gap: 4px; }
                .ut-title-area h3 { margin: 0; color: #fff; font-size: 18px; font-weight: 600; letter-spacing: 0.5px; }
                .ut-date-picker { display: flex; align-items: center; background: #0a0b0e; border: 1px solid #2a2b30; border-radius: 6px; padding: 4px 10px; gap: 10px; }
                .ut-date-btn { background: none; border: none; color: #888; cursor: pointer; font-size: 12px; font-weight: bold; transition: 0.2s; padding: 0; }
                .ut-date-btn:hover { color: #fff; }
                .ut-current-date { color: #ddd; font-size: 12px; font-weight: 500; min-width: 90px; text-align: center; }
                .ut-stats-area { display: flex; gap: 30px; }
                .ut-stat { display: flex; flex-direction: column; }
                .ut-stat-label { color: #777; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; }
                .ut-stat-value { font-size: 16px; font-weight: bold; color: #fff; }
                .ut-stat-value.untracked { color: #ffb86c; }
                .ut-view-toggle { display: flex; background: #0a0b0e; border: 1px solid #2a2b30; border-radius: 6px; overflow: hidden; }
                .ut-toggle-btn { background: none; border: none; color: #888; padding: 6px 14px; font-size: 11px; font-weight: 500; cursor: pointer; transition: 0.2s; }
                .ut-toggle-btn.active { background: #2a2b30; color: #fff; }
                .ut-toggle-btn:hover:not(.active) { color: #fff; }
                .ut-body { display: flex; position: relative; }
                .ut-sidebar { width: 180px; background: #131418; border-right: 1px solid #2a2b30; flex-shrink: 0; z-index: 2; display: flex; flex-direction: column; }
                .ut-sidebar-header { padding: 10px 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #2a2b30; height: 35px; box-sizing: border-box; }
                .ut-sidebar-title { color: #666; font-size: 10px; font-weight: bold; letter-spacing: 1px; }
                .ut-add-btn { background: none; border: none; color: #aaa; cursor: pointer; font-size: 11px; display: flex; align-items: center; gap: 4px; transition: 0.2s; }
                .ut-add-btn:hover { color: #fff; }
                .ut-task-item { padding: 0 15px; display: flex; align-items: center; border-bottom: 1px solid #1e1f24; color: #ddd; font-size: 12px; gap: 8px; box-sizing: border-box; justify-content: space-between; }
                .ut-task-icon { width: 8px; height: 8px; border-radius: 50%; }
                .ut-del-btn { background: none; border: none; color: #555; cursor: pointer; font-size: 10px; transition: 0.2s; }
                .ut-del-btn:hover { color: #ff5555; }
                .ut-grid-container { flex: 1; overflow-x: auto; overflow-y: hidden; background: #0a0b0e; position: relative; cursor: grab; }
                .ut-grid-container:active { cursor: grabbing; }
                .ut-grid-wrapper { position: relative; }
                .ut-time-ruler { display: flex; position: relative; height: 35px; border-bottom: 1px solid #2a2b30; background: #131418; box-sizing: border-box; }
                .ut-tick { position: absolute; top: 0; bottom: 0; padding-left: 4px; padding-top: 10px; font-weight: 500; font-size: 10px; }
                .ut-now-line { position: absolute; top: 0; bottom: 0; width: 1px; background: #ff4757; z-index: 50; }
                .ut-now-label { position: absolute; top: 8px; transform: translateX(-50%); background: #ff4757; color: #fff; font-size: 9px; padding: 2px 6px; border-radius: 10px; font-weight: bold; white-space: nowrap; }
                .ut-track-group { position: relative; border-bottom: 1px solid #1e1f24; box-sizing: border-box; }
                .ut-track-bg-pattern { position: absolute; top:0; left:0; width: 100%; height: 100%; background-image: linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); pointer-events: none; }
                .ut-clip { position: absolute; height: 24px; border-radius: 4px; overflow: hidden; cursor: pointer; transition: filter 0.2s, transform 0.1s; display: flex; align-items: center; padding: 0 8px; box-sizing: border-box; border: 1px solid rgba(0,0,0,0.2); }
                .ut-clip:hover { filter: brightness(1.3); z-index: 10; transform: scaleY(1.1); box-shadow: 0 2px 10px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.4); }
                .ut-clip-title { font-size: 11px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #fff; letter-spacing: 0.3px; }
            `;
            document.head.appendChild(style);
        }
    },

    changeTimelineZoom: function(dir) {
        if(this.timelineZoomIndex === undefined) this.timelineZoomIndex = 0;
        let oldZoom = this.timelineZoomIndex;
        this.timelineZoomIndex += dir;
        
        if(this.timelineZoomIndex < 0) this.timelineZoomIndex = 0;
        if(this.timelineZoomIndex > 3) this.timelineZoomIndex = 3;
        
        if(oldZoom !== this.timelineZoomIndex && this.render) {
            const viewport = document.getElementById('timeline-viewport');
            let scrollCenterRatio = 0;
            if(viewport) {
                scrollCenterRatio = (viewport.scrollLeft + (viewport.clientWidth / 2)) / viewport.scrollWidth;
            }
            
            this.render();
            
            const newViewport = document.getElementById('timeline-viewport');
            if(newViewport) {
                newViewport.scrollLeft = (scrollCenterRatio * newViewport.scrollWidth) - (newViewport.clientWidth / 2);
            }
        }
    },

    getTimelineHTML: function() {
        const tlDateStr = this.formatDateObj(this.tlDate);
        const activeLimitations = this.getActiveLimitations(tlDateStr);
        const tlLogs = this.getUniversalLogs(tlDateStr);
        
        let tlTotalMins = 0; tlLogs.forEach(l => tlTotalMins += l.durationMinutes);
        let tlUntrackedMins = Math.max(0, 1440 - tlTotalMins);

        const baseModules = ['Subject Tracker', 'Goal Tracker', 'Habit Tracker', 'Task Tracker'];
        const dayCustomTasks = Storage.load('ut_custom_tasks_' + tlDateStr) || [];

        return `
            <div class="ut-wrapper">
                <div class="ut-header">
                    <div class="ut-title-area" style="flex-direction:row; align-items:center; gap:15px;">
                        <h3>Universal Timeline</h3>
                        <div style="display:flex; background:#0a0b0e; border:1px solid #2a2b30; border-radius:6px; overflow:hidden;">
                            <button class="ut-toggle-btn" onclick="window.TimeTrackerManager.changeTimelineZoom(1)" title="Zoom In" style="padding:4px 10px; font-size:13px;">🔍+</button>
                            <button class="ut-toggle-btn" onclick="window.TimeTrackerManager.changeTimelineZoom(-1)" title="Zoom Out" style="padding:4px 10px; font-size:13px; border-left:1px solid #2a2b30;">🔍-</button>
                        </div>
                    </div>
                    <div class="ut-stats-area">
                        <div class="ut-stat"><span class="ut-stat-label">Total Tracked</span><span class="ut-stat-value">${this.formatMins(tlTotalMins)}</span></div>
                        <div class="ut-stat"><span class="ut-stat-label">Untracked Time</span><span class="ut-stat-value untracked">${this.formatMins(tlUntrackedMins)}</span></div>
                    </div>
                    <div class="ut-view-toggle">
                        <button class="ut-toggle-btn ${this.tlView==='Day'?'active':''}" onclick="window.TimeTrackerManager.changeTlView('Day')">Day</button>
                        <button class="ut-toggle-btn ${this.tlView==='Week'?'active':''}" onclick="window.TimeTrackerManager.changeTlView('Week')">Week</button>
                        <button class="ut-toggle-btn ${this.tlView==='Month'?'active':''}" onclick="window.TimeTrackerManager.changeTlView('Month')">Month</button>
                    </div>
                </div>
                <div class="ut-body">${this.generateEditorTimelineBody(tlLogs, baseModules, dayCustomTasks, activeLimitations)}</div>
            </div>
        `;
    },

    render: function() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        this.injectTimelineCSS();
        if(this.injectEntryCSS) this.injectEntryCSS();
        if(this.injectLimitsCSS) this.injectLimitsCSS();

        const dataMap = this.calculateTodayData();
        const tlDateStr = this.formatDateObj(this.tlDate);
        const activeLimitations = this.getActiveLimitations(tlDateStr);
        
        let alertsHtml = '';
        if (tlDateStr === this.getTodayStr()) {
            activeLimitations.forEach(lim => {
                let spent = dataMap[lim.name] || 0;
                if (spent > lim.limitMins) {
                    let extra = spent - lim.limitMins;
                    alertsHtml += `<div class="alert-item"><strong>⚠️ Alert:</strong> You spent <b>${this.formatMins(extra)} extra</b> on <b>${lim.name}</b> today.</div>`;
                }
            });
        }
        if(alertsHtml === '') alertsHtml = `<div class="no-alerts">✅ Great job! You are disciplined and within limits today.</div>`;

        let html = `
            <div id="time-tracker-view">
                <div class="tt-header">
                    <div class="ut-title-area">
                        <h2>⏳ Daily Time Headquarters</h2>
                        <p style="color:#aaa; font-size:14px; margin:5px 0 0 0;">Your Comprehensive 24-Hour Breakdown</p>
                    </div>
                    <button class="btn-nuke" onclick="window.TimeTrackerManager.triggerNukeData()">🔄 Reset All Time Data</button>
                </div>

                <div class="tt-row">
                    ${this.getTimelineHTML ? this.getTimelineHTML() : ''}
                </div>

                <div class="tt-row">
                    <div class="alerts-section">
                        <h3 style="color:#ff5555; font-size:16px; margin:0 0 15px 0;">Live Alerts & Discipline Status</h3>
                        ${alertsHtml}
                    </div>
                </div>

                <div class="tt-row">
                    ${this.getEntryHTML ? this.getEntryHTML() : ''}
                    ${this.getLimitsHTML ? this.getLimitsHTML() : ''}
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        if(this.checkActiveTimer) this.checkActiveTimer();
        this.attachTimelineDrag();
        setTimeout(() => this.attachTooltipEvents(), 100);
    },

    generateEditorTimelineBody: function(tlLogs, baseModules, dayCustomTasks, limitations) {
        if(this.tlView !== 'Day') return `<div style="padding: 40px; color: #888; text-align: center; width: 100%;"><b>${this.tlView} View</b> is under construction.</div>`;
        
        if(this.timelineZoomIndex === undefined) this.timelineZoomIndex = 0;
        const zoomMultipliers = [1, 2, 4, 12]; 
        const tickIntervals = [60, 30, 15, 5]; 
        
        let zIndex = this.timelineZoomIndex;
        let widthMult = zoomMultipliers[zIndex];
        let interval = tickIntervals[zIndex];
        
        let wrapperWidth = Math.max(1000, 1000 * widthMult);
        let bgGridPct = (interval / 1440) * 100;

        const limitNames = limitations.map(l => l.name);
        const allTracks = [...baseModules, ...dayCustomTasks, ...limitNames];
        const uniqueTracks = [...new Set(allTracks)];
        
        let sidebarHtml = `<div class="ut-sidebar-header"><span class="ut-sidebar-title">TASKS</span><button class="ut-add-btn" onclick="window.TimeTrackerManager.addCustomTask()">+ Add Task</button></div>`;
        let tracksHtml = '';
        let rulerHtml = '';

        for(let m = 0; m <= 1440; m += interval) {
            let leftPct = (m / 1440) * 100;
            let h = Math.floor(m / 60);
            let min = m % 60;
            let ampm = h >= 12 ? 'PM' : 'AM';
            let displayH = h % 12 || 12;
            
            let timeLabel = '';
            if (min === 0) {
                timeLabel = (h === 0 || h === 24) ? '12 AM' : (h === 12 ? '12 PM' : `${displayH} ${ampm}`);
            } else {
                timeLabel = `${displayH}:${min.toString().padStart(2, '0')}`;
            }

            let isHour = (min === 0);
            let borderStyle = isHour ? '1px dashed #444' : '1px dotted #222';
            let colorStyle = isHour ? '#aaa' : '#666';
            
            rulerHtml += `<div class="ut-tick" style="left:${leftPct}%; border-left:${borderStyle}; color:${colorStyle};">${timeLabel}</div>`;
        }

        let now = new Date(); let redLineHtml = '';
        if(this.formatDateObj(now) === this.formatDateObj(this.tlDate)) {
            let pct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
            redLineHtml = `<div class="ut-now-line" style="left:${pct}%;"><div class="ut-now-label">Now – ${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div></div>`;
        }

        uniqueTracks.forEach(trackName => {
            let trackColor = this.getColor(trackName);
            let isBase = baseModules.includes(trackName);
            let displayName = isBase ? trackName.replace(' Tracker', '') : trackName;
            
            let tLogs = tlLogs.filter(l => l.module === trackName);
            let subTracks = [];
            tLogs.forEach(log => {
                let placed = false;
                for (let i = 0; i < subTracks.length; i++) {
                    let lastLogEnd = subTracks[i][subTracks[i].length - 1].startTime + (subTracks[i][subTracks[i].length - 1].durationMinutes * 60000);
                    if (log.startTime >= lastLogEnd) { subTracks[i].push(log); placed = true; break; }
                }
                if (!placed) subTracks.push([log]); 
            });

            let rowHeight = Math.max(40, subTracks.length * 30 + 10); 
            let delBtn = isBase ? '' : `<button class="ut-del-btn" onclick="window.TimeTrackerManager.deleteCustomTask('${trackName}')" title="Delete">✖</button>`;
            sidebarHtml += `<div class="ut-task-item" style="height: ${rowHeight}px;"><div style="display:flex; align-items:center; gap:8px; flex:1; overflow:hidden;"><div class="ut-task-icon" style="background:${trackColor}; flex-shrink:0;"></div><span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${displayName}</span></div>${delBtn}</div>`;

            let subTracksHtml = subTracks.map((subTrack, idx) => {
                return subTrack.map(log => {
                    let startD = new Date(log.startTime);
                    let leftPct = (((startD.getHours() * 60) + startD.getMinutes()) / 1440) * 100;
                    let widthPct = (log.durationMinutes / 1440) * 100;
                    
                    let endT = new Date(log.startTime + (log.durationMinutes * 60000)).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                    let cleanAction = log.child;
                    let cleanCtx = log.module;
                    let match = log.child.match(/^\[(.*?)\]\s*(.*)$/);
                    if(match) { cleanCtx = match[1]; cleanAction = match[2]; }
                    
                    let tooltipData = encodeURIComponent(`${log.module}|${cleanCtx}|${cleanAction}|${startD.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${endT} (${this.formatMins(log.durationMinutes)})`);
                    
                    return `<div class="ut-clip tooltip-trigger" data-cat="${log.originalCat}" data-details="${tooltipData}" style="left: ${leftPct}%; width: ${widthPct}%; background: ${log.color}; top: ${idx * 30 + 5}px;"><div class="ut-clip-title">${cleanAction}</div></div>`;
                }).join('');
            }).join('');
            
            tracksHtml += `<div class="ut-track-group" style="height: ${rowHeight}px;"><div class="ut-track-bg-pattern" style="background-size: ${bgGridPct}% 100%;"></div>${subTracksHtml}</div>`;
        });
        
        return `<div class="ut-sidebar">${sidebarHtml}</div><div class="ut-grid-container" id="timeline-viewport"><div class="ut-grid-wrapper" style="min-width: ${wrapperWidth}px;"><div class="ut-time-ruler">${rulerHtml}</div>${redLineHtml}${tracksHtml}</div></div>`;
    },

    attachTimelineDrag: function() {
        const slider = document.getElementById('timeline-viewport');
        if(!slider) return;
        let isDown = false; let startX; let scrollLeft;
        slider.addEventListener('mousedown', (e) => { isDown = true; slider.style.cursor = 'grabbing'; startX = e.pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft; });
        slider.addEventListener('mouseleave', () => { isDown = false; slider.style.cursor = 'grab'; });
        slider.addEventListener('mouseup', () => { isDown = false; slider.style.cursor = 'grab'; });
        slider.addEventListener('mousemove', (e) => { if(!isDown) return; e.preventDefault(); slider.scrollLeft = scrollLeft - ((e.pageX - slider.offsetLeft - startX) * 1.5); });
    },

    // 🌟 SMART TOOLTIP LOGIC (Fixes the Clipping Bug!)
    attachTooltipEvents: function() {
        const triggers = document.querySelectorAll('.tooltip-trigger');
        const tooltip = document.getElementById('tt-tooltip');
        if(!tooltip) return;

        triggers.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                let cat = el.getAttribute('data-cat');
                let specificDetails = el.getAttribute('data-details');
                let detailsHtml = '';
                
                if (specificDetails) {
                    let parts = decodeURIComponent(specificDetails).split('|');
                    detailsHtml = `
                        <div class="tt-tooltip-header">Feature: ${parts[0]}</div>
                        <div class="tt-tooltip-ctx">${parts[1]}</div>
                        <div class="tt-tooltip-act">${parts[2]}</div>
                        <div class="tt-tooltip-time">⏱️ ${parts[3]}</div>
                    `;
                } else {
                    if (cat === 'Untracked') {
                        detailsHtml = `<div class="tt-tooltip-header">Untracked</div><div class="tt-tooltip-act">Time unaccounted for today.</div>`;
                    } else {
                        detailsHtml = `<div class="tt-tooltip-header">${cat} Logs</div><ul class="tt-tooltip-list">`;
                        let allLogs = Storage.load('time_logs') || [];
                        let catLogs = allLogs.filter(l => l.date === this.getTodayStr() && l.category === cat);
                        if(catLogs.length === 0) detailsHtml += `<li>No details available.</li>`;
                        catLogs.forEach(l => {
                            let match = l.title.match(/^\[(.*?)\]\s*(.*)$/);
                            let dispTitle = match ? `<b>${match[1]}</b>: ${match[2]}` : l.title;
                            detailsHtml += `<li style="margin-bottom:4px; font-size:12px;"><b>${window.TimeTrackerManager.formatMins(l.durationMinutes)}</b> - ${dispTitle}</li>`;
                        });
                        detailsHtml += `</ul>`;
                    }
                }
                
                tooltip.innerHTML = detailsHtml; 
                tooltip.style.opacity = '1'; 
                
                // --- Safe Boundary Math ---
                let x = e.clientX + 15;
                let y = e.clientY + 15;
                
                // If tooltip goes out from right edge (300px is safe width margin)
                if (x + 300 > window.innerWidth) {
                    x = e.clientX - 300; 
                }
                // If tooltip goes out from bottom edge (150px is safe height margin)
                if (y + 150 > window.innerHeight) {
                    y = e.clientY - 150;
                }

                tooltip.style.left = x + 'px'; 
                tooltip.style.top = y + 'px';
            });
            el.addEventListener('mouseout', () => { tooltip.style.opacity = '0'; });
        });
    }
});