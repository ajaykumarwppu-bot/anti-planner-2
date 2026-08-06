// ==========================================
// Sub-Feature 4: Revision Module - WITH SMART GATEKEEPER
// Handles Active Recall, SRS Timeline, Timestamps & Soft Deleted History
// ==========================================

// 1. UI RENDER HOOK (यह फंक्शन ui.js कॉल करेगा)
function renderRevisionModule(chapterData) {
    let html = '<div style="margin-bottom:25px; margin-top:25px;">';
    
    // अगर चैप्टर पूरा नहीं हुआ है, तो रिवीजन सिस्टम लॉक रहेगा
    if (chapterData.status !== 'Completed') {
        html += '<div style="background:#121212; padding:20px; border-radius:8px; border:1px dashed #ff5555; text-align:center; color:#ff5555; font-weight:bold;">';
        html += '🔒 Revision System Locked<br><span style="font-size:12px; color:#888; font-weight:normal;">Complete the chapter to unlock revision system.</span>';
        html += '</div>';
    } else {
        // Unlocked State
        html += '<div style="background:#1a1a1a; padding:20px; border-radius:8px; border:1px solid #03dac6;">';
        html += '<div style="background:#2a2a2a; border-left:4px solid #ffb86c; padding:12px; border-radius:4px; margin-bottom:20px; font-size:13px; color:#ddd; line-height:1.5;"><b>💡 Notice:</b> अगर आपको यह नहीं पता कि एक्टिव रिकॉल कैसे करते हैं या स्पेस्ड रिपीटेशन क्या होता है, तो आप Google/YouTube पर सर्च कर सकते हैं।</div>';
        
        html += '<div style="display:flex; gap:20px; flex-wrap:wrap; align-items:flex-start;">';
        
        // --- WORKSPACE & HISTORY COLUMN ---
        html += '<div style="flex:3; min-width:300px; background:#121212; padding:15px; border-radius:6px; border:1px solid #333;">';
        
        // 🌟 सिर्फ बिना डिलीट हुए एक्टिव रिकॉल रिकॉर्ड्स को फ़िल्टर करो
        let rh = (chapterData.recallHistory || []).filter(h => !h.isDeleted);
        
        if(rh.length > 0) {
            html += '<div style="margin-bottom:25px; padding-bottom:15px; border-bottom:2px dashed #333;">';
            html += '<h3 style="color:#888; margin:0 0 10px 0; font-size:14px;">🗂️ Previous Recalls (Archived)</h3>';
            for(let h=0; h<rh.length; h++) {
                html += '<div style="background:#1a1a1a; border:1px solid #444; border-radius:6px; margin-bottom:10px; padding:10px;">';
                html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #333; padding-bottom:5px;">';
                html += '<strong style="color:#4CAF50; font-size:14px;">✅ ' + rh[h].stageName + '</strong>';
                html += '<div style="display:flex; align-items:center; gap:15px;">';
                html += '<span style="color:#aaa; font-size:11px;">' + (rh[h].timestamp || rh[h].date) + ' | <span style="color:#ffb86c; font-weight:bold;">Rating: ' + rh[h].ratingText + '</span></span>';
                // 🌟 इंडेक्स की जगह ID पास कर रहे हैं ताकि फ़िल्टर होने पर कोई बग न आए
                html += '<button onclick="openConfirmModal(\'Delete this entire recall record?\', \'delete-recall-history\', \'' + rh[h].id + '\')" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:14px;" title="Delete Recall">🗑️</button>';
                html += '</div></div>';
                html += '<div style="font-size:12px; color:#ccc;">';
                for(let rs=0; rs<rh[h].steps.length; rs++) { html += '<div>• ' + rh[h].steps[rs].title + '</div>'; }
                if(rh[h].steps.length === 0) html += '<div>• No custom steps recorded.</div>';
                html += '</div></div>';
            }
            html += '</div>';
        }

        // Current Workspace
        let currentStageName = getStageName(chapterData.currentRecallStage);
        html += '<h3 style="color:#03dac6; margin:0 0 15px 0;">🧠 Workspace: ' + currentStageName + '</h3>';
        
        // 🌟 सिर्फ एक्टिव रिकॉल स्टेप्स दिखाओ
        let rSteps = (chapterData.recallSteps || []).filter(s => !s.isDeleted);
        if(rSteps.length === 0) html += '<p style="color:#666; font-style:italic; font-size:13px;">No workflow steps added for this stage.</p>';
        
        for(let rS=0; rS<rSteps.length; rS++) {
            let rcTxtStyle = rSteps[rS].isDone ? 'text-decoration:line-through; color:#666;' : 'color:#fff;';
            html += '<div style="display:flex; align-items:center; gap:10px; background:#1e1e1e; padding:8px; border-radius:4px; margin-bottom:8px; border:1px solid #222;">';
            html += '<button onclick="toggleActiveRecallStep(\''+rSteps[rS].id+'\')" style="background:none; border:none; font-size:16px; cursor:pointer;">' + (rSteps[rS].isDone?'✅':'⬛') + '</button>';
            html += '<span style="flex:1; font-size:14px; '+rcTxtStyle+'">'+rSteps[rS].title+'</span>';
            html += '<button onclick="openConfirmModal(\'Delete step?\', \'delete-recall-step\', \''+rSteps[rS].id+'\')" style="background:none; border:none; color:#ff5555; cursor:pointer;">🗑️</button>';
            html += '</div>';
        }
        
        html += '<button onclick="openAppModal(\'add-recall-step\', null, \'Add Recall Step\', \'e.g. Recall Formulas\')" style="background:#333; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; width:100%; margin-top:10px; font-weight:bold;">+ Add Recall Step</button>';
        
        // Complete Button & Rating System
        html += '<div style="margin-top:20px; border-top:1px solid #222; padding-top:15px; text-align:center;">';
        html += '<button onclick="triggerRecallEvaluation()" style="background:#03dac6; color:#000; font-weight:bold; border:none; padding:10px 20px; border-radius:5px; cursor:pointer; font-size:14px;">✔ ' + currentStageName + ' Completed</button>';
        html += '</div>';
        
        if(chapterData.showRatingOptions) {
            html += '<div style="margin-top:15px; background:#1e1e1e; border:1px solid #ffb86c; padding:15px; border-radius:6px; text-align:center;">';
            html += '<p style="color:#fff; margin:0 0 12px 0; font-size:14px; font-weight:bold;">📊 Rate your memory for this recall:</p>';
            html += '<div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">';
            html += '<button onclick="submitRecallSessionRating(1)" style="background:#ff5555; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; font-weight:bold;">1 (Worst)</button>';
            html += '<button onclick="submitRecallSessionRating(2)" style="background:#ffb86c; color:#000; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; font-weight:bold;">2 (Weak)</button>';
            html += '<button onclick="submitRecallSessionRating(3)" style="background:#ffeb3b; color:#000; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; font-weight:bold;">3 (Average)</button>';
            html += '<button onclick="submitRecallSessionRating(4)" style="background:#2196F3; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; font-weight:bold;">4 (Good)</button>';
            html += '<button onclick="submitRecallSessionRating(5)" style="background:#4CAF50; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:12px; font-weight:bold;">5 (Perfect)</button>';
            html += '</div></div>';
        }
        html += '</div>';
        
        // --- SRS TIMELINE COLUMN ---
        html += '<div style="flex:1; min-width:220px; background:#121212; padding:15px; border-radius:6px; border:1px solid #333;">';
        html += '<h3 style="color:#ffb86c; margin:0 0 15px 0;">⏳ SRS Timeline</h3>';
        
        let currentStageIdx = chapterData.currentRecallStage; 
        let schedules = chapterData.recallSchedules;
        html += '<div style="border-left:2px dashed #444; margin-left:10px; padding-left:15px;">';
        
        for(let st=1; st<=currentStageIdx; st++) {
            let stName = getStageName(st);
            let isStDone = schedules[st] && schedules[st].isCompleted;
            let stDate = schedules[st] ? schedules[st].dateStr : null;
            let stColor = isStDone ? '#4CAF50' : (st === currentStageIdx ? '#ffb86c' : '#444');
            let stBadge = isStDone ? '✅ Done' : (stDate ? getDaysLeftText(stDate) : 'Locked');
            
            html += '<div style="position:relative; margin-bottom:20px;">';
            html += '<div style="position:absolute; left:-21px; top:4px; width:10px; height:10px; border-radius:50%; background:'+stColor+'; border:2px solid #121212;"></div>';
            html += '<div style="font-size:13px; font-weight:bold; color:'+stColor+';">'+stName+'</div>';
            if(stDate) {
                let badgeBg = isStDone ? 'rgba(76,175,80,0.15)' : 'rgba(255,184,108,0.15)';
                html += '<div style="font-size:11px; color:#aaa; margin-top:2px; display:flex; align-items:center; gap:5px;">';
                html += '<span>'+stDate+'</span>';
                html += '<span style="background:'+badgeBg+'; color:'+stColor+'; padding:1px 4px; border-radius:3px; font-size:10px; font-weight:bold;">'+stBadge+'</span>';
                if(!isStDone) html += '<button onclick="openAppModal(\'edit-recall-date\', \''+st+'\', \'Edit Date\', \'YYYY-MM-DD\', \''+stDate+'\')" style="background:none; border:none; color:#03dac6; cursor:pointer; font-size:12px; padding:0;">✏️</button>';
                html += '</div>';
            } else { 
                html += '<div style="font-size:11px; color:#555; margin-top:2px;">'+stBadge+'</div>'; 
            }
            html += '</div>';
        }
        html += '</div></div></div></div>'; 
    }
    html += '</div>';
    return html;
}

