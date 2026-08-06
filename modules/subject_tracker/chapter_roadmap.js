// ==========================================
// Sub-Feature 1: Chapter Roadmap Module - WITH SMART GATEKEEPER
// Handles Completion & Mastery Roadmaps (Tight UI, Progressive Reveal & Timestamps)
// ==========================================

// 1. UI RENDER HOOK (यह फंक्शन ui.js कॉल करेगा)
function renderChapterRoadmapModule(chapterData) {
    let html = '<div style="display:flex; gap:20px; margin-bottom:25px; flex-wrap:wrap;">';
    
    // 🌟 सिर्फ एक्टिव (बिना डिलीट हुए) स्टेप्स को ही लो
    let cRoad = (chapterData.roadmapCompletion || []).filter(x => !x.isDeleted);
    let mRoad = (chapterData.roadmapMastery || []).filter(x => !x.isDeleted);

    // --- COMPLETION ROADMAP BLOCK ---
    html += '<div style="flex:1; min-width:300px; background:#1e1e1e; border:1px solid #333; border-radius:8px; padding:15px;">';
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;"><h3 style="color:#bb86fc; margin:0; font-size:16px;">📍 Completion Roadmap</h3><button onclick="openAppModal(\'add-comp-step\', null, \'Add Step\', \'e.g. Watch Lecture\')" style="background:#333; color:#fff; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:12px;">+ Add Step</button></div>';
    
    let allCompDone = true;
    let showNextStep = true;

    if(cRoad.length === 0) html += '<p style="color:#888; font-size:12px; font-style:italic;">No steps added.</p>';
    
    for(let i=0; i<cRoad.length; i++) {
        if(!showNextStep) {
            allCompDone = false;
            continue; // 🌟 PROGRESSIVE REVEAL: छिपे हुए स्टेप्स को रेंडर नहीं करेगा
        }
        
        let isD = cRoad[i].isDone;
        if(!isD) allCompDone = false;

        // 🌟 TIGHT UI: कम पैडिंग और 0 मार्जिन के साथ डब्बा
        html += '<div style="display:flex; align-items:center; gap:10px; background:#121212; padding:6px 10px; border-radius:4px; border:1px solid #222; border-left:4px solid #bb86fc;">';
        html += '<button onclick="toggleRoadmapStep(\'comp\', \''+cRoad[i].id+'\')" style="background:none; border:none; cursor:pointer; font-size:16px; padding:0;">' + (isD ? '✅' : '⬛') + '</button>';
        html += '<span style="flex:1; font-size:13px; color:' + (isD ? '#666; text-decoration:line-through;' : '#ddd;') + '">' + cRoad[i].text + '</span>';
        html += '<button onclick="openConfirmModal(\'Delete step?\', \'del-comp-step\', \''+cRoad[i].id+'\')" style="background:none; border:none; color:#ff5555; cursor:pointer; padding:0;">✖</button>';
        html += '</div>';

        // 🌟 PERFECT LINE: बिल्कुल बिना गैप वाली कनेक्टिंग लाइन
        if(!isD) {
            showNextStep = false; // अगर यह स्टेप डन नहीं है, तो अगले वाले छिप जाएंगे
        } else if (i < cRoad.length - 1 && showNextStep) {
            html += '<div style="width:2px; height:10px; background:#bb86fc; margin:0 0 0 17px;"></div>';
        }
    }

    // अगर सारे स्टेप्स पूरे हो गए हैं, तो Complete बटन दिखाएं
    if(allCompDone && cRoad.length > 0 && !chapterData.isMasteryUnlocked) {
        html += '<button onclick="unlockMastery(\''+chapterData.id+'\')" style="margin-top:15px; width:100%; background:#bb86fc; color:#000; border:none; padding:10px; border-radius:5px; font-weight:bold; cursor:pointer; box-shadow:0 0 10px rgba(187,134,252,0.3); transition:0.3s;">🏆 Complete Chapter & Unlock Mastery</button>';
    } else if (chapterData.isMasteryUnlocked) {
        html += '<div style="margin-top:15px; text-align:center; color:#4CAF50; font-weight:bold; font-size:14px; border:1px dashed #4CAF50; padding:8px; border-radius:5px;">✅ Completion Phase Unlocked</div>';
    }
    html += '</div>';

    // --- MASTERY ROADMAP BLOCK ---
    html += '<div style="flex:1; min-width:300px; background:#1e1e1e; border:1px solid #333; border-radius:8px; padding:15px;">';
    
    if(!chapterData.isMasteryUnlocked) {
        // Locked State
        html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;"><h3 style="color:#555; margin:0; font-size:16px;">🔒 Mastery Roadmap</h3></div>';
        html += '<div style="text-align:center; padding:30px 10px; background:#121212; border-radius:5px; border:1px dashed #444;">';
        html += '<div style="font-size:35px; margin-bottom:10px; filter:grayscale(100%);">🏆</div>';
        html += '<p style="color:#ff5555; font-weight:bold; font-size:15px; margin-bottom:5px;">Mastery is Locked!</p>';
        html += '<p style="color:#888; font-size:12px;">Complete all steps in the Completion Roadmap and click "Complete Chapter" to unlock this section.</p>';
        html += '</div>';
    } else {
        // Unlocked State
        html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;"><h3 style="color:#ffb86c; margin:0; font-size:16px;">🏆 Mastery Roadmap</h3><button onclick="openAppModal(\'add-mast-step\', null, \'Add Step\', \'e.g. Give Mock Test\')" style="background:#333; color:#fff; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:12px;">+ Add Step</button></div>';
        if(mRoad.length === 0) html += '<p style="color:#888; font-size:12px; font-style:italic;">No steps added.</p>';
        
        // 🌟 NO LOCKS HERE: Mastery के सारे स्टेप्स एक साथ दिखेंगे
        for(let j=0; j<mRoad.length; j++) {
            let isD2 = mRoad[j].isDone;
            html += '<div style="display:flex; align-items:center; gap:10px; margin-bottom:6px; background:#121212; padding:6px 10px; border-radius:4px; border:1px solid #222; border-left:4px solid #ffb86c;">';
            html += '<button onclick="toggleRoadmapStep(\'mast\', \''+mRoad[j].id+'\')" style="background:none; border:none; cursor:pointer; font-size:16px; padding:0;">' + (isD2 ? '✅' : '⬛') + '</button>';
            html += '<span style="flex:1; font-size:13px; color:' + (isD2 ? '#666; text-decoration:line-through;' : '#ddd;') + '">' + mRoad[j].text + '</span>';
            html += '<button onclick="openConfirmModal(\'Delete step?\', \'del-mast-step\', \''+mRoad[j].id+'\')" style="background:none; border:none; color:#ff5555; cursor:pointer; padding:0;">✖</button>';
            html += '</div>';
        }
    }
    html += '</div>';
    
    html += '</div>';
    return html;
}

