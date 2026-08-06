// ==========================================
// Sub-Feature 3: Topic Breakdown Module - WITH SMART GATEKEEPER & SOFT DELETE
// Handles Topics Tree, Sub-topics, Tags, Completion & Collapsible UI
// ==========================================

// कोलैप्स (Collapse) स्टेट को सेव रखने के लिए एक ग्लोबल वेरिएबल
let collapsedTopics = {};

function toggleTopicCollapse(id) {
    collapsedTopics[id] = collapsedTopics[id] === undefined ? false : !collapsedTopics[id];
    if (typeof renderStudyPlanner === 'function') renderStudyPlanner();
}

// 1. UI RENDER HOOK (यह फंक्शन ui.js कॉल करेगा)
function renderTopicModule(chapterData) {
    let html = '';
    
    // --- NEW HOVER EFFECT (Neon Glow, No Background Change) ---
    html += '<style>';
    html += '.topic-row { transition: all 0.3s ease; position: relative; z-index: 2; }';
    // बैकग्राउंड चेंज नहीं होगा, सिर्फ बाहर एक पर्पल ग्लो और बॉर्डर आएगा
    html += '.topic-row:hover { transform: translateY(-2px); box-shadow: 0 0 15px 2px rgba(139,92,246,0.6); border-color: #a78bfa !important; }';
    html += '</style>';

    html += '<div style="margin-bottom: 15px; display:flex; justify-content:space-between; align-items:center;">';
    html += '<h3 style="color:#fff; margin:0;">Topics Breakdown</h3>';
    
    html += '<div style="display:flex; gap:10px;">';
    if(typeof generateAutoCanvas === 'function') {
        html += '<button onclick="generateAutoCanvas(\''+currentSubjectId+'\', \''+chapterData.id+'\')" style="padding: 8px 15px; background:#2a2a2a; color:#03dac6; border:1px solid #03dac6; border-radius:5px; cursor:pointer; font-weight:bold; transition:0.2s;" onmouseover="this.style.background=\'#03dac6\'; this.style.color=\'#000\'" onmouseout="this.style.background=\'#2a2a2a\'; this.style.color=\'#03dac6\'">🧠 Auto-Mind Map</button>';
    }
    html += '<button onclick="openAppModal(\'add-topic\', null, \'Add Main Topic\', \'Topic Name\')" style="padding: 8px 15px; background:#03dac6; color:#000; font-weight:bold; border:none; border-radius:5px; cursor:pointer;">+ Add Main Topic</button>';
    html += '</div></div>';
    
    html += '<div style="background:#1e1e1e; padding:15px; border-radius:8px; border:1px solid #333; min-height:200px; margin-bottom:25px; position: relative; overflow:hidden;">';
    
    // 🌟 एक्टिव (बिना डिलीट हुए) टॉपिक्स चेक करो
    let activeTopics = chapterData.topics ? chapterData.topics.filter(t => !t.isDeleted) : [];
    
    if (activeTopics.length === 0) {
        html += '<p style="color:#888; font-style:italic; text-align:center;">No topics added.</p>';
    } else {
        html += renderTopicsTree(chapterData.topics, "");
    }
    html += '</div>';

    return html;
}