// ==========================================
// 2. INTERACTIVE LOGIC (WITH TIMESTAMPS)
// ==========================================
function toggleActiveRecallStep(stepId) {
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    if(chap && chap.recallSteps) {
        for(let i=0; i<chap.recallSteps.length; i++) { 
            if(chap.recallSteps[i].id === stepId) {
                chap.recallSteps[i].isDone = !chap.recallSteps[i].isDone; 
                // 🌟 COMPLETED TIMESTAMP ADDED
                chap.recallSteps[i].completedAt = chap.recallSteps[i].isDone ? (typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString()) : null;
            }
        }
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
}

function triggerRecallEvaluation() {
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    if(chap) { 
        chap.showRatingOptions = true; 
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    }
}

function submitRecallSessionRating(ratingScore) {
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    if(chap) {
        // Spaced Repetition Gap Calculation
        let gap = 2; 
        if(ratingScore === 2) gap = 4; 
        if(ratingScore === 3) gap = 7; 
        if(ratingScore === 4) gap = 10; 
        if(ratingScore === 5) gap = 15;
        
        let currentStage = chap.currentRecallStage;
        let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
        
        chap.recallSchedules[currentStage] = { 
            dateStr: chap.recallSchedules[currentStage] ? chap.recallSchedules[currentStage].dateStr : getSystemDateString(), 
            isCompleted: true,
            completedAt: nowStr
        };
        
        let ratingLabels = {1:'1 (Worst)', 2:'2 (Weak)', 3:'3 (Average)', 4:'4 (Good)', 5:'5 (Perfect)'};
        
        // 🌟 Archive History WITH TIMESTAMPS & SOFT DELETE FLAGS
        chap.recallHistory.push({ 
            id: generateId(), 
            stageName: getStageName(currentStage), 
            date: getSystemDateString(), 
            timestamp: nowStr, // सटीक समय
            ratingText: ratingLabels[ratingScore], 
            steps: JSON.parse(JSON.stringify(chap.recallSteps)),
            createdAt: nowStr,
            isDeleted: false,
            deletedAt: null
        });
        
        // Setup Next Stage
        chap.recallSteps = []; 
        let nextStage = currentStage + 1; 
        chap.currentRecallStage = nextStage;
        chap.recallSchedules[nextStage] = { dateStr: calculateFutureDate(gap), isCompleted: false };
        chap.showRatingOptions = false; 
        
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
}

// ==========================================
// 3. MODAL HOOKS (WITH SMART GATEKEEPER & SOFT DELETE)
// ==========================================
function addRevisionItem(chap, action, targetId, val1) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    
    if (action === 'add-recall-step') {
        chap.recallSteps.push({
            id: generateId(), 
            title: val1, 
            isDone: false,
            createdAt: nowStr,
            completedAt: null,
            isDeleted: false,
            deletedAt: null
        });
    } else if (action === 'edit-recall-date') {
        if(chap.recallSchedules[targetId]) {
            chap.recallSchedules[targetId].dateStr = val1;
        }
    }
}

function deleteRevisionItem(chap, action, targetId) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    
    if (action === 'delete-recall-step') {
        // 🌟 हमेशा के लिए मिटाने की जगह Soft Delete करो
        let step = chap.recallSteps.find(x => x.id === targetId);
        if (step) {
            step.isDeleted = true;
            step.deletedAt = nowStr;
        }
    } else if (action === 'delete-recall-history') {
        // 🌟 ID या इंडेक्स से ढूंढकर Soft Delete करो
        let targetRec = chap.recallHistory.find(x => x.id === targetId);
        if (!targetRec && !isNaN(targetId)) {
            targetRec = chap.recallHistory[parseInt(targetId)];
        }
        if (targetRec) {
            targetRec.isDeleted = true;
            targetRec.deletedAt = nowStr;
        }
        
        // 🌟 सिर्फ एक्टिव रिकॉर्ड्स के हिसाब से पूरे टाइमलाइन को दोबारा एडजस्ट करो
        let activeHistory = chap.recallHistory.filter(x => !x.isDeleted);
        let oldPendingDate = chap.recallSchedules && chap.recallSchedules[chap.currentRecallStage] ? chap.recallSchedules[chap.currentRecallStage].dateStr : getSystemDateString();
        
        chap.recallSchedules = {}; // Reset schedules
        
        for(let rhi = 0; rhi < activeHistory.length; rhi++) {
            let newSt = rhi + 1; 
            activeHistory[rhi].stageName = getStageName(newSt); 
            chap.recallSchedules[newSt] = { dateStr: activeHistory[rhi].date, isCompleted: true };
        }
        
        chap.currentRecallStage = activeHistory.length + 1;
        chap.recallSchedules[chap.currentRecallStage] = { dateStr: oldPendingDate, isCompleted: false };
    }
}