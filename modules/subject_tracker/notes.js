// ==========================================
// Sub-Feature 5: Notes & Error Log Module - WITH SMART GATEKEEPER
// Handles Chapter Notes, Mistakes Tracking, Timestamps & Soft Deletes
// ==========================================

// 1. UI RENDER HOOK (यह फंक्शन ui.js कॉल करेगा)
function renderNotesModule(chapterData) {
    let html = '<div style="display:flex; gap:20px; margin-bottom:30px; flex-wrap:wrap;">';
    
    // 🌟 सिर्फ एक्टिव (बिना डिलीट हुए) मिस्टेक्स और नोट्स को ही फ़िल्टर करो
    let errList = (chapterData.errorLogList || []).filter(e => !e.isDeleted);
    let ntList = (chapterData.notesList || []).filter(n => !n.isDeleted);

    // --- ERROR LOG (MISTAKES) BLOCK ---
    html += '<div style="flex:1; min-width:280px; background:#1e1e1e; border:1px solid #ff5555; border-radius:8px; padding:15px; display:flex; flex-direction:column; justify-content:space-between;">';
    html += '<div><h3 style="color:#ff5555; margin:0 0 12px 0; font-size:16px;">⚠️ Error Log (Mistakes)</h3>';
    
    if(errList.length === 0) { 
        html += '<p style="color:#888; font-style:italic; font-size:13px; margin:0 0 15px 0;">• No mistakes added yet.</p>'; 
    } else {
        html += '<ul style="margin:0 0 15px 0; padding-left:20px; color:#fff; font-size:14px; line-height:1.5;">';
        for(let em=0; em<errList.length; em++) {
            html += '<li style="margin-bottom:8px; position:relative; padding-right:50px;">' + errList[em].text + 
            '<div style="position:absolute; right:0; top:0; display:flex; gap:5px;">' +
            '<button onclick="openAppModal(\'edit-mistake\', \'' + errList[em].id + '\', \'Edit Mistake\', \'Edit text...\', \'' + eq(errList[em].text) + '\')" style="background:none; border:none; color:#03dac6; cursor:pointer; font-size:12px;">✏️</button>' +
            '<button onclick="openConfirmModal(\'Remove mistake?\', \'delete-mistake\', \'' + errList[em].id + '\')" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:12px;">✖</button>' +
            '</div></li>';
        }
        html += '</ul>';
    }
    html += '</div>';
    html += '<button onclick="openAppModal(\'add-mistake\', null, \'Add Mistake\', \'Describe mistake...\')" style="background:none; border:1px solid #ff5555; color:#ff5555; padding:8px; border-radius:5px; cursor:pointer; font-weight:bold; font-size:13px; width:100%;">+ Add Mistake</button>';
    html += '</div>';

    // --- CHAPTER NOTES BLOCK ---
    html += '<div style="flex:1; min-width:280px; background:#1e1e1e; border:1px solid #03dac6; border-radius:8px; padding:15px; display:flex; flex-direction:column; justify-content:space-between;">';
    html += '<div><h3 style="color:#03dac6; margin:0 0 12px 0; font-size:16px;">📝 Chapter Notes</h3>';
    
    if(ntList.length === 0) { 
        html += '<p style="color:#888; font-style:italic; font-size:13px; margin:0 0 15px 0;">• No notes added yet.</p>'; 
    } else {
        html += '<ul style="margin:0 0 15px 0; padding-left:20px; color:#fff; font-size:14px; line-height:1.5;">';
        for(let nt=0; nt<ntList.length; nt++) {
            html += '<li style="margin-bottom:8px; position:relative; padding-right:50px;">' + ntList[nt].text + 
            '<div style="position:absolute; right:0; top:0; display:flex; gap:5px;">' +
            '<button onclick="openAppModal(\'edit-note\', \'' + ntList[nt].id + '\', \'Edit Note\', \'Edit text...\', \'' + eq(ntList[nt].text) + '\')" style="background:none; border:none; color:#03dac6; cursor:pointer; font-size:12px;">✏️</button>' +
            '<button onclick="openConfirmModal(\'Remove note?\', \'delete-note\', \'' + ntList[nt].id + '\')" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:12px;">✖</button>' +
            '</div></li>';
        }
        html += '</ul>';
    }
    html += '</div>';
    html += '<button onclick="openAppModal(\'add-note\', null, \'Add Note\', \'Write details...\')" style="background:none; border:1px solid #03dac6; color:#03dac6; padding:8px; border-radius:5px; cursor:pointer; font-weight:bold; font-size:13px; width:100%;">+ Add Note</button>';
    html += '</div>';
    
    html += '</div>';
    return html;
}

// ==========================================
// 2. MODAL HOOKS (WITH CREATION & EDIT TIMESTAMPS)
// ==========================================
function addNotesItem(chap, action, targetId, val1) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();

    if (action === 'add-mistake') {
        chap.errorLogList.push({
            id: generateId(), 
            text: val1,
            // 🌟 TIMESTAMPS & SOFT DELETE FLAGS
            createdAt: nowStr,
            updatedAt: null,
            isDeleted: false,
            deletedAt: null
        });
    } else if (action === 'edit-mistake') {
        let err = chap.errorLogList.find(e => e.id === targetId);
        if (err) {
            err.text = val1;
            err.updatedAt = nowStr;
        }
    } else if (action === 'add-note') {
        chap.notesList.push({
            id: generateId(), 
            text: val1,
            // 🌟 TIMESTAMPS & SOFT DELETE FLAGS
            createdAt: nowStr,
            updatedAt: null,
            isDeleted: false,
            deletedAt: null
        });
    } else if (action === 'edit-note') {
        let nt = chap.notesList.find(n => n.id === targetId);
        if (nt) {
            nt.text = val1;
            nt.updatedAt = nowStr;
        }
    }
}

function deleteNotesItem(chap, action, targetId) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();

    // 🌟 हमेशा के लिए डिलीट करने के बजाय Soft Delete करो
    if (action === 'delete-mistake') {
        let err = chap.errorLogList.find(x => x.id === targetId);
        if (err) {
            err.isDeleted = true;
            err.deletedAt = nowStr;
        }
    } else if (action === 'delete-note') {
        let nt = chap.notesList.find(x => x.id === targetId);
        if (nt) {
            nt.isDeleted = true;
            nt.deletedAt = nowStr;
        }
    }
}