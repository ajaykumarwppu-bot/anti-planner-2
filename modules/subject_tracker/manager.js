// ==========================================
// Subject Tracker - Manager (Data & Logic) - ULTRA LIGHTWEIGHT & FAST
// ==========================================

// Global State Variables
let currentSubjectId = null;
let currentChapterId = null; 
let expandedMenus = {}; 

// ==========================================
// 🌟 TIMESTAMPS HELPER (SMART GATEKEEPER ENGINE)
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

// Utility Functions
function generateId() { return 'id_' + Date.now() + '_' + Math.floor(Math.random() * 10000); }
function eq(str) { return str ? str.replace(/'/g, "\\'").replace(/"/g, '&quot;') : ''; }

function getSystemDateString() { 
    let d = new Date(); 
    return formatDateObj(d); 
}

function formatDateObj(dateObj) {
    let y = dateObj.getFullYear(); 
    let m = (dateObj.getMonth() + 1).toString(); 
    let d = dateObj.getDate().toString();
    if(m.length < 2) m = '0' + m; 
    if(d.length < 2) d = '0' + d;
    return y + '-' + m + '-' + d;
}

function calculateFutureDate(daysGap) { 
    let d = new Date(); 
    d.setDate(d.getDate() + daysGap); 
    return formatDateObj(d); 
}

function getDaysLeftText(targetDateStr) {
    if(!targetDateStr) return 'Not Scheduled';
    let targetDate = new Date(targetDateStr); 
    let today = new Date();
    targetDate.setHours(0,0,0,0); 
    today.setHours(0,0,0,0);
    let timeDiff = targetDate.getTime() - today.getTime();
    let diffDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
    if(diffDays === 0) return 'Due Today';
    if(diffDays < 0) return Math.abs(diffDays) + ' Days Overdue';
    return diffDays + ' Days Left';
}

function getStageName(num) {
    let names = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
    if(num <= 10) return names[num-1] + ' Recall';
    return num + 'th Recall';
}

// ==========================================
// ⚡ SUPER-FAST DATA ENGINE (बिना भारी लूप के)
// ==========================================
function fetchData() {
    let data = Storage.load('planner_data'); 
    if(!data) data = { studyPlanner: [] };
    if(!data.studyPlanner) data.studyPlanner = [];
    
    // सिर्फ बेसिक चेक ताकि ऐप कभी क्रैश न हो, कोई भारी लूप नहीं!
    for(let i = 0; i < data.studyPlanner.length; i++) {
        let sub = data.studyPlanner[i];
        if(!sub.chapters) sub.chapters = [];
        
        for(let j = 0; j < sub.chapters.length; j++) {
            let c = sub.chapters[j];
            if(!c.topics) c.topics = [];
            if(!c.practiceSources) c.practiceSources = [];
            if(!c.roadmapCompletion) c.roadmapCompletion = []; 
            if(!c.roadmapMastery) c.roadmapMastery = [];        
            if(c.isMasteryUnlocked === undefined) c.isMasteryUnlocked = false;
            if(!c.errorLogList) c.errorLogList = [];
            if(!c.notesList) c.notesList = [];
            if(!c.recallSteps) c.recallSteps = [];
            if(!c.recallSchedules) c.recallSchedules = {};
            if(!c.recallHistory) c.recallHistory = []; 
            if(!c.currentRecallStage) c.currentRecallStage = 1;
            if(!c.status) c.status = 'Not Started';
            if(!c.priority) c.priority = 'Medium';
            if(!c.customCanvases) c.customCanvases = []; 
            if(!c.questionRecall) c.questionRecall = { isActive: false, gapDays: 7, currentStage: 1, schedules: {}, history: [] };
        }
    }
    return data;
}

function saveData(data) { 
    Storage.save('planner_data', data); 
}

// Data Fetching Helpers
function getSubjectById(arr, id) { 
    if(!arr) return null; 
    for(let i=0; i<arr.length; i++) if(arr[i].id === id) return arr[i]; 
    return null; 
}

function getChapterById(subject, id) { 
    if(!subject || !subject.chapters) return null; 
    for(let i=0; i<subject.chapters.length; i++) if(subject.chapters[i].id === id) return subject.chapters[i]; 
    return null; 
}

// ==========================================
// 🌟 META UPDATERS WITH HISTORY LOGGING
// ==========================================
function updateChapterMeta(field, value) { 
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId); 
    if(chap) { 
        let oldVal = chap[field];
        
        if (oldVal !== value) {
            if (!chap.dateHistory) chap.dateHistory = [];
            
            let logType = field === 'status' ? 'Status Changed' : 'Priority Changed';
            chap.dateHistory.push({
                type: logType,
                oldVal: oldVal || 'None',
                newVal: value,
                updatedAt: getNowTimestamp()
            });
            
            chap[field] = value; 
            
            if (field === 'status' && value === 'Completed') {
                chap.completedAt = getNowTimestamp();
            } else if (field === 'status' && value !== 'Completed') {
                chap.completedAt = null;
            }
        }
        
        if(field === 'status' && value === 'Completed' && !chap.recallSchedules[1]) {
            chap.recallSchedules[1] = { dateStr: getSystemDateString(), isCompleted: false }; 
            chap.currentRecallStage = 1;
        }
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    } 
}

function setSubjectColor(id, color) { 
    let data = fetchData(); 
    let sub = getSubjectById(data.studyPlanner, id); 
    if(sub) { sub.color = color; saveData(data); if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); } 
}

function setChapterColor(id, color) { 
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), id); 
    if(chap) { chap.color = color; saveData(data); if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); } 
}