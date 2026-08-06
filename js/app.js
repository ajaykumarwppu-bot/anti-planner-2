// ==========================================
// JS/app.js - Main Application & Router
// ==========================================

let previousTab = 'dashboard';
let previousTitle = 'Dashboard';

function updateDate() {
    const dateElement = document.getElementById("current-date");
    if(dateElement) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateElement.innerText = new Date().toLocaleDateString('en-US', options);
    }
}

function switchTab(tabId, title) {
    previousTab = tabId;
    previousTitle = title;

    const titleEl = document.getElementById("page-title");
    if(titleEl) titleEl.innerText = title;

    document.querySelectorAll(".view-section").forEach(view => view.style.display = "none");
    const targetView = document.getElementById("view-" + tabId);
    if(targetView) targetView.style.display = "block";

    document.querySelectorAll(".nav-links li").forEach(link => link.classList.remove("active"));
    const activeLink = document.getElementById("nav-" + tabId);
    if(activeLink) activeLink.classList.add("active");

    // अगर फ्री कैनवास है, तो उसका अपना मैनेजर कॉल होगा
    if (tabId === 'canvas' && typeof FreeCanvasManager !== 'undefined') {
        FreeCanvasManager.render();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateDate();
});

// 🌟 मोबाइल में साइडबार खोलने/बंद करने का लॉजिक
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.classList.toggle('active');
}

// साइडबार से कोई टैब चुनने पर मोबाइल में साइडबार अपने आप बंद हो जाए
document.querySelectorAll('.nav-links li').forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) sidebar.classList.remove('active');
        }
    });
});

// ==========================================
// 🚀 MAIN INITIALIZATION (App Starts Here)
// ==========================================
window.onload = async function() {
    // 1. सबसे पहले डेटाबेस को स्टार्ट होने दें
    await Storage.init();

    // 2. MAGIC AUTO-RECOVERY (अब लूप नहीं बनेगा)
    let oldDataExists = localStorage.getItem("app_tasks") || localStorage.getItem("planner_data");
    let migrationDone = localStorage.getItem("migration_done"); // ताला (Lock)

    // अगर पुराना डेटा है और माइग्रेशन अभी तक नहीं हुआ है
    if (oldDataExists && !migrationDone) {
        console.log("पुराना डेटा मिल गया! उसे नए डेटाबेस में ला रहे हैं...");
        
        for (let i = 0; i < localStorage.length; i++) {
            let key = localStorage.key(i);
            if (key === "migration_done") continue; // लॉक को इग्नोर करें
            
            let val = localStorage.getItem(key);
            try { 
                val = JSON.parse(val); 
            } catch(e) {
                // अगर प्लेन टेक्स्ट है, तो वैसे ही रहने दो
            }
            Storage.save(key, val);
        }
        
        // 🌟 लॉक लगा दिया: अगली बार पेज खुलने पर यह माइग्रेशन दोबारा नहीं चलेगा
        localStorage.setItem("migration_done", "true");
        
        // डेटाबेस को बैकग्राउंड में सेव होने के लिए 1 सेकंड का टाइम देते हैं
        setTimeout(() => {
            alert("🎉 बधाई हो! आपका सारा पुराना डेटा सफलतापूर्वक नए अनलिमिटेड सिस्टम में आ गया है!");
            location.reload(); // अब रिफ्रेश होगा
        }, 1000);
        
        return; // ताकि नीचे का कोड अभी रन न हो
    }

    // 3. UI और डैशबोर्ड लोड करें (डेटा रिकवर होने के बाद)
    if (typeof DashboardCards !== 'undefined') {
        DashboardCards.init();
    }
};