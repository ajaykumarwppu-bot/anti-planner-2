// ==========================================
// Sub-Feature: Read-Only History Module (The Truth Machine) - FIXED & CRASH-FREE
// Handles Time Machine View, Gap Calculations, Timestamps & Deleted Archives
// ==========================================

// 🌟 टाइम गैप निकालने का स्मार्ट कैलकुलेटर (दो स्टेप्स के बीच का समय)
function calculateTimeGap(dateStr1, dateStr2) {
    if (!dateStr1 || !dateStr2) return "N/A";
    let d1 = new Date(dateStr1);
    let d2 = new Date(dateStr2);
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return "Recorded";
    
    let diffMs = Math.abs(d2 - d1);
    let diffMins = Math.floor(diffMs / (1000 * 60));
    let hours = Math.floor(diffMins / 60);
    let mins = diffMins % 60;
    let days = Math.floor(hours / 24);
    hours = hours % 24;
    
    if (days > 0) return `${days} days, ${hours} hrs gap`;
    if (hours > 0) return `${hours} hrs, ${mins} mins gap`;
    return `${mins} mins gap`;
}

// ==========================================
// Study Time Helper Functions
// ==========================================

function formatMinutes(mins) {
    if (!mins || mins <= 0) return "0m";
    let h = Math.floor(mins / 60);
    let m = mins % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
}

function getStudyLogs() {
    try {
        let logs = JSON.parse(localStorage.getItem('time_logs') || '[]');
        return Array.isArray(logs) ? logs.filter(log => log.category === "Subject Tracker") : [];
    } catch (e) {
        return [];
    }
}

function getChapterStudyMinutes(subjectTitle, chapterTitle) {
    let logs = getStudyLogs();
    let total = 0;
    let subLower = (subjectTitle || '').toLowerCase();
    let chapLower = (chapterTitle || '').toLowerCase();
    
    for (let i = 0; i < logs.length; i++) {
        let log = logs[i];
        if (log.title) {
            let match = log.title.match(/^\[([^\]]+)\]/);
            if (match && match[1]) {
                let parts = match[1].split('-');
                if (parts.length >= 2) {
                    let logSub = parts[0].trim().toLowerCase();
                    let logChap = parts.slice(1).join('-').trim().toLowerCase();
                    if (logSub === subLower && logChap === chapLower) {
                        total += (log.durationMinutes || 0);
                    }
                }
            }
        }
    }
    return total;
}

function getSubjectStudyMinutes(subjectTitle) {
    let logs = getStudyLogs();
    let total = 0;
    let subLower = (subjectTitle || '').toLowerCase();
    
    for (let i = 0; i < logs.length; i++) {
        let log = logs[i];
        if (log.title) {
            let match = log.title.match(/^\[([^\]]+)\]/);
            if (match && match[1]) {
                let parts = match[1].split('-');
                if (parts.length >= 2) {
                    let logSub = parts[0].trim().toLowerCase();
                    if (logSub === subLower) {
                        total += (log.durationMinutes || 0);
                    }
                }
            }
        }
    }
    return total;
}