// ==========================================
// 2. INTERACTIVE LOGIC (Click Events WITH TIMESTAMPS)
// ==========================================
function toggleRoadmapStep(type, stepId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    if(chap) {
        let arr = (type === 'comp') ? chap.roadmapCompletion : chap.roadmapMastery;
        for(let i=0; i<arr.length; i++) {
            if(arr[i].id === stepId) {
                arr[i].isDone = !arr[i].isDone;
                // 🌟 COMPLETED TIMESTAMP ADDED (अंडन करने पर रीसेट होगा)
                arr[i].completedAt = arr[i].isDone ? (typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString()) : null;
            }
        }
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
}

function unlockMastery(chapId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), chapId);
    if(chap) {
        chap.isMasteryUnlocked = true;
        // 🌟 मैस्टरी अनलॉक होने का टाइम भी सेव करो
        chap.masteryUnlockedAt = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
        saveData(data);
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner();
    }
}

// ==========================================
// 3. MODAL HOOKS (WITH SMART GATEKEEPER & SOFT DELETE)
// ==========================================
function addRoadmapStep(chap, action, val1) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    
    if (action === 'add-comp-step') {
        chap.roadmapCompletion.push({
            id: generateId(), 
            text: val1, 
            isDone: false,
            createdAt: nowStr,
            completedAt: null,
            isDeleted: false,
            deletedAt: null
        });
    } else if (action === 'add-mast-step') {
        chap.roadmapMastery.push({
            id: generateId(), 
            text: val1, 
            isDone: false,
            createdAt: nowStr,
            completedAt: null,
            isDeleted: false,
            deletedAt: null
        });
    }
}

function deleteRoadmapStep(chap, type, targetId) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    let arr = (type === 'comp') ? chap.roadmapCompletion : chap.roadmapMastery;
    let step = arr.find(x => x.id === targetId);
    
    if (step) {
        // 🌟 हमेशा के लिए मिटाने की जगह Soft Delete करो
        step.isDeleted = true;
        step.deletedAt = nowStr;
    }
}