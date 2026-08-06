// ==========================================
// Subject Tracker - UI (Skeleton & Modals) - WITH SMART HISTORY & TIMESTAMPS
// ==========================================

let appModalAction = null; 
let appModalTargetId = null;
let confirmModalAction = null; 
let confirmModalTargetId = null;

// नया स्टेट: यह ट्रैक करेगा कि हम अभी कौन से ज़ोन में हैं (Main या Revision)
let activeZone = 'main'; 

// ==========================================
// 🌟 TIMESTAMPS HELPER (SMART GATEKEEPER)
// ==========================================
function getNowTimestamp() {
    let now = new Date();
    let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let day = now.getDate();
    let month = months[now.getMonth()];
    let year = now.getFullYear();
    
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 को 12 बनाएं
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}

// ==========================================
// 1. MAIN RENDER FUNCTION
// ==========================================
function renderStudyPlanner() {
    let container = document.getElementById('view-subject');
    if (!container) return;

    if (!document.getElementById('subject-dynamic-styles')) {
        const style = document.createElement('style');
        style.id = 'subject-dynamic-styles';
        style.innerHTML = `
            .hover-card-effect { transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease; }
            .hover-card-effect:hover { transform: translateY(-5px); border-color: #a371f7 !important; box-shadow: 0 8px 15px rgba(163, 113, 247, 0.2); }
            @keyframes pulseGreen { 0% { opacity: 1; box-shadow: 0 0 5px #03dac6; } 50% { opacity: 0.4; box-shadow: 0 0 0px transparent; } 100% { opacity: 1; box-shadow: 0 0 5px #03dac6; } }
            @keyframes pulsePurple { 0% { opacity: 1; box-shadow: 0 0 5px #bb86fc; } 50% { opacity: 0.4; box-shadow: 0 0 0px transparent; } 100% { opacity: 1; box-shadow: 0 0 5px #bb86fc; } }
            @keyframes glowBlue { 0% { box-shadow: 0 0 5px #2196F3; } 50% { box-shadow: 0 0 15px #2196F3; } 100% { box-shadow: 0 0 5px #2196F3; } }
            .tt-dot-live { width: 12px; height: 12px; background-color: #03dac6; border-radius: 50%; animation: pulseGreen 1.2s infinite; }
            .tt-dot-silent { width: 12px; height: 12px; background-color: #bb86fc; border-radius: 50%; animation: pulsePurple 1.5s infinite; }
            .btn-glow { animation: glowBlue 2s infinite; }
        `;
        document.head.appendChild(style);
    }

    let data = fetchData();
    let plannerData = data.studyPlanner;
    let html = '';

    // --- VIEW 1: SUBJECTS LIST ---
    if (currentSubjectId === null) {
        activeZone = 'main'; // Reset zone when exiting
        
        // 🌟 फ्लेक्सबॉक्स: लेफ्ट में Add Subject और राइट में History बटन
        html += '<div style="margin-bottom: 20px; display:flex; justify-content:space-between; align-items:center;">';
        html += '<button onclick="openAppModal(\'add-subject\', null, \'Add New Subject\', \'Subject Name\')" style="padding: 10px 20px; background:#bb86fc; color:#000; font-weight:bold; border:none; border-radius:5px; cursor:pointer;">+ Add Subject</button>';
        
        // 🏛️ History Module को खोलने का बटन
        if (typeof openSubjectHistoryModule === 'function') {
            html += '<button onclick="openSubjectHistoryModule()" style="padding: 10px 20px; background:#2a2a2a; color:#ffb86c; border:1px solid #ffb86c; font-weight:bold; border-radius:5px; cursor:pointer; transition:0.2s;" onmouseover="this.style.background=\'#ffb86c\'; this.style.color=\'#000\'" onmouseout="this.style.background=\'#2a2a2a\'; this.style.color=\'#ffb86c\'">🏛️ History Section</button>';
        }
        html += '</div>';

        if (plannerData.length === 0) {
            html += '<p style="color:#aaaaaa; font-style:italic;">No subjects added yet.</p>';
        } else {
            html += '<div style="display:flex; flex-wrap:wrap; gap:15px;">';
            for (let i = 0; i < plannerData.length; i++) {
                let sub = plannerData[i];
                
                // 🌟 SOFT DELETE FILTER: अगर सब्जेक्ट डिलीटेड है, तो नॉर्मल लिस्ट में मत दिखाओ
                if (sub.isDeleted) continue;
                
                // 🎨 CHANGED: Default color is now #121212 to match dark theme
                let bgColor = sub.color && sub.color !== 'transparent' ? sub.color : '#121212';
                
                // 🎨 CHANGED: Fixed width to 240px to ensure 4-5 cards per row
                html += '<div class="hover-card-effect" style="background:' + bgColor + '; padding:20px; border:1px solid #333; border-radius:8px; width:240px; cursor:pointer; position:relative;" onclick="openSubject(\'' + sub.id + '\')">';
                html += '<button onclick="toggleMenu(\'' + sub.id + '\', event)" style="position:absolute; right:10px; top:10px; background:none; border:none; color:#aaa; font-size:20px; font-weight:bold; cursor:pointer;">⋮</button>';
                
                let menuDisp = expandedMenus[sub.id] ? 'flex' : 'none';
                html += '<div onclick="event.stopPropagation()" style="display:' + menuDisp + '; position:absolute; right:10px; top:40px; background:#2a2a2a; border:1px solid #555; padding:8px; border-radius:5px; z-index:10; flex-direction:column; gap:5px;">';
                html += '<button onclick="openAppModal(\'edit-subject\', \'' + sub.id + '\', \'Edit Subject\', \'New Name\', \'' + eq(sub.title) + '\')" style="background:#333; color:#fff; border:none; padding:5px; border-radius:3px; cursor:pointer; font-size:12px;">✏️ Edit</button>';
                html += '<button onclick="openConfirmModal(\'Delete this Subject and all its chapters?\', \'delete-subject\', \'' + sub.id + '\')" style="background:#333; color:#ff5555; border:none; padding:5px; border-radius:3px; cursor:pointer; font-size:12px;">🗑️ Del</button>';
                html += '<input type="color" onchange="setSubjectColor(\'' + sub.id + '\', this.value)" value="' + (sub.color==='transparent'?'#121212':sub.color) + '" style="width:100%; height:25px; border:none; background:none; cursor:pointer;">';
                html += '</div>';

                // 🌟 एक्टिव चैप्टर्स की गिनती (डिलीटेड चैप्टर्स को छोड़कर)
                let activeChaptersCount = sub.chapters ? sub.chapters.filter(c => !c.isDeleted).length : 0;

                html += '<h3 style="color:#bb86fc; margin:0 0 10px 0; font-size:20px; padding-right:20px;">' + sub.title + '</h3>';
                html += '<p style="color:#888; font-size:13px; margin:0;">Chapters: ' + activeChaptersCount + '</p>';
                html += '</div>';
            }
            html += '</div>';
        }
    } 
    // --- VIEW 2: CHAPTERS LIST ---
    else if (currentChapterId === null) {
        activeZone = 'main'; // Reset zone when exiting
        let subject = getSubjectById(plannerData, currentSubjectId);
        if (subject) {
            html += '<div style="margin-bottom: 20px; display:flex; align-items:center; gap:15px; border-bottom:1px solid #333; padding-bottom:15px;">';
            html += '<button onclick="goBackToSubjects()" style="padding: 8px 15px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">&larr; Back</button>';
            html += '<h2 style="color:#bb86fc; margin:0;">' + subject.title + '</h2>';
            html += '</div>';

            html += '<div style="margin-bottom: 20px; display:flex; justify-content:space-between; align-items:center;">';
            html += '<button onclick="openAppModal(\'add-chapter\', \'' + subject.id + '\', \'Add New Chapter\', \'Chapter Name\')" style="padding: 10px 20px; background:#bb86fc; color:#000; font-weight:bold; border:none; border-radius:5px; cursor:pointer;">+ Add Chapter</button>';
            if(typeof generateSubjectAutoCanvas === 'function') {
                html += '<button onclick="generateSubjectAutoCanvas(\''+subject.id+'\')" style="padding: 10px 20px; background:#2a2a2a; color:#03dac6; border:1px solid #03dac6; border-radius:5px; cursor:pointer; font-weight:bold; transition:0.2s;" onmouseover="this.style.background=\'#03dac6\'; this.style.color=\'#000\'" onmouseout="this.style.background=\'#2a2a2a\'; this.style.color=\'#03dac6\'">🧠 Auto-Mind Map</button>';
            }
            html += '</div>';

            let chapters = subject.chapters;
            if (chapters.length === 0) {
                html += '<p style="color:#aaaaaa; font-style:italic;">No chapters here yet.</p>';
            } else {
                html += '<div style="display:flex; flex-wrap:wrap; gap:15px;">';
                for (let k = 0; k < chapters.length; k++) {
                    let chap = chapters[k];
                    
                    // 🌟 SOFT DELETE FILTER: अगर चैप्टर डिलीटेड है, तो नॉर्मल लिस्ट में मत दिखाओ
                    if (chap.isDeleted) continue;

                    let chapColor = chap.color && chap.color !== 'transparent' ? chap.color : '#121212';

                    html += '<div class="hover-card-effect" style="background:' + chapColor + '; padding:15px; border-left:4px solid #bb86fc; border-radius:5px; border:1px solid #333; width:240px; cursor:pointer; position:relative;" onclick="openChapter(\'' + subject.id + '\', \'' + chap.id + '\')">';
                    html += '<button onclick="toggleMenu(\'' + chap.id + '\', event)" style="position:absolute; right:10px; top:10px; background:none; border:none; color:#aaa; font-size:20px; font-weight:bold; cursor:pointer;">⋮</button>';
                    
                    let menuDispC = expandedMenus[chap.id] ? 'flex' : 'none';
                    html += '<div onclick="event.stopPropagation()" style="display:' + menuDispC + '; position:absolute; right:10px; top:40px; background:#2a2a2a; border:1px solid #555; padding:8px; border-radius:5px; z-index:10; flex-direction:column; gap:5px;">';
                    html += '<button onclick="openAppModal(\'edit-chapter\', \'' + chap.id + '\', \'Edit Chapter\', \'New Name\', \'' + eq(chap.title) + '\')" style="background:#333; color:#fff; border:none; padding:5px; border-radius:3px; cursor:pointer; font-size:12px;">✏️ Edit</button>';
                    html += '<button onclick="openConfirmModal(\'Delete this Chapter & all data?\', \'delete-chapter\', \'' + chap.id + '\')" style="background:#333; color:#ff5555; border:none; padding:5px; border-radius:3px; cursor:pointer; font-size:12px;">🗑️ Del</button>';
                    html += '<input type="color" onchange="setChapterColor(\'' + chap.id + '\', this.value)" value="' + (chap.color==='transparent'?'#121212':chap.color) + '" style="width:100%; height:25px; border:none; background:none; cursor:pointer;">';
                    html += '</div>';

                    html += '<h3 style="color:#ffffff; margin:0 0 12px 0; font-size:18px; padding-right:20px;">' + chap.title + '</h3>';
                    
                    // ========================================================
                    // 📊 ADDED: NEW 'Exam Ready' Progress Bar Calculation Logic
                    // ========================================================
                    
                    // 1. Topics Calculation (Out of 100)
                    let topicPercent = 0;
                    if (chap.topics && chap.topics.length > 0) {
                        let tDone = chap.topics.filter(t => t.isDone).length;
                        topicPercent = (tDone / chap.topics.length) * 100;
                    }
                    
                    // 2. Questions Calculation (Out of 100)
                    let qPercent = 0;
                    if (chap.practiceSources && chap.practiceSources.length > 0) {
                        let qTotal = 0;
                        let qSolved = 0;
                        chap.practiceSources.forEach(source => {
                            qTotal += (parseInt(source.totalQuestions) || 0);
                            qSolved += (parseInt(source.solvedQuestions) || 0);
                        });
                        if (qTotal > 0) qPercent = (qSolved / qTotal) * 100;
                    }
                    
                    // 3. Revision Calculation (1 Rev = 10%, Max 100%)
                    let revPercent = (chap.recallHistory ? chap.recallHistory.length : 0) * 10;
                    if (revPercent > 100) revPercent = 100;
                    
                    // 4. Question Recall Calculation (1 Recall = 5%, Max 100%)
                    let qRecallPercent = 0;
                    if (chap.questionRecall && chap.questionRecall.history) {
                        qRecallPercent = chap.questionRecall.history.length * 5;
                    }
                    if (qRecallPercent > 100) qRecallPercent = 100;
                    
                    // Overall Average of all 4 modules
                    let examReadyPercent = Math.round((topicPercent + qPercent + revPercent + qRecallPercent) / 4);
                    if (examReadyPercent > 100) examReadyPercent = 100;
                    
                    // 📊 UI: Displaying only the final "Exam Ready" progress
                    html += '<div style="margin-bottom:12px;">';
                    html += '<div style="display:flex; justify-content:space-between; font-size:12px; color:#aaa; margin-bottom:4px;"><span>Exam Ready</span><span style="color:#03dac6; font-weight:bold;">' + examReadyPercent + '%</span></div>';
                    html += '<div style="width:100%; background:#2a2a2a; height:6px; border-radius:3px; overflow:hidden;">';
                    html += '<div style="width:' + examReadyPercent + '%; background:#03dac6; height:100%; border-radius:3px; transition:width 0.3s;"></div>';
                    html += '</div></div>';
                    // ========================================================

                    html += '<p style="color:#aaaaaa; font-size:13px; margin:0;">Status: ' + chap.status + '<br>Priority: ' + chap.priority + '</p>';
                    html += '</div>';
                }
                html += '</div>';
            }
        }
    } 
    // --- VIEW 3: CHAPTER DETAIL (DUAL TABS) ---
    else {
        let subjectData = getSubjectById(plannerData, currentSubjectId);
        let chapterData = getChapterById(subjectData, currentChapterId);

        if (chapterData) {
            let contextStr = subjectData.title + ' - ' + chapterData.title;
            let activeSess = Storage.load('tt_active_session');
            let silentSess = Storage.load('tt_silent_session');
            let timerStatusHtml = '';

            if (activeSess && activeSess.category === 'Subject Tracker' && activeSess.titleHint === contextStr) {
                timerStatusHtml = `<div style="display:flex; align-items:center; gap:8px; color:#03dac6; font-size:13px; font-weight:bold; background:#121212; padding:6px 12px; border-radius:20px; border:1px solid #03dac6;"><div class="tt-dot-live"></div> Live Tracker Active</div>`;
            } else if (silentSess && silentSess.category === 'Subject Tracker' && silentSess.titleHint === contextStr) {
                timerStatusHtml = `<div style="display:flex; align-items:center; gap:8px; color:#bb86fc; font-size:13px; font-weight:bold; background:#121212; padding:6px 12px; border-radius:20px; border:1px solid #bb86fc;"><div class="tt-dot-silent"></div> Silent Tracker Active</div>`;
            }

            // =====================================
            // 🌟 TOP HEADER WITH NEW TABS
            // =====================================
            html += '<div style="margin-bottom: 20px; display:flex; align-items:center; gap:15px; border-bottom:1px solid #bb86fc; padding-bottom:15px; flex-wrap:wrap;">';
            html += '<button onclick="goBackToChapters()" style="padding: 8px 15px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">&larr; Back</button>';
            html += '<h2 style="color:#bb86fc; margin:0; font-size:24px;">' + chapterData.title + '</h2>';
            
            html += '<div style="flex:1;"></div>'; // Spacer
            
            // Left Group: Timer & Status
            html += '<div style="display:flex; align-items:center; gap:15px;">';
            html += timerStatusHtml;
            html += '<button onclick="openTimeTrackerIntegration(\'Subject Tracker\', \'' + eq(contextStr) + '\')" style="background:#03dac6; color:#000; border:none; padding:8px 15px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:14px; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">⏱️ Track Time</button>';
            
            // Right Group: Revision Button (LOCKED OR UNLOCKED)
            if (activeZone === 'main') {
                if (chapterData.status === 'Completed') {
                    // Unlocked Button
                    html += '<button onclick="switchZone(\'revision\')" class="btn-glow" style="background:#2196F3; color:#fff; border:none; padding:8px 15px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:14px;">🧠 Revision Zone</button>';
                } else {
                    // Locked Button
                    html += '<button style="background:#444; color:#888; border:1px dashed #666; padding:8px 15px; border-radius:5px; font-weight:bold; cursor:not-allowed; font-size:14px;" title="Complete the chapter first!">🔒 Revision Locked</button>';
                }
            } else {
                // Return to Workspace Button
                html += '<button onclick="switchZone(\'main\')" style="background:#ffb86c; color:#000; border:none; padding:8px 15px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:14px; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">📚 Back to Workspace</button>';
            }
            html += '</div></div>';

            // =====================================
            // 📦 ZONE 1: MAIN WORKSPACE
            // =====================================
            let mainDisplay = activeZone === 'main' ? 'block' : 'none';
            html += '<div id="zone-main" style="display:' + mainDisplay + ';">';
            
            // Core Properties Block
            html += '<div style="background:#1e1e1e; padding:15px; border-radius:8px; border:1px solid #333; margin-bottom:20px; display:flex; flex-wrap:wrap; gap:20px;">';
            html += '<div><span style="color:#aaa; font-size:12px;">Priority:</span><br><select onchange="updateChapterMeta(\'priority\', this.value)" style="background:#121212; color:#fff; border:1px solid #444; padding:5px; border-radius:4px; margin-top:5px;"><option value="Low" ' + (chapterData.priority==='Low'?'selected':'') + '>Low</option><option value="Medium" ' + (chapterData.priority==='Medium'?'selected':'') + '>Medium</option><option value="High" ' + (chapterData.priority==='High'?'selected':'') + '>High</option></select></div>';
            html += '<div><span style="color:#aaa; font-size:12px;">Status:</span><br><select onchange="updateChapterMeta(\'status\', this.value)" style="background:#121212; color:#fff; border:1px solid #444; padding:5px; border-radius:4px; margin-top:5px;"><option value="Not Started" ' + (chapterData.status==='Not Started'?'selected':'') + '>Not Started</option><option value="In Progress" ' + (chapterData.status==='In Progress'?'selected':'') + '>In Progress</option><option value="Completed" ' + (chapterData.status==='Completed'?'selected':'') + '>Completed</option></select></div>';

            let startTxt = chapterData.startDateTime || 'Add Start Date';
            let endTxt = chapterData.endDateTime || 'Add End Date';
            
            html += '<div><span style="color:#aaa; font-size:12px;">Start Date:</span><br><div style="display:flex; align-items:center; gap:5px; margin-top:5px;">';
            html += '<button onclick="openAppModal(\'set-start-date\', null, \'Set Start Date\', \'e.g. 28 June\', \'' + eq(chapterData.startDateTime) + '\')" style="background:#333; color:#03dac6; border:none; padding:6px 10px; border-radius:4px; cursor:pointer; font-size:12px;">📅 ' + startTxt + '</button>';
            if(chapterData.startDateTime) html += '<button onclick="openConfirmModal(\'Reset Start Date?\', \'reset-time-start\', null)" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:14px;">✖</button>';
            html += '</div></div>';

            html += '<div><span style="color:#aaa; font-size:12px;">End Date:</span><br><div style="display:flex; align-items:center; gap:5px; margin-top:5px;">';
            html += '<button onclick="openAppModal(\'set-end-date\', null, \'Set End Date\', \'e.g. 5 July\', \'' + eq(chapterData.endDateTime) + '\')" style="background:#333; color:#bb86fc; border:none; padding:6px 10px; border-radius:4px; cursor:pointer; font-size:12px;">🏁 ' + endTxt + '</button>';
            if(chapterData.endDateTime) html += '<button onclick="openConfirmModal(\'Reset End Date?\', \'reset-time-end\', null)" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:14px;">✖</button>';
            html += '</div></div></div>';

            // Main Workspace Modules
            if(typeof renderChapterRoadmapModule === 'function') html += renderChapterRoadmapModule(chapterData);
            if(typeof renderTopicModule === 'function') html += renderTopicModule(chapterData);
            if(typeof renderStudySourceModule === 'function') html += renderStudySourceModule(chapterData);
            if(typeof renderNotesModule === 'function') html += renderNotesModule(chapterData);
            if(typeof renderCustomCanvasModule === 'function') html += renderCustomCanvasModule(chapterData);
            
            html += '</div>'; // End Zone 1

            // =====================================
            // 📦 ZONE 2: REVISION ZONE
            // =====================================
            let revDisplay = activeZone === 'revision' ? 'block' : 'none';
            html += '<div id="zone-revision" style="display:' + revDisplay + ';">';
            
            // Revision & Recall Modules
            if(typeof renderRevisionModule === 'function') html += renderRevisionModule(chapterData);
            if(typeof renderQuestionRecallModule === 'function') html += renderQuestionRecallModule(chapterData);
            
            html += '</div>'; // End Zone 2
        }
    }

    container.innerHTML = html;
    container.tabIndex = -1; 
    container.style.outline = 'none';
    container.focus(); 
    setupAppModal(); 
    setupConfirmModal();
}

