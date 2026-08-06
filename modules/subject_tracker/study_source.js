// ==========================================
// Sub-Feature 2: Study Source Module - WITH SMART GATEKEEPER (TIMESTAMPS & SOFT DELETE)
// Handles Sources, Collapsible Grids, Multiple Attempts & Daily Logs
// (UPDATED: Strict 5-Col Grid, 3-Row Spanning Summary, No Outer Tags)
// ==========================================

let pendingAttemptSelection = null; 
let activeExpandedSourceId = null; 

// 1. UI RENDER HOOK
function renderStudySourceModule(chapterData) {
    if (!document.getElementById('study-source-dynamic-styles')) {
        const style = document.createElement('style');
        style.id = 'study-source-dynamic-styles';
        style.innerHTML = `
            /* 🌟 STRICT 5-COLUMN GRID (As per Video) */
            .sources-grid-container {
                display: grid;
                grid-template-columns: repeat(5, 1fr); /* Exactly 5 equal columns */
                gap: 15px;
                grid-auto-flow: dense; /* Fills empty spaces perfectly */
            }
            
            /* 🌟 IDENTICAL BRICK SIZES */
            .brick-card { 
                background: #2a2a2a; border: 1px solid #444; border-radius: 8px; padding: 15px; 
                cursor: pointer; transition: 0.2s; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.2); 
                border-bottom: 3px solid #bb86fc; display: flex; flex-direction: column; 
                justify-content: center; align-items: center; 
                height: 95px; width: 100%; box-sizing: border-box; /* Fixed identical sizes */
            }
            .brick-card:hover { transform: translateY(-5px); border-color: #bb86fc; box-shadow: 0 8px 15px rgba(187,134,252,0.3); }
            .brick-title { color: #fff; font-weight: bold; font-size: 14px; margin-bottom: 8px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; }
            .brick-stats { color: #03dac6; font-size: 12px; font-weight: bold; background: #121212; padding: 4px 8px; border-radius: 4px; display: inline-block; }
            
            /* 🌟 SUMMARY BOX (Spans exactly 3 rows in the 5th Column) */
            .summary-brick { 
                grid-column: 5;         /* Locks to 5th Col */
                grid-row: 1 / span 3;   /* Spans across 3 Rows */
                background: linear-gradient(145deg, #1e1e1e, #252525); border: 1px solid #ffb86c; 
                border-radius: 8px; padding: 15px 12px; box-shadow: 0 4px 15px rgba(255,184,108,0.1); 
                display: flex; flex-direction: column; justify-content: space-between;
                box-sizing: border-box;
            }
            
            @keyframes expandCardAnim { 
                0% { transform: scale(0.85); opacity: 0; } 
                100% { transform: scale(1); opacity: 1; } 
            }
            .expanded-source-card { animation: expandCardAnim 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; background: #121212; border: 1px solid #bb86fc; border-radius: 10px; padding: 20px; box-shadow: 0 15px 35px rgba(0,0,0,0.6); position: relative; }
        `;
        document.head.appendChild(style);
    }

    let html = '<div style="margin-bottom:25px; background:#1e1e1e; padding:15px; border-radius:8px; border:1px solid #333; min-height: 120px;">';
    
    // 🌟 सिर्फ बिना डिलीट हुए एक्टिव सोर्सेज को ही लो
    let sources = (chapterData.practiceSources || []).filter(s => !s.isDeleted);

    // =====================================
    // 📊 DATA CALCULATION FOR SUMMARY (Only Active Items)
    // =====================================
    let totalSources = sources.length;
    let normalSourcesCount = 0, pyqSourcesCount = 0;
    let totalQs = 0, normalQsCount = 0, pyqQsCount = 0;
    let totalImp = 0;
    let att2 = 0, att3 = 0, att4 = 0;
    
    sources.forEach(s => {
        let t = parseInt(s.total) || 0;
        totalQs += t;
        
        let type = s.type || 'Normal'; // Fallback for old data
        if(type === 'PYQ') {
            pyqSourcesCount++;
            pyqQsCount += t;
        } else {
            normalSourcesCount++;
            normalQsCount += t;
        }
        
        // 🌟 सिर्फ एक्टिव इंपॉर्टेंट क्वेश्चंस को गिनो
        let activeImpQs = (s.impQs || []).filter(q => !q.isDeleted);
        totalImp += activeImpQs.length;
        
        if (s.multiAttempts) {
            s.multiAttempts.filter(ma => !ma.isDeleted).forEach(ma => {
                if (ma.attempts === 2) att2++;
                else if (ma.attempts === 3) att3++;
                else if (ma.attempts >= 4) att4++;
            });
        }
    });

    // =====================================
    // 🧱 VIEW 1: THE BRICK BOX (Closed State)
    // =====================================
    if (!activeExpandedSourceId) {
        html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">';
        html += '<h3 style="color:#fff; margin:0;">📚 Study Sources</h3>';
        html += '<button onclick="openAppModal(\'add-source\', null, \'Add Study Source\', \'Enter Source Name\', \'\', \'Total Questions\', \'\')" style="background:#bb86fc; color:#000; font-weight:bold; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:12px; box-shadow: 0 2px 5px rgba(187,134,252,0.4);">+ Add Source</button>';
        html += '</div>';

        if(totalSources > 0) {
            html += '<div class="sources-grid-container">';
            
            // 1. 🌟 The Summary Box
            html += `<div class="summary-brick">
                <h4 style="color:#ffb86c; margin:0 0 10px 0; font-size:14px; border-bottom:1px solid #444; padding-bottom:6px; text-align:center;">📊 Overall Summary</h4>
                
                <div style="margin-bottom:8px;">
                    <div style="display:flex; justify-content:space-between; font-size:11px; color:#fff; margin-bottom:3px;"><span>Total Sources:</span> <b>${totalSources}</b></div>
                    <div style="display:flex; justify-content:space-between; font-size:10px; color:#ccc; margin-left:8px; margin-bottom:2px;"><span>├ <span style="color:#a371f7;">Normal:</span></span> <b>${normalSourcesCount}</b></div>
                    <div style="display:flex; justify-content:space-between; font-size:10px; color:#ccc; margin-left:8px;"><span>└ <span style="color:#03dac6;">PYQs:</span></span> <b>${pyqSourcesCount}</b></div>
                </div>

                <div style="margin-bottom:8px; border-top:1px dashed #444; padding-top:8px;">
                    <div style="display:flex; justify-content:space-between; font-size:11px; color:#fff; margin-bottom:3px;"><span>Total Qs:</span> <b>${totalQs}</b></div>
                    <div style="display:flex; justify-content:space-between; font-size:10px; color:#ccc; margin-left:8px; margin-bottom:2px;"><span>├ <span style="color:#a371f7;">Normal:</span></span> <b>${normalQsCount}</b></div>
                    <div style="display:flex; justify-content:space-between; font-size:10px; color:#ccc; margin-left:8px;"><span>└ <span style="color:#03dac6;">PYQs:</span></span> <b>${pyqQsCount}</b></div>
                </div>

                <div style="margin-bottom:8px; border-top:1px dashed #444; padding-top:8px;">
                    <div style="display:flex; justify-content:space-between; font-size:11px; color:#fff;"><span>🔥 Important Qs:</span> <b style="color:#ff5555; font-size:13px;">${totalImp}</b></div>
                </div>

                <div style="margin-top:auto; border-top:1px dashed #444; padding-top:8px;">
                    <div style="font-size:10px; font-weight:bold; color:#888; margin-bottom:6px; text-align:center;">MULTIPLE ATTEMPTS</div>
                    <div style="display:flex; justify-content:space-between; font-size:9px; text-align:center;">
                        <div style="display:flex; flex-direction:column; color:#4CAF50;"><span>2nd</span><b style="font-size:12px;">${att2}</b></div>
                        <div style="display:flex; flex-direction:column; color:#ffb86c;"><span>3rd</span><b style="font-size:12px;">${att3}</b></div>
                        <div style="display:flex; flex-direction:column; color:#ff5555;"><span>4+</span><b style="font-size:12px;">${att4}</b></div>
                    </div>
                </div>
            </div>`;

            // 2. 🧱 Render Bricks
            for(let s=0; s<sources.length; s++) {
                let src = sources[s];
                html += `<div class="brick-card" onclick="expandStudySource('${src.id}')">`;
                html += `<span class="brick-title">${src.name}</span>`;
                html += `<span class="brick-stats">${src.solved||0} / ${src.total||0} Qs</span>`;
                html += `</div>`;
            }

            html += '</div>'; // End Grid
        } else {
            html += '<p style="color:#888; font-style:italic; font-size:13px; text-align:center; width:100%; padding: 20px 0;">No sources added. Click "+ Add Source" to drop a brick.</p>';
        }
    } 
    // =====================================
    // 🌌 VIEW 2: THE EXPANDED CARD (Hero State)
    // =====================================
    else {
        let src = sources.find(s => s.id === activeExpandedSourceId);
        
        if (!src) { 
            activeExpandedSourceId = null; 
            setTimeout(() => { if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); }, 0);
            return html + '</div>'; 
        }

        html += '<div class="expanded-source-card">';
        
        html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; border-bottom:1px dashed #444; padding-bottom:15px;">';
        html += '<div style="display:flex; align-items:center; gap:15px;">';
        html += '<h3 style="color:#bb86fc; margin:0; font-size:22px;">📚 ' + src.name + '</h3>';
        html += '<button onclick="openAppModal(\'edit-source\', \'' + src.id + '\', \'Edit Study Source\', \'Source Name\', \'' + eq(src.name) + '\', \'Total Questions\', \'' + (src.total||0) + '\')" style="background:#333; border:none; color:#03dac6; cursor:pointer; font-size:12px; padding:5px 8px; border-radius:4px;">✏️ Edit</button>';
        html += '<button onclick="openConfirmModal(\'Delete this source?\', \'delete-source\', \'' + src.id + '\')" style="background:#333; border:none; color:#ff5555; cursor:pointer; font-size:12px; padding:5px 8px; border-radius:4px;">🗑️ Del</button>';
        html += '</div>';
        html += `<button onclick="closeStudySource()" title="Minimize back to brick" style="background:#ff5555; color:#fff; border:none; width:35px; height:35px; border-radius:50%; cursor:pointer; font-weight:bold; font-size:16px; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 10px rgba(255,85,85,0.4); transition: 0.2s;" onmouseover="this.style.transform='rotate(90deg)'" onmouseout="this.style.transform='rotate(0deg)'">✖</button>`;
        html += '</div>';

        // 🌟 Stats & Tag Toggle Button
        let currentType = src.type === 'PYQ' ? 'PYQ' : 'Normal';
        let typeColor = currentType === 'PYQ' ? '#03dac6' : '#a371f7';
        let lastDateTxt = src.lastSolvedDate ? ' <span style="font-size:11px; color:#888;">(' + src.lastSolvedDate + ')</span>' : '';
        
        html += '<div style="margin-top:10px; color:#aaa; font-size:14px; display:flex; align-items:center; flex-wrap:wrap; gap:15px; margin-bottom:20px; background:#1e1e1e; padding:10px; border-radius:6px; border:1px solid #333;">';
        html += '<span>Total Qs: <b style="color:#bb86fc; font-size:16px;">' + (src.total||0) + '</b></span>';
        html += '<span>| Solved: <b style="color:#03dac6; font-size:16px;">' + (src.solved||0) + '</b>' + lastDateTxt + '</span>';
        html += `<span>| <button onclick="toggleStudySourceType('${src.id}')" style="background:#2a2a2a; color:#fff; border:1px solid ${typeColor}; padding:3px 8px; border-radius:4px; cursor:pointer; font-size:12px; transition:0.2s;" title="Click to change Tag">Tag: <b style="color:${typeColor}">${currentType} 🔄</b></button></span>`;
        html += '<div style="flex:1;"></div>';
        
        // 🌟 DATE & TIME के साथ सॉल्व्ड क्वेश्चन ऐड करने का मोडल खुलेगा
        let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : (typeof getSystemDateString === 'function' ? getSystemDateString() : 'Today');
        html += '<button onclick="openAppModal(\'add-solved-q\', \''+src.id+'\', \'Add Question (Solved)\', \'New Solved Count (e.g. 5)\', \'\', \'Date & Time\', \''+nowStr+'\')" style="background:#03dac6; color:#000; font-weight:bold; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; box-shadow:0 2px 5px rgba(3,218,198,0.3);">+ Add Solved Qs</button>';
        html += '</div>';
        
        // =====================================
        // COLLAPSIBLE IMPORTANT QUESTIONS (Active Only)
        // =====================================
        let impOpen = expandedMenus[src.id + '_imp'] ? 'block' : 'none';
        let impIcon = expandedMenus[src.id + '_imp'] ? '▼' : '▶';
        
        html += '<div style="background:#1e1e1e; border:1px solid #333; border-radius:5px; padding:10px; margin-bottom:10px;">';
        html += '<div style="display:flex; justify-content:space-between; align-items:center;">';
        html += '<span onclick="toggleMenu(\'' + src.id + '_imp\', event)" style="color:#ffb86c; font-size:14px; font-weight:bold; cursor:pointer; user-select:none;">' + impIcon + ' Important Questions</span>';
        html += '<button onclick="openImpQsGrid(\''+src.id+'\')" style="background:#333; color:#fff; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:11px;">+ Add Qs</button>';
        html += '</div>';
        
        html += '<div style="display:' + impOpen + '; margin-top:15px; border-top:1px dashed #444; padding-top:10px;">';
        let impQs = (src.impQs || []).filter(q => !q.isDeleted).slice().sort((a, b) => parseInt(a.qNum) - parseInt(b.qNum));
        if(impQs.length === 0) {
            html += '<div style="color:#555; font-size:12px; font-style:italic;">No important questions added yet.</div>';
        } else {
            html += '<div style="display:flex; flex-wrap:wrap; gap:6px;">';
            for(let q=0; q<impQs.length; q++) {
                html += '<div style="background:#2a2a2a; color:#fff; font-size:12px; padding:4px 8px; border-radius:15px; border:1px solid #ffb86c; display:flex; align-items:center; gap:6px;">' + impQs[q].qNum + '<span onclick="openConfirmModal(\'Remove question?\', \'delete-imp-q\', \''+src.id+'|'+impQs[q].id+'\')" style="color:#ff5555; cursor:pointer; font-weight:bold; font-size:14px; margin-top:-2px;">×</span></div>';
            }
            html += '</div>';
        }
        html += '</div></div>';

        // =====================================
        // COLLAPSIBLE MULTIPLE ATTEMPTS (Active Only)
        // =====================================
        let multiOpen = expandedMenus[src.id + '_multi'] ? 'block' : 'none';
        let multiIcon = expandedMenus[src.id + '_multi'] ? '▼' : '▶';
        
        html += '<div style="background:#1e1e1e; border:1px solid #333; border-radius:5px; padding:10px; margin-bottom:10px;">';
        html += '<div style="display:flex; justify-content:space-between; align-items:center;">';
        html += '<span onclick="toggleMenu(\'' + src.id + '_multi\', event)" style="color:#2196F3; font-size:14px; font-weight:bold; cursor:pointer; user-select:none;">' + multiIcon + ' Multiple Attempts</span>';
        html += '<button onclick="openMultiAttGrid(\''+src.id+'\')" style="background:#333; color:#fff; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:11px;">+ Add Qs</button>';
        html += '</div>';
        
        html += '<div style="display:' + multiOpen + '; margin-top:15px; border-top:1px dashed #444; padding-top:10px;">';
        let multQs = (src.multiAttempts || []).filter(q => !q.isDeleted);
        if(multQs.length === 0) {
            html += '<div style="color:#555; font-size:12px; font-style:italic;">No multiple attempts recorded yet.</div>';
        } else {
            let a2 = multQs.filter(q => q.attempts === 2).sort((a,b) => parseInt(a.qNum) - parseInt(b.qNum));
            let a3 = multQs.filter(q => q.attempts === 3).sort((a,b) => parseInt(a.qNum) - parseInt(b.qNum));
            let a4 = multQs.filter(q => q.attempts === 4).sort((a,b) => parseInt(a.qNum) - parseInt(b.qNum));

            if(a2.length > 0) html += renderAttemptGroup('2 Attempts', '#4CAF50', a2, src.id);
            if(a3.length > 0) html += renderAttemptGroup('3 Attempts', '#ffb86c', a3, src.id);
            if(a4.length > 0) html += renderAttemptGroup('4+ Attempts', '#ff5555', a4, src.id);
        }
        html += '</div></div>';

        // =====================================
        // COLLAPSIBLE PAGE LOGS (Active Only)
        // =====================================
        let logOpen = expandedMenus[src.id + '_log'] ? 'block' : 'none';
        let logIcon = expandedMenus[src.id + '_log'] ? '▼' : '▶';
        
        html += '<div style="background:#1e1e1e; border:1px solid #333; border-radius:5px; padding:10px;">';
        html += '<div style="display:flex; justify-content:space-between; align-items:center;">';
        html += '<span onclick="toggleMenu(\'' + src.id + '_log\', event)" style="color:#03dac6; font-size:14px; font-weight:bold; cursor:pointer; user-select:none;">' + logIcon + ' Important Pages</span>';
        html += '<button onclick="openAppModal(\'add-page-log\', \''+src.id+'\', \'Add Page Log\', \'Page No.\', \'\', \'Topic/Q No.\')" style="background:#333; color:#fff; border:none; padding:3px 6px; border-radius:3px; cursor:pointer; font-size:11px;">+ Add Page</button>';
        html += '</div>';
        
        html += '<div style="display:' + logOpen + '; margin-top:15px; border-top:1px dashed #444; padding-top:10px;">';
        let logs = (src.logs || []).filter(l => !l.isDeleted);
        if(logs.length === 0) html += '<div style="color:#555; font-size:11px; font-style:italic;">No pages logged.</div>';
        for(let l=0; l<logs.length; l++) {
            html += '<div style="font-size:12px; color:#ddd; margin-bottom:4px; display:flex; justify-content:space-between; border-bottom:1px dashed #333; padding-bottom:3px;"><span>📄 Pg ' + logs[l].page + ' &rarr; ' + logs[l].desc + '</span><button onclick="openConfirmModal(\'Delete log?\', \'delete-pagelog\', \'' + src.id + '|' + logs[l].id + '\')" style="background:none; border:none; color:#ff5555; cursor:pointer; padding:0;">✖</button></div>';
        }
        html += '</div></div>';

        html += '</div>'; // Close expanded-source-card
    }
    
    html += '</div>'; // Close outer wrapper
    return html;
}