// ==========================================
// 2. RECURSIVE TREE RENDERER (Continuous Lines & Smart Numbering)
// ==========================================
function renderTopicsTree(topics, prefix) {
    let html = '';
    
    // ट्री की गहराई (Depth)
    let depth = prefix === "" ? 0 : prefix.split('.').length;

    // माइंड मैप वाले कलर्स
    const treeColors = ['#3B82F6', '#8B5CF6', '#EC4899', '#A16207', '#6B7280'];
    
    let myLineColor = treeColors[Math.min(depth, 4)];
    let childLineColor = treeColors[Math.min(depth + 1, 4)]; 

    let activeCount = 0; // 🌟 सिर्फ एक्टिव टॉपिक्स की सही नंबरिंग के लिए काउंटर

    for (let i = 0; i < topics.length; i++) {
        let t = topics[i];
        
        // 🌟 SOFT DELETE FILTER: अगर टॉपिक डिलीट हो चुका है, तो नॉर्मल UI में मत दिखाओ
        if (t.isDeleted) continue;
        
        activeCount++;
        let currentNumber = prefix === "" ? activeCount.toString() : prefix + "." + activeCount;
        let isMainTopic = (depth === 0);
        
        let bgColor = t.color && t.color !== 'transparent' ? t.color : '#121212';
        let txtStyle = t.isDone ? 'text-decoration:line-through; color:#888;' : 'color:#fff;';
        
        let tagHtml = '';
        if (t.tag === 'Very Important') tagHtml = '<span style="background:#ff5555; color:#fff; font-size:10px; padding:2px 5px; border-radius:3px; margin-left:10px;">🔥 Very Imp</span>';
        if (t.tag === 'Medium Important') tagHtml = '<span style="background:#ffb86c; color:#000; font-size:10px; padding:2px 5px; border-radius:3px; margin-left:10px;">⭐ Med Imp</span>';

        html += '<div style="margin-bottom:10px; position:relative;">';
        
        if (!isMainTopic) {
            html += '<div style="position:absolute; left:-20px; top:22px; width:20px; height:2px; background:'+myLineColor+'; z-index:1;"></div>';
        }

        // --- Topic Main Row ---
        html += '<div class="topic-row" style="display:flex; align-items:center; gap:10px; background:' + bgColor + '; padding:10px; border-radius:5px; border:1px solid #333;">';
        
        let isCollapsed = collapsedTopics[t.id] !== undefined ? collapsedTopics[t.id] : true; 
        
        // 🌟 सिर्फ उन्हीं बच्चों के लिए ऐरो दिखाओ जो डिलीट नहीं हुए हैं
        let activeChildren = t.children ? t.children.filter(c => !c.isDeleted) : [];
        if (isMainTopic && activeChildren.length > 0) {
            let caret = isCollapsed ? '▶' : '▼';
            html += '<button onclick="toggleTopicCollapse(\'' + t.id + '\')" style="background:#2a2a2a; border:1px solid #444; color:#03dac6; cursor:pointer; font-size:10px; padding:3px 6px; border-radius:4px;">' + caret + '</button>';
        } else if (isMainTopic) {
            html += '<span style="width:22px; display:inline-block;"></span>'; 
        }

        html += '<span style="flex:1; font-size:15px; font-weight:bold; ' + txtStyle + '">' + currentNumber + '. ' + t.title + tagHtml + '</span>';
        html += '<button onclick="toggleTopicDone(\'' + t.id + '\')" style="background:none; border:none; cursor:pointer; font-size:22px; padding:0; line-height:1;">' + (t.isDone ? '✅' : '⬛') + '</button>';
        html += '<button onclick="toggleMenu(\'' + t.id + '\', event)" style="background:none; border:none; color:#aaa; cursor:pointer; font-size:22px; font-weight:bold; padding:0 5px;">⋮</button>';
        html += '</div>';

        // --- Context Menu (3-dots) ---
        let menuDisplay = expandedMenus[t.id] ? 'flex' : 'none';
        html += '<div onclick="event.stopPropagation()" style="display:' + menuDisplay + '; position:absolute; right:45px; top:8px; background:#2a2a2a; padding:8px; border-radius:5px; border:1px solid #555; gap:8px; flex-direction:row; align-items:center; z-index:100; box-shadow: 0 4px 10px rgba(0,0,0,0.5); width:max-content;">';
        html += '<button onclick="openAppModal(\'add-subtopic\', \'' + t.id + '\', \'Add Subtopic\', \'Subtopic name\')" style="background:#333; color:#fff; border:none; padding:5px 10px; border-radius:3px; cursor:pointer; font-size:12px;">+ Subtopic</button>';
        html += '<button onclick="openAppModal(\'edit-topic\', \'' + t.id + '\', \'Edit Topic\', \'New Name\', \'' + eq(t.title) + '\')" style="background:#333; color:#fff; border:none; padding:5px 10px; border-radius:3px; cursor:pointer; font-size:12px;">✏️ Edit</button>';
        html += '<button onclick="openConfirmModal(\'Delete this topic & subtopics?\', \'delete-topic\', \'' + t.id + '\')" style="background:#333; color:#ff5555; border:none; padding:5px 10px; border-radius:3px; cursor:pointer; font-size:12px;">🗑️ Del</button>';
        html += '<select onchange="setTopicTag(\'' + t.id + '\', this.value)" style="background:#121212; color:#fff; border:1px solid #555; padding:4px; border-radius:3px; font-size:12px;"><option value="None" ' + (t.tag==='None'?'selected':'') + '>- No Tag -</option><option value="Medium Important" ' + (t.tag==='Medium Important'?'selected':'') + '>⭐ Medium Imp</option><option value="Very Important" ' + (t.tag==='Very Important'?'selected':'') + '>🔥 Very Imp</option></select>';
        html += '<input type="color" onchange="setTopicColor(\'' + t.id + '\', this.value)" value="' + (t.color==='transparent'?'#121212':t.color) + '" style="background:none; border:none; cursor:pointer; width:25px; height:25px; padding:0;">';
        html += '</div>';

        // --- सब-टॉपिक्स का कंटेनर ---
        if (activeChildren.length > 0) {
            let showChildren = isMainTopic ? !isCollapsed : true; 
            
            if (showChildren) {
                html += '<div style="margin-left: 22px; padding-left: 20px; border-left: 2px solid '+childLineColor+'; position: relative;">';
                html += '<div style="height: 5px;"></div>';
                html += renderTopicsTree(t.children, currentNumber);
                html += '</div>';
            }
        }
        
        html += '</div>';
    }
    return html;
}

