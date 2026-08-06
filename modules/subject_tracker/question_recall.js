// ==========================================
// Sub-Feature 8: Question Recall Module - WITH SMART GATEKEEPER
// Handles Action-Based Dynamic Recall, Cards, Compact History, Timestamps & Soft Deletes
// ==========================================

let isRecallSessionActive = false;

// 🌟 Helper Function for Toggle (Cards Show/Hide)
function toggleRecallElement(elementId) {
    let el = document.getElementById(elementId);
    if(el) {
        el.style.display = (el.style.display === 'none') ? 'block' : 'none';
    }
}

// 🚨 Custom Alert Modal (Replaces Browser's default alert)
function showCustomRecallAlert(message) {
    let overlay = document.createElement('div');
    overlay.id = 'recall-custom-alert';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:99999; display:flex; justify-content:center; align-items:center; animation: fadeIn 0.2s;';
    
    let box = document.createElement('div');
    box.style.cssText = 'background:#1a1a1a; border:1px solid #ff5555; border-radius:10px; padding:25px; max-width:400px; width:90%; text-align:center; box-shadow:0 15px 35px rgba(255,85,85,0.4); transform: translateY(-20px); animation: slideDown 0.3s forwards;';
    
    box.innerHTML = `
        <h3 style="color:#ff5555; margin:0 0 15px 0; font-size:20px;">🚨 Validation Failed</h3>
        <p style="color:#ddd; font-size:14px; line-height:1.6; margin-bottom:20px;">${message}</p>
        <button onclick="document.getElementById('recall-custom-alert').remove()" style="background:#ff5555; color:#fff; border:none; padding:10px 25px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:14px; box-shadow:0 4px 10px rgba(255,85,85,0.3);">Understood</button>
    `;
    
    overlay.appendChild(box);
    document.body.appendChild(overlay);
}

// 🌟 NEW: Custom Confirm Modal for Soft Deleting Recall History
function showCustomRecallConfirm(histId) {
    let overlay = document.createElement('div');
    overlay.id = 'recall-custom-confirm';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:99999; display:flex; justify-content:center; align-items:center; animation: fadeIn 0.2s;';
    
    let box = document.createElement('div');
    box.style.cssText = 'background:#1a1a1a; border:1px solid #ffb86c; border-radius:10px; padding:25px; max-width:400px; width:90%; text-align:center; box-shadow:0 15px 35px rgba(255,184,108,0.3); transform: translateY(-20px); animation: slideDown 0.3s forwards;';
    
    box.innerHTML = `
        <h3 style="color:#ffb86c; margin:0 0 15px 0; font-size:18px;">🗑️ Delete Recall Record?</h3>
        <p style="color:#ddd; font-size:13px; line-height:1.5; margin-bottom:20px;">This recall session will be removed from your workspace, but saved in your permanent History log.</p>
        <div style="display:flex; gap:10px; justify-content:center;">
            <button onclick="document.getElementById('recall-custom-confirm').remove()" style="flex:1; background:#333; color:#fff; border:none; padding:10px; border-radius:5px; font-weight:bold; cursor:pointer;">Cancel</button>
            <button onclick="softDeleteQuestionRecallLog('${histId}'); document.getElementById('recall-custom-confirm').remove();" style="flex:1; background:#ff5555; color:#fff; border:none; padding:10px; border-radius:5px; font-weight:bold; cursor:pointer; box-shadow:0 4px 10px rgba(255,85,85,0.3);">Yes, Delete</button>
        </div>
    `;
    
    overlay.appendChild(box);
    document.body.appendChild(overlay);
}

// 🌟 NEW: Soft Delete Logic for Question Recall History
function softDeleteQuestionRecallLog(histId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    if (chap && chap.questionRecall && chap.questionRecall.history) {
        let target = chap.questionRecall.history.find(h => h.id === histId);
        if (target) {
            target.isDeleted = true;
            target.deletedAt = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
            saveData(data);
            if (typeof renderStudyPlanner === 'function') renderStudyPlanner();
        }
    }
}