// 🌟 Zone Switcher Function
function switchZone(zoneName) {
    activeZone = zoneName;
    renderStudyPlanner();
}

// ==========================================
// 2. MODALS SETUP & CONTROLS
// ==========================================
function setupAppModal() {
    if (document.getElementById('app-input-modal')) return;
    let h = '<div id="app-input-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:999999; justify-content:center; align-items:center;">';
    h += '<div style="background:#1e1e1e; padding:25px; border-radius:10px; border:1px solid #bb86fc; width:350px; text-align:center;">';
    h += '<h3 id="app-modal-title" style="color:#ffffff; margin-bottom:15px;">Title</h3>';
    h += '<input type="text" id="app-modal-input1" style="width:100%; padding:10px; margin-bottom:15px; background:#121212; border:1px solid #444; color:#fff; border-radius:5px; outline:none;" autocomplete="off">';
    h += '<input type="text" id="app-modal-input2" style="display:none; width:100%; padding:10px; margin-bottom:15px; background:#121212; border:1px solid #444; color:#fff; border-radius:5px; outline:none;" autocomplete="off">';
    h += '<div style="display:flex; gap:10px;"><button onclick="document.getElementById(\'app-input-modal\').style.display=\'none\'" style="flex:1; padding:10px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">Cancel</button>';
    h += '<button onclick="submitAppModal()" style="flex:1; padding:10px; background:#bb86fc; color:#000; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">Save</button></div></div></div>';
    
    h += '<div id="imp-qs-grid-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:999999; justify-content:center; align-items:center;"><div style="background:#1e1e1e; padding:25px; border-radius:10px; border:1px solid #ffb86c; width:80%; max-width:600px; max-height:80vh; display:flex; flex-direction:column;"><h3 style="color:#fff; margin-top:0; margin-bottom:15px; text-align:center;">Select Important Questions</h3><div id="imp-qs-grid-container" style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; overflow-y:auto; padding:10px 0; flex:1;"></div><div style="display:flex; gap:10px; margin-top:15px;"><button onclick="document.getElementById(\'imp-qs-grid-modal\').style.display=\'none\'" style="flex:1; padding:10px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">Close</button></div></div></div>';
    
    h += '<div id="multi-att-grid-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:999999; justify-content:center; align-items:center;"><div style="background:#1e1e1e; padding:25px; border-radius:10px; border:1px solid #2196F3; width:80%; max-width:600px; max-height:80vh; display:flex; flex-direction:column;"><h3 style="color:#fff; margin-top:0; margin-bottom:15px; text-align:center;">Select Multi-Attempt Questions</h3><div id="multi-att-grid-container" style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; overflow-y:auto; padding:10px 0; flex:1;"></div><div style="display:flex; gap:10px; margin-top:15px;"><button onclick="document.getElementById(\'multi-att-grid-modal\').style.display=\'none\'" style="flex:1; padding:10px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">Close</button></div></div></div>';

    h += '<div id="choose-attempt-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:9999999; justify-content:center; align-items:center;"><div style="background:#1e1e1e; padding:25px; border-radius:10px; border:1px solid #03dac6; width:300px; text-align:center;"><h3 style="color:#ffffff; margin-bottom:20px;">How many attempts?</h3><div style="display:flex; gap:10px; justify-content:center; margin-bottom:20px;"><button onclick="saveAttemptSelection(2)" style="flex:1; padding:10px; background:#4CAF50; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold; font-size:16px;">2</button><button onclick="saveAttemptSelection(3)" style="flex:1; padding:10px; background:#ffb86c; color:#000; border:none; border-radius:5px; cursor:pointer; font-weight:bold; font-size:16px;">3</button><button onclick="saveAttemptSelection(4)" style="flex:1; padding:10px; background:#ff5555; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold; font-size:16px;">4+</button></div><button onclick="document.getElementById(\'choose-attempt-modal\').style.display=\'none\'" style="width:100%; padding:10px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">Cancel</button></div></div>';

    h += '<div id="qrecall-val-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:999999; justify-content:center; align-items:center;">';
    h += '<div style="background:#1e1e1e; padding:25px; border-radius:10px; border:2px dashed #03dac6; width:350px; text-align:center;">';
    h += '<h3 style="color:#03dac6; margin-bottom:15px;">Verify New Questions</h3>';
    h += '<p style="color:#aaa; font-size:13px; margin-bottom:15px;">How many new questions did you solve today?</p>';
    h += '<input type="number" id="qrecall-qcount" placeholder="e.g. 5" style="width:100%; padding:10px; margin-bottom:15px; background:#121212; border:1px solid #444; color:#fff; border-radius:5px; outline:none;" autocomplete="off">';
    h += '<p style="color:#aaa; font-size:13px; margin-bottom:10px;">Select the Source:</p>';
    h += '<select id="qrecall-source-select" style="width:100%; padding:10px; margin-bottom:20px; background:#121212; border:1px solid #444; color:#fff; border-radius:5px; outline:none;"></select>';
    h += '<div style="display:flex; gap:10px;"><button onclick="document.getElementById(\'qrecall-val-modal\').style.display=\'none\'" style="flex:1; padding:10px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">Cancel</button>';
    h += '<button onclick="validateAndCompleteQRecall()" style="flex:1; padding:10px; background:#03dac6; color:#000; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">Verify & Complete</button></div></div></div>';

    document.body.insertAdjacentHTML('beforeend', h);
}