// 🌟 Toggle Source Type (Normal vs PYQ)
function toggleStudySourceType(srcId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === srcId);
    if(src) {
        let oldVal = src.type || 'Normal';
        let newVal = (oldVal === 'PYQ') ? 'Normal' : 'PYQ';
        
        // हिस्ट्री के लिए लॉग करो
        if(!src.dateHistory) src.dateHistory = [];
        src.dateHistory.push({ type: 'Source Tag Changed', oldVal: oldVal, newVal: newVal, updatedAt: typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString() });
        
        src.type = newVal;
        saveData(data);
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
}

function expandStudySource(srcId) {
    activeExpandedSourceId = srcId;
    if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
}

function closeStudySource() {
    activeExpandedSourceId = null;
    if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
}

function renderAttemptGroup(title, color, array, srcId) {
    let h = '<div style="margin-bottom:10px;">';
    h += '<div style="font-size:11px; color:' + color + '; margin-bottom:5px; font-weight:bold;">' + title + '</div>';
    h += '<div style="display:flex; flex-wrap:wrap; gap:6px;">';
    for(let i=0; i<array.length; i++) {
        h += '<div style="background:#2a2a2a; color:#fff; font-size:12px; padding:4px 8px; border-radius:15px; border:1px solid ' + color + '; display:flex; align-items:center; gap:6px;">' + array[i].qNum + '<span onclick="removeMultiAttempt(\''+srcId+'\', \''+array[i].id+'\')" style="color:#ff5555; cursor:pointer; font-weight:bold; font-size:14px; margin-top:-2px;">×</span></div>';
    }
    h += '</div></div>';
    return h;
}