// ==========================================
// 3. INTERACTIVE LOGIC & HELPERS (WITH TIMESTAMP LOGGING)
// ==========================================

function findTopic(topics, id) { 
    if(!topics) return null; 
    for (let i = 0; i < topics.length; i++) { 
        if (topics[i].id === id) return topics[i]; 
        if (topics[i].children && topics[i].children.length > 0) { 
            let f = findTopic(topics[i].children, id); 
            if (f) return f; 
        } 
    } 
    return null; 
}

// 🌟 SOFT DELETE HELPER: टॉपिक और उसके अंदर के सभी बच्चों पर डिलीट का ठप्पा लगाओ
function softDeleteNodeAndChildren(node) {
    node.isDeleted = true;
    node.deletedAt = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    if (node.children && node.children.length > 0) {
        for (let i = 0; i < node.children.length; i++) {
            softDeleteNodeAndChildren(node.children[i]);
        }
    }
}

function deleteTopicRecursive(topics, id) { 
    if(!topics) return false; 
    for (let i = 0; i < topics.length; i++) { 
        if (topics[i].id === id) { 
            // 🌟 हमेशा के लिए मिटाने की जगह Soft Delete करो
            softDeleteNodeAndChildren(topics[i]);
            return true; 
        } 
        if (topics[i].children && topics[i].children.length > 0) { 
            let d = deleteTopicRecursive(topics[i].children, id); 
            if (d) return true; 
        } 
    } 
    return false; 
}

function setTopicDoneRecursive(node, state) { 
    if(!node) return; 
    node.isDone = state; 
    // 🌟 COMPLETED TIMESTAMP ADDED
    node.completedAt = state ? (typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString()) : null;
    if (node.children && node.children.length > 0) { 
        for (let i = 0; i < node.children.length; i++) { 
            setTopicDoneRecursive(node.children[i], state); 
        } 
    } 
}

function toggleTopicDone(id) { 
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId); 
    let topic = findTopic(chap.topics, id); 
    if(topic) { 
        setTopicDoneRecursive(topic, !topic.isDone); 
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    } 
}

function setTopicTag(id, tagValue) { 
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId); 
    let topic = findTopic(chap.topics, id); 
    if(topic) { 
        topic.tag = tagValue; 
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    } 
}

function setTopicColor(id, colorValue) { 
    let data = fetchData(); 
    let chap = getChapterById(getSubjectById(data.studyPlanner, currentSubjectId), currentChapterId); 
    let topic = findTopic(chap.topics, id); 
    if(topic) { 
        topic.color = colorValue; 
        saveData(data); 
        if(typeof renderStudyPlanner === 'function') renderStudyPlanner(); 
    } 
}

// ==========================================
// 4. MODAL HOOKS (WITH CREATION TIMESTAMPS)
// ==========================================
function addTopicModuleItem(chap, action, targetId, val1) {
    let nowStr = typeof getNowTimestamp === 'function' ? getNowTimestamp() : new Date().toLocaleString();
    
    if (action === 'add-topic') {
        chap.topics.push({ 
            id: generateId(), 
            title: val1, 
            isDone: false, 
            tag: 'None', 
            color: 'transparent', 
            children: [],
            // 🌟 TIMESTAMPS & SOFT DELETE FLAGS
            createdAt: nowStr,
            completedAt: null,
            isDeleted: false,
            deletedAt: null
        });
    } else if (action === 'add-subtopic') {
        let pt = findTopic(chap.topics, targetId); 
        if(pt) { 
            pt.children.push({ 
                id: generateId(), 
                title: val1, 
                isDone: false, 
                tag: 'None', 
                color: 'transparent', 
                children: [],
                // 🌟 TIMESTAMPS & SOFT DELETE FLAGS
                createdAt: nowStr,
                completedAt: null,
                isDeleted: false,
                deletedAt: null
            }); 
            expandedMenus[targetId] = false; 
            collapsedTopics[targetId] = false; 
        }
    } else if (action === 'edit-topic') {
        let t2 = findTopic(chap.topics, targetId); 
        if(t2) { 
            t2.title = val1; 
            expandedMenus[targetId] = false; 
        }
    }
}

function deleteTopicModuleItem(chap, targetId) {
    deleteTopicRecursive(chap.topics, targetId);
}