function setupConfirmModal() {
    if (document.getElementById('app-confirm-modal')) return;
    let h = '<div id="app-confirm-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:999999; justify-content:center; align-items:center;">';
    h += '<div style="background:#1e1e1e; padding:25px; border-radius:10px; border:1px solid #ff5555; width:300px; text-align:center;">';
    h += '<h3 id="confirm-modal-title" style="color:#ffffff; margin-bottom:20px; font-size:18px;">Are you sure?</h3>';
    h += '<div style="display:flex; gap:10px;"><button onclick="document.getElementById(\'app-confirm-modal\').style.display=\'none\'" style="flex:1; padding:10px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">Cancel</button>';
    h += '<button onclick="submitConfirmModal()" style="flex:1; padding:10px; background:#ff5555; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">Yes</button></div></div></div>';
    document.body.insertAdjacentHTML('beforeend', h);
}

function openAppModal(action, targetId, title, placeholder1, val1, placeholder2, val2) {
    appModalAction = action; appModalTargetId = targetId;
    document.getElementById('app-modal-title').innerText = title;
    let i1 = document.getElementById('app-modal-input1'); 
    let i2 = document.getElementById('app-modal-input2');
    i1.placeholder = placeholder1; i1.value = val1 || '';
    if(action === 'add-solved-q' || action === 'setup-qrecall') i1.type = 'number'; else i1.type = 'text';
    if (placeholder2) { i2.style.display = 'block'; i2.placeholder = placeholder2; i2.value = val2 || ''; } else { i2.style.display = 'none'; }
    document.getElementById('app-input-modal').style.display = 'flex';
    setTimeout(function() { i1.focus(); }, 100);
}

