// ==========================================
// Anti Planner 2 - Time Tracker Module (Limitations Component)
// Self-Contained: CSS, HTML, and Logic for Limits
// ==========================================

Object.assign(window.TimeTrackerManager, {

    // 🌟 1. COMPONENT CSS
    injectLimitsCSS: function() {
        if (!document.getElementById('tt-limits-styles')) {
            const style = document.createElement('style');
            style.id = 'tt-limits-styles';
            style.innerHTML = `
                .limit-row { display: flex; justify-content: space-between; align-items: center; background: #121212; padding: 10px; border-radius: 6px; margin-bottom: 10px; border-left: 3px solid #ff5555; }
            `;
            document.head.appendChild(style);
        }
    },

    // 🌟 2. COMPONENT HTML GENERATOR
    getLimitsHTML: function() {
        const tlDateStr = this.formatDateObj(this.tlDate);
        const activeLimitations = this.getActiveLimitations(tlDateStr);

        return `
            <div class="tt-card">
                <h3 style="margin:0 0 15px 0; color:#ff5555;">⚠️ Task Limitations (Daily)</h3>
                <p style="font-size:11px; color:#888; margin-top:-5px; margin-bottom:15px;">Set maximum time limits for specific tasks.</p>
                <div id="limitations-list">
                    ${activeLimitations.length === 0 ? '<p style="color:#666; font-size:13px;">No limitations added yet.</p>' : ''}
                    ${activeLimitations.map(lim => `
                        <div class="limit-row">
                            <div style="flex:1;">
                                <strong style="color:#fff;">${lim.name}</strong> 
                                ${lim.isDaily === false ? '<span style="background:#444; color:#fff; font-size:9px; padding:2px 4px; border-radius:3px; margin-left:5px;">Today Only</span>' : ''}
                                <br><span style="color:#aaa; font-size:12px;">Limit: ${this.formatMins(lim.limitMins)}</span>
                            </div>
                            <div style="display:flex; gap:10px;">
                                <button onclick="window.TimeTrackerManager.editLimitation('${lim.id}')" style="background:none; border:none; color:#03dac6; cursor:pointer;" title="Edit Limit">✏️</button>
                                <button onclick="window.TimeTrackerManager.deleteLimitation('${lim.id}')" style="background:none; border:none; color:#ff5555; cursor:pointer;" title="Delete Limit">✖</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="inputs-row" style="margin-top:20px;">
                    <input type="text" id="limit-name" placeholder="Name (e.g. Gaming)" style="flex:2; background:#1a1a1a; color:#fff; border:1px solid #444; padding:8px; border-radius:4px; outline:none;">
                    <input type="number" id="limit-hh" placeholder="HH" style="width:50px; background:#1a1a1a; color:#fff; border:1px solid #444; padding:8px; border-radius:4px; outline:none;" min="0">
                    <input type="number" id="limit-mm" placeholder="MM" style="width:50px; background:#1a1a1a; color:#fff; border:1px solid #444; padding:8px; border-radius:4px; outline:none;" min="0" max="59">
                </div>
                <div style="display:flex; align-items:center; gap:10px; margin-top:10px;">
                    <select id="limit-type" style="background:#1a1a1a; border:1px solid #444; color:#fff; padding:8px; border-radius:4px; flex:1; outline:none;">
                        <option value="daily">🔄 Daily Repeating</option>
                        <option value="today">📅 Today Only</option>
                    </select>
                    <button class="btn-save" style="flex:1; background:#ff5555; color:#fff; font-weight:bold; border:none; padding:8px; border-radius:4px; cursor:pointer;" onclick="window.TimeTrackerManager.addLimitation()">+ Add Limit</button>
                </div>
            </div>
        `;
    },

    // 🌟 3. COMPONENT LOGIC
    addLimitation: function() {
        let name = document.getElementById('limit-name').value.trim();
        let totalMins = ((parseInt(document.getElementById('limit-hh').value) || 0) * 60) + (parseInt(document.getElementById('limit-mm').value) || 0);
        let limitType = document.getElementById('limit-type').value;
        let isDaily = (limitType === 'daily');

        if(!name || totalMins <= 0) return this.showModal('alert', 'Error', 'Please enter a valid name and limit.');
        
        let limits = Storage.load('time_limitations') || [];
        limits.push({ id: 'lim_' + Date.now(), name: name, limitMins: totalMins, isDaily: isDaily, date: this.getTodayStr() });
        Storage.save('time_limitations', limits); 
        
        if(this.render) this.render();
    }
});