// ==========================================
// 1. MAIN HISTORY RENDER CONTROLLER
// ==========================================
function renderSubjectHistory() {
    let container = document.getElementById('view-subject');
    if (!container) return;

    // 🌟 हिस्ट्री मोड के स्पेशल एंटीक गोल्ड/पर्पल स्टाइल्स
    if (!document.getElementById('history-dynamic-styles')) {
        const style = document.createElement('style');
        style.id = 'history-dynamic-styles';
        style.innerHTML = `
            .history-card { background: #181818; border: 1px solid #444; border-radius: 8px; padding: 15px; margin-bottom: 15px; position: relative; }
            .history-badge-del { background: rgba(255, 85, 85, 0.15); color: #ff5555; border: 1px solid #ff5555; font-size: 11px; padding: 2px 6px; border-radius: 4px; font-weight: bold; margin-left: 8px; }
            .history-badge-time { background: #222; color: #ffb86c; font-size: 11px; padding: 3px 8px; border-radius: 4px; border: 1px dashed #ffb86c; }
            .history-gap-line { border-left: 2px dashed #ffb86c; margin-left: 15px; padding-left: 15px; color: #aaa; font-size: 12px; margin-top: 4px; margin-bottom: 4px; }
        `;
        document.head.appendChild(style);
    }

    let data = fetchData();
    let plannerData = data.studyPlanner || [];
    let html = '';

    // टॉप हेडर (History Mode Banner)
    html += '<div style="background: linear-gradient(90deg, #2a1b40, #1e1e1e); border: 1px solid #ffb86c; padding: 15px 20px; border-radius: 8px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">';
    html += '<div><h2 style="color: #ffb86c; margin: 0; font-size: 22px;">🏛️ ANTI Planner: Read-Only Time Machine</h2>';
    html += '<p style="color: #aaa; font-size: 12px; margin: 4px 0 0 0;">आप अपने पास्ट को बदल नहीं सकते, लेकिन अपनी गलतियों और प्रोग्रेस से सीख जरूर सकते हैं।</p></div>';
    html += '<button onclick="closeSubjectHistoryModule()" style="background: #ffb86c; color: #000; font-weight: bold; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; box-shadow: 0 4px 10px rgba(255,184,108,0.3);">📚 Back to Normal Workspace</button>';
    html += '</div>';

    // --- LEVEL 1: SUBJECTS HISTORY LIST ---
    if (currentSubjectId === null) {
        if (plannerData.length === 0) {
            html += '<p style="color:#888; font-style:italic; text-align:center;">No history records found.</p>';
        } else {
            html += '<h3 style="color:#fff; margin-bottom:15px;">All Subjects (Including Deleted)</h3>';
            html += '<div style="display:flex; flex-wrap:wrap; gap:15px;">';
            
            for (let i = 0; i < plannerData.length; i++) {
                let sub = plannerData[i];
                let isDel = sub.isDeleted;
                let bgColor = isDel ? '#201212' : (sub.color !== 'transparent' ? sub.color : '#1e1e1e');
                let borderCol = isDel ? '#ff5555' : '#444';

                html += `<div style="background:${bgColor}; border:1px solid ${borderCol}; padding:20px; border-radius:8px; width:240px; cursor:pointer; position:relative;" onclick="openSubject('${sub.id}')">`;
                if (isDel) html += '<span class="history-badge-del">🗑️ Deleted</span>';
                html += `<h3 style="color:${isDel ? '#ff8888' : '#bb86fc'}; margin:10px 0 8px 0; font-size:18px;">${sub.title}</h3>`;
                html += `<p style="color:#888; font-size:12px; margin:0 0 5px 0;">Born: ${sub.createdAt || 'Unknown'}</p>`;
                if (isDel) html += `<p style="color:#ff5555; font-size:11px; margin:0;">Deleted At: ${sub.deletedAt}</p>`;
                html += `<p style="color:#aaa; font-size:12px; margin:10px 0 0 0; border-top:1px dashed #333; padding-top:8px;">Total Chapters: ${sub.chapters ? sub.chapters.length : 0}</p>`;
                
                let subStudyMins = getSubjectStudyMinutes(sub.title);
                html += `<p style="color:#ffb86c; font-size:12px; margin:5px 0 0 0;">⏱️ Total Study Time: ${formatMinutes(subStudyMins)}</p>`;

                html += '</div>';
            }
            html += '</div>';
        }
    }
    // --- LEVEL 2: CHAPTERS HISTORY LIST ---
    else if (currentChapterId === null) {
        let subject = getSubjectById(plannerData, currentSubjectId);
        if (subject) {
            html += '<div style="margin-bottom: 20px; display:flex; align-items:center; gap:15px; border-bottom:1px solid #444; padding-bottom:15px;">';
            html += '<button onclick="goBackToSubjects()" style="padding: 8px 15px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">&larr; Back to Subjects</button>';
            html += `<h2 style="color:#fff; margin:0;">${subject.title} <span style="font-size:14px; color:#ffb86c;">(Chapters History)</span></h2>`;
            html += '</div>';

            let chapters = subject.chapters || [];
            if (chapters.length === 0) {
                html += '<p style="color:#888; font-style:italic;">No chapters found in this subject.</p>';
            } else {
                html += '<div style="display:flex; flex-direction:column; gap:10px;">';
                for (let k = 0; k < chapters.length; k++) {
                    let chap = chapters[k];
                    let isDel = chap.isDeleted;
                    let chapColor = isDel ? '#251515' : (chap.color !== 'transparent' ? chap.color : '#181818');

                    // 🚨 यहीं पर सिंटैक्स एरर था जिसे 100% फिक्स कर दिया गया है
                    html += `<div style="background:${chapColor}; padding:15px; border-left:4px solid ${isDel ? '#ff5555' : '#ffb86c'}; border-radius:5px; border:1px solid #333; cursor:pointer; display:flex; justify-content:space-between; align-items:center;" onclick="openChapter('${subject.id}', '${chap.id}')">`;
                    html += `<div>`;
                    html += `<h3 style="color:#fff; margin:0 0 5px 0; font-size:18px;">${chap.title} ${isDel ? '<span class="history-badge-del">🗑️ Deleted Chapter</span>' : ''}</h3>`;
                    html += `<p style="color:#aaa; font-size:12px; margin:0;">Status: <b>${chap.status}</b> | Priority: <b>${chap.priority}</b> | Born: <b>${chap.createdAt || 'Unknown'}</b></p>`;
                    
                    let chapStudyMins = getChapterStudyMinutes(subject.title, chap.title);
                    html += `<p style="color:#ffb86c; font-size:12px; margin:5px 0 0 0;">⏱️ Study Time: ${formatMinutes(chapStudyMins)}</p>`;

                    html += `</div>`;
                    html += '<span style="color:#ffb86c; font-weight:bold; font-size:14px;">View Full History &rarr;</span>';
                    html += '</div>';
                }
                html += '</div>';
            }
        }
    }
    // --- LEVEL 3: CHAPTER DETAILED TRUTH MACHINE ---
    else {
        let subjectData = getSubjectById(plannerData, currentSubjectId);
        let chapterData = getChapterById(subjectData, currentChapterId);

        if (chapterData) {
            html += '<div style="margin-bottom: 20px; display:flex; align-items:center; gap:15px; border-bottom:1px solid #444; padding-bottom:15px;">';
            html += '<button onclick="goBackToChapters()" style="padding: 8px 15px; background:#333; color:#fff; border:none; border-radius:5px; cursor:pointer;">&larr; Back to Chapters</button>';
            html += `<h2 style="color:#ffb86c; margin:0;">📜 History: ${chapterData.title}</h2>`;
            if (chapterData.isDeleted) html += '<span class="history-badge-del">🗑️ DELETED CHAPTER</span>';
            html += '</div>';

            // 🌟 SECTION 1: BORN & DATE HISTORY (स्टार्ट/एंड डेट में हुए बदलाव)
            html += '<div class="history-card">';
            html += '<h3 style="color:#03dac6; margin:0 0 10px 0; font-size:16px;">📅 Chapter Birth & Date Timeline</h3>';
            html += `<p style="color:#ddd; font-size:13px; margin:0 0 10px 0;">🌱 <b>Born Date:</b> ${chapterData.createdAt || 'Unknown'}</p>`;
            if (chapterData.completedAt) html += `<p style="color:#4CAF50; font-size:13px; margin:0 0 10px 0;">🏆 <b>Completed At:</b> ${chapterData.completedAt}</p>`;
            if (chapterData.deletedAt) html += `<p style="color:#ff5555; font-size:13px; margin:0 0 10px 0;">🗑️ <b>Deleted At:</b> ${chapterData.deletedAt}</p>`;
            
            let dHist = chapterData.dateHistory || [];
            if (dHist.length > 0) {
                html += '<div style="margin-top:12px; border-top:1px dashed #333; padding-top:10px;">';
                html += '<strong style="color:#aaa; font-size:12px;">🔄 Change Log (Dates & Status):</strong>';
                html += '<ul style="margin:5px 0 0 0; padding-left:20px; color:#ccc; font-size:12px;">';
                dHist.forEach(dh => {
                    html += `<li style="margin-bottom:4px;"><b>${dh.type}:</b> Changed from <span style="color:#ff8888;">"${dh.oldVal}"</span> to <span style="color:#4CAF50;">"${dh.newVal}"</span> <span style="color:#888;">(on ${dh.updatedAt})</span></li>`;
                });
                html += '</ul></div>';
            } else {
                html += '<p style="color:#666; font-size:12px; font-style:italic; margin:0;">No edits made to dates or status after creation.</p>';
            }
            html += '</div>';

            // 🌟 SECTION 2: ROADMAP TRACKING WITH TIME GAPS
            html += '<div class="history-card">';
            html += '<h3 style="color:#bb86fc; margin:0 0 15px 0; font-size:16px;">📍 Completion Roadmap Time Gaps</h3>';
            let cRoad = chapterData.roadmapCompletion || [];
            if (cRoad.length === 0) {
                html += '<p style="color:#666; font-size:12px; font-style:italic;">No roadmap steps found.</p>';
            } else {
                let lastTime = chapterData.createdAt; // पहले स्टेप का गैप चैप्टर बनने के टाइम से निकलेगा
                
                for (let r = 0; r < cRoad.length; r++) {
                    let step = cRoad[r];
                    let isDone = step.isDone;
                    let compTime = step.completedAt;
                    
                    html += `<div style="background:#121212; padding:10px; border-radius:5px; border:1px solid ${step.isDeleted ? '#ff5555' : '#333'}; margin-bottom:6px;">`;
                    html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
                    html += `<span style="color:${isDone ? '#4CAF50' : '#aaa'}; font-size:13px; font-weight:bold;">${r+1}. ${step.text} ${step.isDeleted ? '<span class="history-badge-del">Deleted</span>' : ''}</span>`;
                    html += `<span style="color:#888; font-size:11px;">Created: ${step.createdAt || 'N/A'}</span>`;
                    html += `</div>`;
                    
                    if (isDone && compTime) {
                        let gapTxt = calculateTimeGap(lastTime, compTime);
                        html += `<div style="margin-top:6px; font-size:12px; color:#03dac6; display:flex; gap:15px;">`;
                        html += `<span>✅ Done At: <b>${compTime}</b></span>`;
                        html += `<span class="history-badge-time">⏱️ ${gapTxt}</span>`;
                        html += `</div>`;
                        lastTime = compTime; // अगला गैप इस स्टेप के टाइम से निकलेगा
                    } else {
                        html += `<div style="margin-top:4px; font-size:11px; color:#666; font-style:italic;">Status: Not Completed yet</div>`;
                    }
                    html += `</div>`;
                }
            }
            html += '</div>';

            // 🌟 SECTION 3: TOPICS & SUBTOPICS HISTORY
            html += '<div class="history-card">';
            html += '<h3 style="color:#ffb86c; margin:0 0 15px 0; font-size:16px;">📚 Topics & Subtopics Audit Log</h3>';
            let topics = chapterData.topics || [];
            if (topics.length === 0) {
                html += '<p style="color:#666; font-size:12px; font-style:italic;">No topics found.</p>';
            } else {
                html += renderHistoryTopicsTree(topics, "");
            }
            html += '</div>';

            // 🌟 SECTION 4: STUDY SOURCES & SOLVED TIMELINE
            html += '<div class="history-card">';
            html += '<h3 style="color:#2196F3; margin:0 0 15px 0; font-size:16px;">🧱 Study Sources & Solved Questions Timeline</h3>';
            let sources = chapterData.practiceSources || [];
            if (sources.length === 0) {
                html += '<p style="color:#666; font-size:12px; font-style:italic;">No study sources found.</p>';
            } else {
                sources.forEach(src => {
                    html += `<div style="background:#121212; border:1px solid ${src.isDeleted ? '#ff5555' : '#333'}; padding:12px; border-radius:6px; margin-bottom:12px;">`;
                    html += `<div style="display:flex; justify-content:space-between; border-bottom:1px solid #222; padding-bottom:6px; margin-bottom:8px;">`;
                    html += `<strong style="color:#fff; font-size:15px;">📖 ${src.name} <span style="color:#2196F3; font-size:12px;">(${src.type || 'Normal'})</span> ${src.isDeleted ? '<span class="history-badge-del">Deleted Source</span>' : ''}</strong>`;
                    html += `<span style="color:#aaa; font-size:12px;">Total: ${src.total || 0} | Solved: <b style="color:#03dac6;">${src.solved || 0}</b></span>`;
                    html += `</div>`;

                    // डेली सॉल्व लॉग (Date & Time के साथ)
                    if (src.dailySolvedLog && Object.keys(src.dailySolvedLog).length > 0) {
                        html += `<div style="font-size:12px; color:#ccc; margin-bottom:8px;"><b>🕒 Solving Timeline:</b>`;
                        for (let timeKey in src.dailySolvedLog) {
                            html += `<div style="margin-left:10px; color:#aaa;">• Solved <b>${src.dailySolvedLog[timeKey]} Qs</b> on <span style="color:#ffb86c;">${timeKey}</span></div>`;
                        }
                        html += `</div>`;
                    }

                    // डिलीट हुए इंपॉर्टेंट क्वेश्चंस और पेजेज भी दिखाओ
                    let impQs = src.impQs || [];
                    if (impQs.length > 0) {
                        html += `<div style="font-size:11px; color:#888; margin-top:4px;">🔥 Important Qs: ` + impQs.map(q => `<span style="color:${q.isDeleted ? '#ff5555' : '#fff'};">${q.qNum}${q.isDeleted ? '(del)' : ''}</span>`).join(', ') + `</div>`;
                    }
                    html += `</div>`;
                });
            }
            html += '</div>';

            // 🌟 SECTION 5: REVISION & QUESTION RECALL ARCHIVES (साथ में डिलीटेड भी)
            html += '<div class="history-card">';
            html += '<h3 style="color:#4CAF50; margin:0 0 15px 0; font-size:16px;">🛡️ Question Recall & SRS Archives</h3>';
            let recallHist = chapterData.questionRecall?.history || [];
            let srsHist = chapterData.recallHistory || [];

            if (recallHist.length === 0 && srsHist.length === 0) {
                html += '<p style="color:#666; font-size:12px; font-style:italic;">No recall sessions or SRS revisions recorded yet.</p>';
            } else {
                // क्वेश्चन रिकॉल का इतिहास
                if (recallHist.length > 0) {
                    html += `<h4 style="color:#2196F3; font-size:14px; margin:0 0 8px 0;">⚡ Question Recall Sessions:</h4>`;
                    recallHist.forEach(rh => {
                        html += `<div style="background:#121212; border-left:3px solid ${rh.isDeleted ? '#ff5555' : '#2196F3'}; padding:10px; margin-bottom:8px; border-radius:4px;">`;
                        html += `<div style="display:flex; justify-content:space-between; font-size:12px; color:#ccc;">`;
                        html += `<span>🗓️ <b>${rh.timestamp || rh.date}</b> ${rh.isDeleted ? '<span class="history-badge-del">🗑️ Recalled but later Deleted</span>' : ''}</span>`;
                        html += `<span>Recalled: <b style="color:#03dac6;">${rh.recalledCount} items</b> | New Solved: <b>${rh.newQsCount}</b> (${rh.sourceName})</span>`;
                        html += `</div></div>`;
                    });
                }

                // SRS रिवीजन का इतिहास
                if (srsHist.length > 0) {
                    html += `<h4 style="color:#4CAF50; font-size:14px; margin:15px 0 8px 0;">🧠 Spaced Repetition (SRS) History:</h4>`;
                    srsHist.forEach(sh => {
                        html += `<div style="background:#121212; border-left:3px solid ${sh.isDeleted ? '#ff5555' : '#4CAF50'}; padding:10px; margin-bottom:8px; border-radius:4px;">`;
                        html += `<div style="display:flex; justify-content:space-between; font-size:12px; color:#ccc;">`;
                        html += `<span>🏆 <b>${sh.stageName}</b> ${sh.isDeleted ? '<span class="history-badge-del">🗑️ Deleted Record</span>' : ''}</span>`;
                        html += `<span>Date: ${sh.timestamp || sh.date} | <b style="color:#ffb86c;">Rating: ${sh.ratingText}</b></span>`;
                        html += `</div></div>`;
                    });
                }
            }
            html += '</div>';

            // 🌟 SECTION 6: NOTES & MISTAKES AUDIT
            html += '<div class="history-card">';
            html += '<h3 style="color:#ff5555; margin:0 0 15px 0; font-size:16px;">⚠️ Mistakes & Notes Audit Log</h3>';
            let errs = chapterData.errorLogList || [];
            let notes = chapterData.notesList || [];

            if (errs.length === 0 && notes.length === 0) {
                html += '<p style="color:#666; font-size:12px; font-style:italic;">No mistakes or notes recorded.</p>';
            } else {
                if (errs.length > 0) {
                    html += `<h4 style="color:#ff5555; font-size:13px; margin:0 0 6px 0;">Mistakes:</h4><ul>`;
                    errs.forEach(e => {
                        html += `<li style="color:${e.isDeleted ? '#888; text-decoration:line-through;' : '#fff'}; font-size:13px; margin-bottom:4px;">${e.text} ${e.isDeleted ? '<span class="history-badge-del">Deleted</span>' : ''} <span style="color:#666; font-size:11px;">(Created: ${e.createdAt || 'N/A'})</span></li>`;
                    });
                    html += `</ul>`;
                }
                if (notes.length > 0) {
                    html += `<h4 style="color:#03dac6; font-size:13px; margin:10px 0 6px 0;">Notes:</h4><ul>`;
                    notes.forEach(n => {
                        html += `<li style="color:${n.isDeleted ? '#888; text-decoration:line-through;' : '#fff'}; font-size:13px; margin-bottom:4px;">${n.text} ${n.isDeleted ? '<span class="history-badge-del">Deleted</span>' : ''} <span style="color:#666; font-size:11px;">(Created: ${n.createdAt || 'N/A'})</span></li>`;
                    });
                    html += `</ul>`;
                }
            }
            html += '</div>';
        }
    }

    container.innerHTML = html;
    container.tabIndex = -1;
    container.style.outline = 'none';
    container.focus();
}