function openConfirmModal(msg, action, targetId) {
    confirmModalAction = action; confirmModalTargetId = targetId;
    document.getElementById('confirm-modal-title').innerText = msg;
    document.getElementById('app-confirm-modal').style.display = 'flex';
}

function submitConfirmModal() {
    let data = fetchData(); 
    let chap = null;
    if(currentSubjectId) chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId);
    
    // 🌟 SOFT DELETE FOR SUBJECTS (हिस्ट्री में सेव रखने के लिए)
    if(confirmModalAction === 'delete-subject') {
        let subToDel = data.studyPlanner.find(s => s.id === confirmModalTargetId);
        if (subToDel) {
            subToDel.isDeleted = true;
            subToDel.deletedAt = getNowTimestamp();
        }
    }
    // 🌟 SOFT DELETE FOR CHAPTERS (हिस्ट्री में सेव रखने के लिए)
    else if(confirmModalAction === 'delete-chapter') { 
        let s = getSubjectById(data.studyPlanner, currentSubjectId); 
        let chapToDel = s ? s.chapters.find(c => c.id === confirmModalTargetId) : null;
        if (chapToDel) {
            chapToDel.isDeleted = true;
            chapToDel.deletedAt = getNowTimestamp();
        }
    }
    // 🌟 DATE RESET HISTORY TRACKING
    else if(confirmModalAction === 'reset-time-start' && chap) {
        if (!chap.dateHistory) chap.dateHistory = [];
        chap.dateHistory.push({ type: 'Start Date Reset', oldVal: chap.startDateTime || 'None', newVal: 'Reset/Removed', updatedAt: getNowTimestamp() });
        chap.startDateTime = null;
    }
    else if(confirmModalAction === 'reset-time-end' && chap) {
        if (!chap.dateHistory) chap.dateHistory = [];
        chap.dateHistory.push({ type: 'End Date Reset', oldVal: chap.endDateTime || 'None', newVal: 'Reset/Removed', updatedAt: getNowTimestamp() });
        chap.endDateTime = null;
    }
    
    else if(confirmModalAction === 'delete-topic' && typeof deleteTopicModuleItem === 'function') deleteTopicModuleItem(chap, confirmModalTargetId);
    else if(confirmModalAction === 'del-comp-step' && typeof deleteRoadmapStep === 'function') deleteRoadmapStep(chap, 'comp', confirmModalTargetId);
    else if(confirmModalAction === 'del-mast-step' && typeof deleteRoadmapStep === 'function') deleteRoadmapStep(chap, 'mast', confirmModalTargetId);
    else if((confirmModalAction === 'delete-source' || confirmModalAction === 'delete-imp-q' || confirmModalAction === 'delete-pagelog') && typeof deleteStudySourceItem === 'function') deleteStudySourceItem(chap, confirmModalAction, confirmModalTargetId);
    else if((confirmModalAction === 'delete-recall-step' || confirmModalAction === 'delete-recall-history') && typeof deleteRevisionItem === 'function') deleteRevisionItem(chap, confirmModalAction, confirmModalTargetId);
    else if((confirmModalAction === 'delete-mistake' || confirmModalAction === 'delete-note') && typeof deleteNotesItem === 'function') deleteNotesItem(chap, confirmModalAction, confirmModalTargetId);
    else if(confirmModalAction === 'delete-custom-canvas' && typeof deleteCustomCanvas === 'function') deleteCustomCanvas(chap, confirmModalTargetId);

    saveData(data); 
    document.getElementById('app-confirm-modal').style.display = 'none'; 
    renderStudyPlanner();
}

