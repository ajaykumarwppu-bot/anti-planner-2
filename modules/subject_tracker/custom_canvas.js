// ==========================================
// Sub-Feature 6: Custom Canvas Module
// Handles Custom Canvas Zone & External Canvas Links
// ==========================================

// 1. UI RENDER HOOK (यह फंक्शन ui.js कॉल करेगा)
function renderCustomCanvasModule(chapterData) {
    let html = '<div style="margin-bottom:40px; background:#1e1e1e; padding:20px; border-radius:8px; border:2px dashed #bb86fc;">';
    html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">';
    html += '<h3 style="color:#bb86fc; margin:0;">🎨 Custom Canvas Zone</h3>';
    
    // Add Canvas Button
    html += '<button onclick="openAppModal(\'add-custom-canvas\', null, \'New Canvas\', \'Enter Canvas Name\')" style="background:#bb86fc; color:#000; font-weight:bold; border:none; padding:8px 12px; border-radius:4px; cursor:pointer; font-size:13px;">+ Add Custom Canvas</button>';
    html += '</div>';

    html += '<div style="display:flex; gap:15px; flex-wrap:wrap;">';
    
    let customC = chapterData.customCanvases || [];
    if(customC.length === 0) {
        html += '<p style="color:#888; font-style:italic; font-size:13px; margin:0;">No custom canvases created yet.</p>';
    } else {
        for(let cc=0; cc<customC.length; cc++) {
            html += '<div class="hover-card-effect" style="background:#121212; border:1px solid #555; padding:10px 15px; border-radius:8px; display:flex; align-items:center; gap:15px;">';
            
            // External Call to FreeCanvasManager
            html += '<button onclick="FreeCanvasManager.openCanvas(\'canvas_custom_' + customC[cc].id + '\', \'' + eq(customC[cc].name) + '\')" style="background:none; border:none; color:#fff; cursor:pointer; font-size:15px; font-weight:bold;">🎨 ' + customC[cc].name + '</button>';
            
            // Delete Button
            html += '<button onclick="openConfirmModal(\'Delete this Canvas?\', \'delete-custom-canvas\', \'' + customC[cc].id + '\')" style="background:none; border:none; color:#ff5555; cursor:pointer; font-size:16px;">✖</button>';
            html += '</div>';
        }
    }
    
    html += '</div></div>';
    return html;
}

// ==========================================
// 2. MODAL HOOKS (ui.js से डेटा जोड़ने/हटाने के लिए)
// ==========================================
function addCustomCanvas(chap, canvasName) {
    if(!chap.customCanvases) chap.customCanvases = [];
    chap.customCanvases.push({ id: generateId(), name: canvasName });
}

function deleteCustomCanvas(chap, targetId) {
    if(chap.customCanvases) {
        chap.customCanvases = chap.customCanvases.filter(c => c.id !== targetId);
    }
}