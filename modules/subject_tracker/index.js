// ==========================================
// Subject Tracker - Index (Controller & Navigation) - WITH HISTORY MODE SWITCH
// ==========================================

// 🌟 नया स्टेट: यह ट्रैक करेगा कि हम अभी हिस्ट्री मोड (Read-Only) में हैं या नॉर्मल मोड में
let isHistoryMode = false;

// 🌟 स्मार्ट रेंडर ट्रिगर: यह तय करता है कि नॉर्मल स्क्रीन दिखानी है या हिस्ट्री स्क्रीन
function triggerRender() {
    if (isHistoryMode && typeof renderSubjectHistory === 'function') {
        renderSubjectHistory(); // अगर हिस्ट्री मोड ON है, तो history.js की स्क्रीन दिखाओ
    } else if (typeof renderStudyPlanner === 'function') {
        renderStudyPlanner(); // वरना नॉर्मल ui.js की स्क्रीन दिखाओ
    }
}

// ==========================================
// 🏛️ HISTORY MODULE CONTROLS (नए फंक्शंस)
// ==========================================
function openSubjectHistoryModule() {
    isHistoryMode = true; // हिस्ट्री स्विच को ON करो
    currentSubjectId = null; // किसी भी खुले हुए सब्जेक्ट से बाहर आओ
    currentChapterId = null; // किसी भी खुले हुए चैप्टर से बाहर आओ
    triggerRender();
}

function closeSubjectHistoryModule() {
    isHistoryMode = false; // हिस्ट्री स्विच को OFF (नॉर्मल मोड) करो
    currentSubjectId = null;
    currentChapterId = null;
    triggerRender();
}

// ==========================================
// 1. NAVIGATION FUNCTIONS
// ==========================================
function openSubject(id) { 
    currentSubjectId = id; 
    triggerRender(); 
}

function goBackToSubjects() { 
    currentSubjectId = null; 
    currentChapterId = null; 
    triggerRender(); 
}

function openChapter(subId, chapId) { 
    currentChapterId = chapId; 
    triggerRender(); 
}

function goBackToChapters() { 
    currentChapterId = null; 
    triggerRender(); 
}

// ==========================================
// 2. UI TOGGLE FUNCTIONS
// ==========================================
function toggleMenu(id, event) { 
    if(event) event.stopPropagation(); 
    expandedMenus[id] = !expandedMenus[id]; 
    triggerRender(); 
}

// ==========================================
// 3. GLOBAL EVENT LISTENERS
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    // Start the app when loaded
    triggerRender();
});

// Close all pop-up menus when clicking anywhere outside
document.addEventListener("click", function() {
    let keys = Object.keys(expandedMenus);
    let needsUpdate = false;
    for(let i = 0; i < keys.length; i++) {
        if(expandedMenus[keys[i]] === true) {
            expandedMenus[keys[i]] = false;
            needsUpdate = true;
        }
    }
    if(needsUpdate) {
        triggerRender();
    }
});