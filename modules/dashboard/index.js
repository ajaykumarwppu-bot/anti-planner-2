// ==========================================
// 1. DASHBOARD - INDEX.JS (Main Controller)
// ==========================================

const DashboardIndex = (function() {
    const init = () => {
        const mainContainer = document.getElementById('view-dashboard');
        if (!mainContainer) {
            console.error("Dashboard container not found!");
            return;
        }
        
        // स्क्रीन को 2 हिस्सों में बांटना: 
        // 1. Routine (ऊपर) - अभी खाली रहेगा
        // 2. Cards (नीचे) - यहाँ cards.js अपना डेटा डालेगा
        mainContainer.innerHTML = `
            <div id="dashboard-routine-container" style="margin-bottom: 30px;">
                <!-- यहाँ हमारा नया Snake Routine फीचर आएगा (routine.js) -->
            </div>
            
            <div id="dashboard-cards-container">
                <!-- यहाँ सारे ट्रैकर्स के कार्ड्स आएंगे (cards.js) -->
            </div>
        `;

        // Cards वाले मॉड्यूल को लोड करना
        if (typeof DashboardCards !== 'undefined') {
            DashboardCards.init();
        } else {
            console.warn("cards.js is not loaded yet!");
        }
    };

    return { init };
})();

// Auto-boot when page loads
document.addEventListener('DOMContentLoaded', () => {
    DashboardIndex.init();
});