// ==========================================
// 2. GRID LOGIC (Important Qs - Active Only)
// ==========================================
function openImpQsGrid(srcId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === srcId);
    let total = parseInt(src.total) || 0;
    
    if(total === 0) { alert("Please set 'Total Questions' first."); return; }

    let impMap = {};
    let activeImp = (src.impQs || []).filter(q => !q.isDeleted);
    for(let i=0; i<activeImp.length; i++) impMap[activeImp[i].qNum] = true;

    let html = '';
    for(let q=1; q<=total; q++) {
        let isImp = !!impMap[q];
        let bg = isImp ? '#ffb86c' : '#444';
        let color = isImp ? '#000' : '#fff';
        html += '<button id="grid-btn-imp-'+srcId+'-'+q+'" onclick="toggleImpQGrid(\''+srcId+'\', '+q+')" style="width:40px; height:40px; background:'+bg+'; color:'+color+'; border:none; border-radius:4px; cursor:pointer; font-weight:bold;">'+q+'</button>';
    }
    document.getElementById('imp-qs-grid-container').innerHTML = html;
    document.getElementById('imp-qs-grid-modal').style.display = 'flex';
}

function toggleImpQGrid(srcId, qNum) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === srcId);

    let existing = src.impQs.find(q => parseInt(q.qNum) === qNum && !q.isDeleted);
    let btn = document.getElementById('grid-btn-imp-'+srcId+'-'+qNum);

    if(existing) {
        // Soft delete instead of array splice
        existing.isDeleted = true;
        existing.deletedAt = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
        if(btn) { btn.style.background = '#444'; btn.style.color = '#fff'; }
    } else {
        src.impQs.push({
            id: generateId(), 
            qNum: qNum.toString(),
            createdAt: typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString(),
            isDeleted: false,
            deletedAt: null
        });
        if(btn) { btn.style.background = '#ffb86c'; btn.style.color = '#000'; }
    }
    saveData(data);
    if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
}