// ==========================================
// 2. RECURSIVE TREE FOR TOPICS HISTORY (Read-Only)
// ==========================================
function renderHistoryTopicsTree(topics, prefix) {
    let html = '';
    let depth = prefix === "" ? 0 : prefix.split('.').length;
    let count = 0;

    for (let i = 0; i < topics.length; i++) {
        let t = topics[i];
        count++;
        let currentNumber = prefix === "" ? count.toString() : prefix + "." + count;
        let isDel = t.isDeleted;

        html += `<div style="background:#121212; border:1px solid ${isDel ? '#ff5555' : '#333'}; padding:8px 12px; border-radius:4px; margin-bottom:6px; margin-left:${depth * 20}px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
        html += `<span style="color:${isDel ? '#ff8888' : (t.isDone ? '#4CAF50' : '#fff')}; font-size:14px; font-weight:bold;">${currentNumber}. ${t.title} ${isDel ? '<span class="history-badge-del">Deleted</span>' : ''}</span>`;
        html += `<span style="color:#888; font-size:11px;">Born: ${t.createdAt || 'N/A'} ${t.completedAt ? `| ✅ Done: ${t.completedAt}` : ''}</span>`;
        html += `</div>`;

        if (t.children && t.children.length > 0) {
            html += '<div style="margin-top:6px;">' + renderHistoryTopicsTree(t.children, currentNumber) + '</div>';
        }
        html += `</div>`;
    }
    return html;
}