function renderQuestionRecallModule(chapterData) {
    // 🌟 INJECT DYNAMIC STYLES (For Purple Aura Hover & Animations)
    if (!document.getElementById('recall-dynamic-styles')) {
        const style = document.createElement('style');
        style.id = 'recall-dynamic-styles';
        style.innerHTML = `
            .recall-history-card {
                background: #121212; border-radius: 6px; border: 1px solid #222; border-left: 3px solid #2196F3;
                transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
                margin-bottom: 10px; overflow: hidden;
            }
            .recall-history-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 8px 18px rgba(187, 134, 252, 0.25);
                border-left-color: #bb86fc;
                border-color: #444;
            }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes slideDown { from { transform: translateY(-20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        `;
        document.head.appendChild(style);
    }

    let html = '<div style="margin-bottom:25px; background:#1a1a1a; padding:20px; border-radius:8px; border:1px solid #2196F3;">';
    html += '<h3 style="color:#2196F3; margin:0 0 15px 0;">🛡️ Question Recall System</h3>';
    
    if (chapterData.status !== 'Completed') {
        html += '<div style="background:#121212; padding:15px; border-radius:8px; border:1px dashed #ff5555; text-align:center; color:#ff5555; font-weight:bold;">';
        html += '🔒 Complete the chapter to unlock the Question Recall system.</div></div>';
        return html;
    }

    if (!chapterData.questionRecall || chapterData.questionRecall.isActive !== undefined) {
        chapterData.questionRecall = { history: chapterData.questionRecall?.history || [] };
    }

    let qr = chapterData.questionRecall;
    
    // 🌟 सिर्फ बिना डिलीट हुए एक्टिव सोर्सेज को लो
    let sources = (chapterData.practiceSources || []).filter(s => !s.isDeleted);
    
    // ==========================================
    // 2. ACTIVE SESSION UI (Cards System)
    // ==========================================
    if (isRecallSessionActive) {
        html += '<div style="background:#121212; padding:15px; border-radius:6px; border:1px dashed #2196F3;">';
        html += '<h4 style="color:#fff; margin-top:0; margin-bottom:5px;">📝 Today\'s Recall Session</h4>';
        html += '<p style="color:#aaa; font-size:12px; margin-bottom:15px;">Click on a source card to expand and select items.</p>';

        let hasQuestions = false;

        sources.forEach(src => {
            // 🌟 सिर्फ एक्टिव क्वेश्चंस और पेजेज को लो
            let imp = (src.impQs || []).filter(q => !q.isDeleted);
            let multi = (src.multiAttempts || []).filter(q => !q.isDeleted);
            let logs = (src.logs || []).filter(l => !l.isDeleted);

            if (imp.length > 0 || multi.length > 0 || logs.length > 0) {
                hasQuestions = true;
                let cardBodyId = 'recall-card-' + src.id;

                html += `<div style="margin-bottom:10px; background:#1e1e1e; border-radius:5px; border:1px solid #444;">`;
                html += `<div onclick="toggleRecallElement('${cardBodyId}')" style="padding:12px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; border-left:3px solid #bb86fc;">
                             <h5 style="color:#bb86fc; margin:0; font-size:14px;">📚 ${src.name}</h5>
                             <span style="color:#888; font-size:10px;">(Click to open) ▼</span>
                         </div>`;

                html += `<div id="${cardBodyId}" style="display:none; padding:15px; border-top:1px solid #333; background:#181818;">`;

                // 🔥 Important
                if (imp.length > 0) {
                    html += `<div style="font-size:12px; color:#ffb86c; margin-bottom:5px; font-weight:bold;">🔥 Important Questions:</div>`;
                    html += `<div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">`;
                    imp.forEach(q => {
                        let rc = q.recallCount || 0;
                        html += `<label style="background:#2a2a2a; border:1px solid #444; padding:6px 10px; border-radius:4px; display:flex; flex-direction:column; align-items:center; cursor:pointer;">
                                    <div style="display:flex; gap:5px; align-items:center;">
                                        <input type="checkbox" class="recall-chk" data-src="${src.id}" data-type="imp" data-id="${q.id}"> 
                                        <b style="color:#fff; font-size:13px;">Q.${q.qNum}</b>
                                    </div>
                                    <span style="font-size:9px; color:${rc>0?'#4CAF50':'#888'}; margin-top:4px; font-weight:bold;">${rc>0 ? rc+' time(s) recalled' : 'Not recalled yet'}</span>
                                </label>`;
                    });
                    html += `</div>`;
                }

                // 🔄 Multi Attempts
                if (multi.length > 0) {
                    html += `<div style="font-size:12px; color:#2196F3; margin-bottom:5px; font-weight:bold;">🔄 Multiple Attempts:</div>`;
                    html += `<div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">`;
                    multi.forEach(q => {
                        let rc = q.recallCount || 0;
                        html += `<label style="background:#2a2a2a; border:1px solid #444; padding:6px 10px; border-radius:4px; display:flex; flex-direction:column; align-items:center; cursor:pointer;">
                                    <div style="display:flex; gap:5px; align-items:center;">
                                        <input type="checkbox" class="recall-chk" data-src="${src.id}" data-type="multi" data-id="${q.id}"> 
                                        <b style="color:#fff; font-size:13px;">Q.${q.qNum} <span style="color:#aaa; font-size:10px;">(${q.attempts} att)</span></b> 
                                    </div>
                                    <span style="font-size:9px; color:${rc>0?'#4CAF50':'#888'}; margin-top:4px; font-weight:bold;">${rc>0 ? rc+' time(s) recalled' : 'Not recalled yet'}</span>
                                </label>`;
                    });
                    html += `</div>`;
                }

                // 📄 Pages
                if (logs.length > 0) {
                    html += `<div style="font-size:12px; color:#03dac6; margin-bottom:5px; font-weight:bold;">📄 Important Pages:</div>`;
                    html += `<div style="display:flex; flex-wrap:wrap; gap:8px;">`;
                    logs.forEach(l => {
                        let rc = l.recallCount || 0;
                        html += `<label style="background:#2a2a2a; border:1px solid #444; padding:6px 10px; border-radius:4px; display:flex; flex-direction:column; align-items:center; cursor:pointer;">
                                    <div style="display:flex; gap:5px; align-items:center;">
                                        <input type="checkbox" class="recall-chk" data-src="${src.id}" data-type="log" data-id="${l.id}"> 
                                        <b style="color:#fff; font-size:13px;">Pg.${l.page}</b>
                                    </div>
                                    <span style="font-size:9px; color:${rc>0?'#4CAF50':'#888'}; margin-top:4px; font-weight:bold;">${rc>0 ? rc+' time(s) recalled' : 'Not recalled yet'}</span>
                                </label>`;
                    });
                    html += `</div>`;
                }

                html += `</div></div>`; 
            }
        });

        if (!hasQuestions) {
            html += '<p style="color:#888; font-size:13px; font-style:italic;">No Important Qs, Multi Attempts, or Pages found.</p>';
        }

        // 🚨 New Questions Entry
        html += `<div style="margin-top:20px; padding-top:15px; border-top:1px dashed #444;">
                    <h5 style="color:#03dac6; margin:0 0 10px 0; font-size:13px;">➕ New questions solved today? (Optional)</h5>
                    <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
                        <input type="number" id="qrecall-new-count" placeholder="No. of Qs" min="1" style="padding:8px; width:90px; background:#222; color:#fff; border:1px solid #444; border-radius:4px; font-size:12px;">
                        <select id="qrecall-new-source" style="padding:8px; background:#222; color:#fff; border:1px solid #444; border-radius:4px; flex:1; font-size:12px;">
                            <option value="">-- Choose Source --</option>`;
        sources.forEach(s => { html += `<option value="${s.id}">${s.name}</option>`; });
        html += `</select></div></div>`;

        html += `<div style="margin-top:20px; display:flex; gap:10px;">
                    <button onclick="saveRecallSession()" style="flex:1; background:#4CAF50; color:#fff; font-weight:bold; border:none; padding:10px; border-radius:5px; cursor:pointer;">✅ Save Session</button>
                    <button onclick="cancelRecallSession()" style="background:#ff5555; color:#fff; font-weight:bold; border:none; padding:10px; border-radius:5px; cursor:pointer;">❌ Cancel</button>
                </div></div></div>`;
        return html;
    }

    // ==========================================
    // 3. DEFAULT VIEW & HISTORY (Hover Cards & Compact View)
    // ==========================================
    html += '<div style="text-align:center; padding:20px; background:#121212; border-radius:6px; border:1px dashed #444;">';
    html += '<button onclick="startRecallSession()" style="background:#2196F3; color:#fff; font-weight:bold; border:none; padding:10px 20px; border-radius:5px; cursor:pointer; font-size:14px; box-shadow:0 4px 10px rgba(33,150,243,0.3);">⚡ Add Question Recall</button>';
    html += '</div>';

    // 🌟 सिर्फ बिना डिलीट हुई एक्टिव हिस्ट्री को ही दिखाओ
    let activeHistory = (qr.history || []).filter(h => !h.isDeleted);

    if (activeHistory.length > 0) {
        html += '<div style="margin-top:20px;">';
        html += '<h4 style="color:#aaa; font-size:13px; margin-bottom:10px; border-bottom:1px solid #333; padding-bottom:5px;">🕒 Recall History</h4>';
        
        let recentHistory = activeHistory.slice(-10).reverse(); 
        
        recentHistory.forEach(h => {
            let histId = 'hist-detail-' + h.id;
            
            // 🔹 CARD CONTAINER (with Hover Class & Delete Button)
            html += `<div class="recall-history-card">
                        <div style="padding:12px; display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                            <div onclick="toggleRecallElement('${histId}')" style="cursor:pointer; flex:1; display:flex; flex-direction:column; gap:4px;">
                                <div style="display:flex; justify-content:space-between; color:#ccc; font-size:12px; padding-right:10px;">
                                    <span><b>🗓️ ${h.timestamp || h.date}</b></span>
                                    <span>Recalled: <b style="color:#2196F3;">${h.recalledCount || 0} items</b></span>
                                </div>`;
            if(h.newQsCount > 0) {
                html += `       <div style="color:#03dac6; font-size:11px;">➕ Added <b>${h.newQsCount}</b> Qs to '${h.sourceName}'</div>`;
            }
            html += `       </div>
                            <button onclick="showCustomRecallConfirm('${h.id}')" title="Delete Recall Record" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:14px; padding:2px;">🗑️</button>
                        </div>`; 

            // 🔹 COMPACT HISTORY DETAILS (Hidden by default)
            html += `<div id="${histId}" style="display:none; padding:15px; background:#181818; border-top:1px dashed #333;">`;
            
            if (h.detailedLog && h.detailedLog.length > 0) {
                let groupedData = {};
                h.detailedLog.forEach(log => {
                    if (!groupedData[log.sourceName]) {
                        groupedData[log.sourceName] = { imp: [], att2: [], att3: [], att4: [], pages: [] };
                    }
                    if (log.type === 'Important') groupedData[log.sourceName].imp.push(log.identifier);
                    else if (log.type === 'Important Page') groupedData[log.sourceName].pages.push(log.identifier);
                    else if (log.type === 'Multi-Attempt') {
                        if (log.attempts === 2) groupedData[log.sourceName].att2.push(log.identifier);
                        else if (log.attempts === 3) groupedData[log.sourceName].att3.push(log.identifier);
                        else groupedData[log.sourceName].att4.push(log.identifier);
                    }
                });

                for (let sourceName in groupedData) {
                    let grp = groupedData[sourceName];
                    html += `<div style="margin-bottom:12px;">
                                <div style="color:#bb86fc; font-size:12px; font-weight:bold; margin-bottom:4px;">📚 ${sourceName}</div>
                                <div style="padding-left:10px; border-left:2px solid #333;">`;
                    
                    if (grp.imp.length > 0) {
                        html += `<div style="font-size:11px; color:#fff; margin-bottom:3px;"><span style="color:#ffb86c; width:80px; display:inline-block;">Important:</span> <b style="color:#ccc;">${grp.imp.join(', ')}</b></div>`;
                    }
                    if (grp.att2.length > 0) {
                        html += `<div style="font-size:11px; color:#fff; margin-bottom:3px;"><span style="color:#4CAF50; width:80px; display:inline-block;">2 Attempts:</span> <b style="color:#ccc;">${grp.att2.join(', ')}</b></div>`;
                    }
                    if (grp.att3.length > 0) {
                        html += `<div style="font-size:11px; color:#fff; margin-bottom:3px;"><span style="color:#ffb86c; width:80px; display:inline-block;">3 Attempts:</span> <b style="color:#ccc;">${grp.att3.join(', ')}</b></div>`;
                    }
                    if (grp.att4.length > 0) {
                        html += `<div style="font-size:11px; color:#fff; margin-bottom:3px;"><span style="color:#ff5555; width:80px; display:inline-block;">4+ Attempts:</span> <b style="color:#ccc;">${grp.att4.join(', ')}</b></div>`;
                    }
                    if (grp.pages.length > 0) {
                        html += `<div style="font-size:11px; color:#fff; margin-bottom:3px;"><span style="color:#03dac6; width:80px; display:inline-block;">Pages:</span> <b style="color:#ccc;">${grp.pages.join(', ')}</b></div>`;
                    }
                    
                    html += `</div></div>`;
                }
            } else {
                html += `<div style="font-size:11px; color:#666; font-style:italic;">No detailed items selected.</div>`;
            }
            
            html += `</div></div>`; 
        });
        html += '</div>';
    }

    html += '</div>';
    return html;
}