// ==========================================
// 3. GRID LOGIC (Multiple Attempts - Active Only)
// ==========================================
function openMultiAttGrid(srcId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === srcId);
    let total = parseInt(src.total) || 0;
    
    if(total === 0) { alert("Please set 'Total Questions' first."); return; }

    let multiMap = {};
    let activeMulti = (src.multiAttempts || []).filter(q => !q.isDeleted);
    for(let i=0; i<activeMulti.length; i++) {
        multiMap[activeMulti[i].qNum] = activeMulti[i].attempts;
    }

    let html = '';
    for(let q=1; q<=total; q++) {
        let attempts = multiMap[q];
        let bg = '#444'; let color = '#fff';
        if(attempts === 2) bg = '#4CAF50';
        if(attempts === 3) { bg = '#ffb86c'; color = '#000'; }
        if(attempts === 4) bg = '#ff5555';

        html += '<button id="grid-btn-mult-'+srcId+'-'+q+'" onclick="handleMultiAttGridClick(\''+srcId+'\', '+q+')" style="width:40px; height:40px; background:'+bg+'; color:'+color+'; border:none; border-radius:4px; cursor:pointer; font-weight:bold;">'+q+'</button>';
    }
    document.getElementById('multi-att-grid-container').innerHTML = html;
    document.getElementById('multi-att-grid-modal').style.display = 'flex';
}