function submitAppModal() {
    let val1 = document.getElementById('app-modal-input1').value.trim();
    let val2 = document.getElementById('app-modal-input2').value.trim();
    if (!val1) { document.getElementById('app-input-modal').style.display='none'; return; }

    let data = fetchData(); 
    let chap = null;
    let sub = getSubjectById(data.studyPlanner, currentSubjectId);
    if(sub) chap = getChapterById(sub, currentChapterId);

    // 🌟 ADD SUBJECT WITH TIMESTAMP & SOFT DELETE FLAG
    if (appModalAction === 'add-subject') {
        data.studyPlanner.push({ 
            id: generateId(), 
            title: val1, 
            chapters: [], 
            createdAt: getNowTimestamp(), 
            isDeleted: false 
        });
    }
    else if (appModalAction === 'edit-subject') { if(sub) { sub.title = val1; expandedMenus[appModalTargetId]=false;} }
    else if (appModalAction === 'edit-chapter') { let c2 = getChapterById(sub, appModalTargetId); if(c2) { c2.title = val1; expandedMenus[appModalTargetId]=false;} }
    
    // 🌟 START DATE CHANGE TRACKING
    else if (appModalAction === 'set-start-date' && chap) { 
        if (!chap.dateHistory) chap.dateHistory = [];
        chap.dateHistory.push({ type: 'Start Date Set', oldVal: chap.startDateTime || 'None', newVal: val1, updatedAt: getNowTimestamp() });
        chap.startDateTime = val1; 
    }
    // 🌟 END DATE CHANGE TRACKING
    else if (appModalAction === 'set-end-date' && chap) { 
        if (!chap.dateHistory) chap.dateHistory = [];
        chap.dateHistory.push({ type: 'End Date Set', oldVal: chap.endDateTime || 'None', newVal: val1, updatedAt: getNowTimestamp() });
        chap.endDateTime = val1; 
    }
    
    else if (appModalAction === 'add-chapter' && sub) {
        let defaultComp = [
            "Overview of the chapter.",
            "Make a list of topics and subtopics in this card.",
            "Now understand every topic step by step.",
            "Tag important topics.",
            "Solve solved examples and confirm you understand topics.",
            "Now explain every topic to someone to see how much you know.",
            "Ask questions to yourself: Am I knowing every topic formula and how its work.",
            "Confirm to yourself that you understand every topic and subtopic.",
            "Make short notes and formula sheet."
        ];
        let defaultMast = [
            "Do first recall after 1 day.",
            "Use revision system from below to revise chapter.",
            "Give 10 mock tests from important questions (Time mode: Hard).",
            "Give 10 mock tests from PYQs (Time mode: Hard).",
            "Solve possible number of PYQs from Mains and Advanced."
        ];
        
        // 🌟 डिफ़ॉल्ट स्टेप्स में createdAt और completedAt जोड़ दिया गया है
        let compArr = defaultComp.map(txt => ({id: generateId(), text: txt, isDone: false, createdAt: getNowTimestamp(), completedAt: null}));
        let mastArr = defaultMast.map(txt => ({id: generateId(), text: txt, isDone: false, createdAt: getNowTimestamp(), completedAt: null}));

        sub.chapters.push({
            id: generateId(), title: val1, priority: 'Medium', status: 'Not Started', topics: [], practiceSources: [], 
            roadmapCompletion: compArr, 
            roadmapMastery: mastArr,    
            isMasteryUnlocked: false,
            
            // 🌟 चैप्टर के लिए TIMESTAMPS & HISTORY ARRAYS
            createdAt: getNowTimestamp(),
            isDeleted: false,
            dateHistory: [],
            
            errorLogList: [], notesList: [], recallSteps: [], recallSchedules: {}, recallHistory: [], currentRecallStage: 1, customCanvases: [],
            questionRecall: { isActive: false, gapDays: 7, currentStage: 1, schedules: {}, history: [] }
        }); 
    }

    else if (appModalAction.includes('topic') && typeof addTopicModuleItem === 'function') addTopicModuleItem(chap, appModalAction, appModalTargetId, val1);
    else if (appModalAction.includes('step') && typeof addRoadmapStep === 'function') addRoadmapStep(chap, appModalAction, val1);
    else if (['add-source', 'edit-source', 'add-solved-q', 'add-page-log'].includes(appModalAction) && typeof addStudySourceItem === 'function') addStudySourceItem(chap, appModalAction, appModalTargetId, val1, val2);
    else if (['add-recall-step', 'edit-recall-date'].includes(appModalAction) && typeof addRevisionItem === 'function') addRevisionItem(chap, appModalAction, appModalTargetId, val1);
    else if (['add-mistake', 'edit-mistake', 'add-note', 'edit-note'].includes(appModalAction) && typeof addNotesItem === 'function') addNotesItem(chap, appModalAction, appModalTargetId, val1);
    else if (appModalAction === 'add-custom-canvas' && typeof addCustomCanvas === 'function') addCustomCanvas(chap, val1);
    else if (appModalAction === 'setup-qrecall' && typeof addQRecallSetup === 'function') addQRecallSetup(chap, val1);

    saveData(data); 
    document.getElementById('app-input-modal').style.display='none'; 
    renderStudyPlanner();
}