// ==========================================
// SESSION MANAGEMENT & SAVING (WITH TIMESTAMPS & ROBUST VALIDATION)
// ==========================================
function startRecallSession() {
    isRecallSessionActive = true;
    if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
}

function cancelRecallSession() {
    isRecallSessionActive = false;
    if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
}

function saveRecallSession() {
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let today = getSystemDateString(); 
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();

    // 1. Validate New Questions with CUSTOM APP ALERT & ROBUST DATE CHECK
    let newCountInput = document.getElementById('qrecall-new-count');
    let newSourceInput = document.getElementById('qrecall-new-source');
    let qCount = 0;
    let srcName = 'None';

    if (newCountInput && newSourceInput) {
        qCount = parseInt(newCountInput.value) || 0;
        let sourceId = newSourceInput.value;

        if (qCount > 0) {
            if (!sourceId) { 
                showCustomRecallAlert("Please select a source for the new questions you solved."); 
                return; 
            }
            let src = chap.practiceSources.find(s => s.id === sourceId);
            
            // 🌟 ROBUST CHECK: पुराने डेट और नए टाइमस्टैम्प दोनों को सही से गिनो
            let solvedToday = 0;
            if (src.dailySolvedLog) {
                let todayObj = new Date();
                let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                let todayDayStr = `${todayObj.getDate()} ${months[todayObj.getMonth()]} ${todayObj.getFullYear()}`;
                let todayIsoStr = getSystemDateString(); // "YYYY-MM-DD"
                
                for (let key in src.dailySolvedLog) {
                    if (key.includes(todayIsoStr) || key.includes(todayDayStr) || key === todayIsoStr) {
                        solvedToday += parseInt(src.dailySolvedLog[key]) || 0;
                    }
                }
            }
            
            if (solvedToday < qCount) {
                showCustomRecallAlert(`You claim to have solved <b>${qCount}</b> new questions today, but only <b>${solvedToday}</b> are logged in '<b>${src.name}</b>' for today.<br><br>Please log them in the Study Sources section first.`);
                return;
            }
            srcName = src.name;
        }
    }

    // 2. Process Checkboxes and Build Detailed Log
    let checkboxes = document.querySelectorAll('.recall-chk');
    let recalledCount = 0;
    let detailedLog = []; 

    checkboxes.forEach(chk => {
        if (chk.checked) {
            let srcId = chk.getAttribute('data-src');
            let type = chk.getAttribute('data-type');
            let itemId = chk.getAttribute('data-id');

            let src = chap.practiceSources.find(s => s.id === srcId);
            if (src) {
                let qList = (type === 'imp') ? src.impQs : (type === 'multi' ? src.multiAttempts : src.logs);
                let targetItem = qList.find(q => q.id === itemId);
                
                if (targetItem) {
                    targetItem.recallCount = (targetItem.recallCount || 0) + 1;
                    recalledCount++;
                    
                    let displayId = (type === 'log') ? `${targetItem.page}` : `${targetItem.qNum}`;
                    let displayType = (type === 'imp') ? 'Important' : (type === 'multi' ? 'Multi-Attempt' : 'Important Page');
                    let attemptsValue = (type === 'multi') ? targetItem.attempts : null; 
                    
                    detailedLog.push({
                        sourceName: src.name,
                        identifier: displayId,
                        type: displayType,
                        attempts: attemptsValue 
                    });
                }
            }
        }
    });

    if (recalledCount === 0 && qCount === 0) {
        showCustomRecallAlert("Please select at least one question/page or log new questions before saving.");
        return;
    }

    // 3. Save History (WITH EXACT TIMESTAMPS & SOFT DELETE FLAGS)
    if (!chap.questionRecall) chap.questionRecall = { history: [] };
    
    chap.questionRecall.history.push({
        id: generateId(),
        date: today,
        timestamp: nowStr, // सटीक समय
        recalledCount: recalledCount,
        newQsCount: qCount,
        sourceName: srcName,
        detailedLog: detailedLog,
        createdAt: nowStr,
        isDeleted: false,
        deletedAt: null
    });

    isRecallSessionActive = false;
    saveData(data);
    if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
}