function handleMultiAttGridClick(srcId, qNum) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === srcId);
    
    let existing = src.multiAttempts.find(q => parseInt(q.qNum) === qNum && !q.isDeleted);
    
    if(existing) {
        existing.isDeleted = true;
        existing.deletedAt = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
        let btn = document.getElementById('grid-btn-mult-'+srcId+'-'+qNum);
        if(btn) { btn.style.background = '#444'; btn.style.color = '#fff'; }
        saveData(data);
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    } else {
        pendingAttemptSelection = { srcId: srcId, qNum: qNum };
        document.getElementById('choose-attempt-modal').style.display = 'flex';
    }
}

function saveAttemptSelection(attemptCount) {
    if(!pendingAttemptSelection) return;
    
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === pendingAttemptSelection.srcId);
    
    if(src) {
        src.multiAttempts.push({ 
            id: generateId(), 
            qNum: pendingAttemptSelection.qNum.toString(), 
            attempts: attemptCount,
            createdAt: typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString(),
            isDeleted: false,
            deletedAt: null
        });
        saveData(data);
        
        let btn = document.getElementById('grid-btn-mult-'+pendingAttemptSelection.srcId+'-'+pendingAttemptSelection.qNum);
        if(btn) {
            if(attemptCount === 2) { btn.style.background = '#4CAF50'; btn.style.color = '#fff'; }
            if(attemptCount === 3) { btn.style.background = '#ffb86c'; btn.style.color = '#000'; }
            if(attemptCount === 4) { btn.style.background = '#ff5555'; btn.style.color = '#fff'; }
        }
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
    document.getElementById('choose-attempt-modal').style.display = 'none';
    pendingAttemptSelection = null;
}

function removeMultiAttempt(srcId, attemptId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    let src = chap.practiceSources.find(s => s.id === srcId);
    if(src) {
        let target = src.multiAttempts.find(a => a.id === attemptId);
        if (target) {
            target.isDeleted = true;
            target.deletedAt = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
        }
        saveData(data);
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
}

// ==========================================
// 4. DATA HOOKS FOR UI.JS (WITH TIMESTAMPS & SOFT DELETE)
// ==========================================
function addStudySourceItem(chap, action, targetId, val1, val2) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    
    if (action === 'add-source') {
        chap.practiceSources.push({
            id: generateId(), 
            name: val1, 
            type: 'Normal', 
            total: val2 || '0', 
            solved: '0', 
            impQs: [], 
            multiAttempts: [], 
            logs: [], 
            dailySolvedLog: {},
            // 🌟 TIMESTAMPS & SOFT DELETE FLAGS
            createdAt: nowStr,
            isDeleted: false,
            deletedAt: null,
            dateHistory: []
        });
    } else if (action === 'edit-source') {
        let src = chap.practiceSources.find(s => s.id === targetId);
        if (src) { src.name = val1; src.total = val2; }
    } else if (action === 'add-solved-q') {
        let src = chap.practiceSources.find(s => s.id === targetId);
        if (src) {
            let newQs = parseInt(val1) || 0;
            let timeStr = val2; // अब यहाँ Date + Time दोनों आएंगे
            
            src.solved = (parseInt(src.solved) || 0) + newQs;
            src.lastSolvedDate = timeStr;
            
            if(!src.dailySolvedLog) src.dailySolvedLog = {};
            // 🌟 समय के साथ सॉल्व्ड क्वेश्चंस का रिकॉर्ड
            src.dailySolvedLog[timeStr] = (src.dailySolvedLog[timeStr] || 0) + newQs;
        }
    } else if (action === 'add-page-log') {
        let src = chap.practiceSources.find(s => s.id === targetId);
        if (src) { 
            src.logs.push({
                id: generateId(), 
                page: val1, 
                desc: val2,
                createdAt: nowStr,
                isDeleted: false,
                deletedAt: null
            }); 
        }
    }
}

function deleteStudySourceItem(chap, action, targetId) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    
    if (action === 'delete-source') {
        let src = chap.practiceSources.find(x => x.id === targetId);
        if (src) {
            src.isDeleted = true;
            src.deletedAt = nowStr;
        }
        if (activeExpandedSourceId === targetId) activeExpandedSourceId = null; 
    } else if (action === 'delete-imp-q') {
        let ids = targetId.split('|'); 
        let src = chap.practiceSources.find(s => s.id === ids[0]);
        if (src) {
            let q = src.impQs.find(q => q.id === ids[1]);
            if (q) { q.isDeleted = true; q.deletedAt = nowStr; }
        }
    } else if (action === 'delete-pagelog') {
        let ids = targetId.split('|');
        let src = chap.practiceSources.find(s => s.id === ids[0]);
        if (src) {
            let log = src.logs.find(l => l.id === ids[1]);
            if (log) { log.isDeleted = true; log.deletedAt = nowStr; }
        }
    }
}