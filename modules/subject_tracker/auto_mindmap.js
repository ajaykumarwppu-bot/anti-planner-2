// ==========================================
// Sub-Feature 7: Auto Mind-Map Module
// Handles Node & Edge generation for Free Canvas (Balanced Oval Rings, Smart Size, Advanced Staggering & Smart Lock)
// ==========================================

// =========================================================================
// UNIVERSAL 360-RADIAL ENGINE 
// =========================================================================
function generateRadialLayout(rootTitle, items, isNested, centerCoord, canvasKey) {
    let nodes = [];
    let edges = [];
    const cx = centerCoord || 4800;
    const cy = centerCoord || 4800;

    // 1. पुरानी साइज़ याद रखने का सिस्टम (Size Preservation)
    let existingNodes = Storage.load(canvasKey + '_nodes') || [];
    let sizeMap = {};
    existingNodes.forEach(n => {
        sizeMap[n.id] = { w: n.w, h: n.h };
    });

    let rootW = sizeMap['n_root'] ? sizeMap['n_root'].w : 220;
    let rootH = sizeMap['n_root'] ? sizeMap['n_root'].h : 60;
    nodes.push({ id: 'n_root', text: rootTitle, x: cx, y: cy, w: rootW, h: rootH, color: '#bb86fc' });

    if (!items || items.length === 0) return { nodes, edges };

    function getNodeColor(item) {
        if (item.tag === 'Very Important') return '#ff5555';
        if (item.tag === 'Medium Important') return '#ffb86c';
        if (item.isDone) return '#4CAF50';
        if (item.color && item.color !== 'transparent') return item.color;
        return '#1e1e1e';
    }

    // 2. ऑटो-साइज (Auto-Size) और स्ट्रक्चरल वजन (Weight)
    function prepareData(itemList, prefix) {
        let totalWeight = 0;
        for (let i = 0; i < itemList.length; i++) {
            let item = itemList[i];
            item.displayNum = prefix === "" ? (i + 1).toString() : prefix + "." + (i + 1);
            
            let nId = 'n_' + item.id;
            let fullText = item.displayNum + '. ' + item.title;
            
            let calculatedWidth = Math.max(180, Math.min(350, (fullText.length * 7.5) + 30));
            
            let nW = sizeMap[nId] ? sizeMap[nId].w : calculatedWidth;
            let nH = sizeMap[nId] ? sizeMap[nId].h : 50;
            
            item.autoW = nW;
            item.autoH = nH;

            if (isNested && item.children && item.children.length > 0) {
                item.weight = prepareData(item.children, item.displayNum);
            } else {
                item.weight = 1; 
            }
            totalWeight += item.weight;
        }
        return totalWeight;
    }

    let totalTreeWeight = prepareData(items, "");

    // बहुत ही सॉफ्ट फैलाव (Soft Scaling)। 
    let scaleFactor = Math.min(1.8, Math.max(1, 1 + (totalTreeWeight / 40))); 

    // 3. पोलर लेआउट बिल्डर (Staggered Oval Rings)
    function buildPolarBranch(itemList, depth, startAngle, endAngle, parentId) {
        let currentAngle = startAngle;
        let branchTotalWeight = itemList.reduce((sum, item) => sum + item.weight, 0);

        // कलर्स (Level 1 से Level 5)
        const edgeColors = ['#3B82F6', '#8B5CF6', '#EC4899', '#A16207', '#6B7280'];
        let currentEdgeColor = edgeColors[Math.min(depth - 1, 4)]; 

        for (let i = 0; i < itemList.length; i++) {
            let item = itemList[i];
            let nodeId = 'n_' + item.id;
            
            let angleSlice = (item.weight / branchTotalWeight) * (endAngle - startAngle);
            let itemStartAngle = currentAngle;
            let itemEndAngle = currentAngle + angleSlice;
            let midAngle = (itemStartAngle + itemEndAngle) / 2;

            // --- ADVANCED STAGGERING (CASCADE) RULE ---
            // कार्ड्स को 0, 1, 2 के पैटर्न में सीढ़ीनुमा (Staircase) सेट करना
            let cascadeStep = i % 3; 
            let cascadeX = cascadeStep * 90; 
            let cascadeY = cascadeStep * 65; 

            let finalRx = (depth * 400 * scaleFactor) + cascadeX; 
            let finalRy = (depth * 250 * scaleFactor) + cascadeY; 

            let xPos = cx + finalRx * Math.cos(midAngle);
            let yPos = cy + finalRy * Math.sin(midAngle);

            nodes.push({
                id: nodeId,
                text: item.displayNum + '. ' + item.title,
                x: xPos, 
                y: yPos,
                w: item.autoW,  
                h: item.autoH,   
                color: getNodeColor(item)
            });

            // साइड कनेक्शंस (Edges)
            let deg = (midAngle * 180) / Math.PI;
            let normDeg = (deg % 360 + 360) % 360; 
            
            let fSide = 'e', tSide = 'w';
            if (normDeg >= 45 && normDeg < 135) { fSide = 's'; tSide = 'n'; }       
            else if (normDeg >= 135 && normDeg < 225) { fSide = 'w'; tSide = 'e'; } 
            else if (normDeg >= 225 && normDeg < 315) { fSide = 'n'; tSide = 's'; } 

            if (parentId) {
                edges.push({
                    id: 'e_' + parentId + '_' + nodeId,
                    fromNode: parentId,
                    fromSide: fSide,
                    toNode: nodeId,
                    toSide: tSide,
                    text: '',
                    color: currentEdgeColor, 
                    direction: 'forward'
                });
            }

            if (isNested && item.children && item.children.length > 0) {
                buildPolarBranch(item.children, depth + 1, itemStartAngle, itemEndAngle, nodeId);
            }

            currentAngle += angleSlice; 
        }
    }

    buildPolarBranch(items, 1, 0, 2 * Math.PI, 'n_root');

    return { nodes, edges };
}

// =========================================================================
// HELPER: ट्रैकर में मौजूद टोटल टॉपिक्स/सब-टॉपिक्स गिनने का फंक्शन (Smart Lock के लिए)
// =========================================================================
function getTrackerItemCount(items) {
    let count = 0;
    if (!items) return 0;
    for (let i = 0; i < items.length; i++) {
        count++; // खुद को गिना
        if (items[i].children && items[i].children.length > 0) {
            count += getTrackerItemCount(items[i].children); // बच्चों को भी गिना (Recursion)
        }
    }
    return count;
}

// ==========================================
// 1. CHAPTER LEVEL MIND-MAP (With Smart Lock)
// ==========================================
function generateAutoCanvas(subId, chapId) {
    let data = fetchData();
    let chap = getChapterById(getSubjectById(data.studyPlanner, subId), chapId);
    if (!chap) return;

    let canvasKey = 'canvas_auto_' + chapId;
    
    // 1. चेक करें कि अभी ट्रैकर में टोटल कितने टॉपिक्स हैं और पिछली बार कितने थे
    let currentItemCount = getTrackerItemCount(chap.topics);
    let savedItemCount = Storage.load(canvasKey + '_itemCount'); 
    let existingNodes = Storage.load(canvasKey + '_nodes') || [];

    // 2. SMART LOCK: अगर लिस्ट में कुछ नया नहीं जुड़ा है और कैनवास पहले से बना है, तो रीकैलकुलेट मत करो!
    if (existingNodes.length > 0 && savedItemCount === currentItemCount) {
        console.log("No structural changes in chapter topics. Opening your saved manual layout!");
        if (typeof FreeCanvasManager !== 'undefined') {
            FreeCanvasManager.openCanvas(canvasKey, chap.title + ' - Mind Map');
        }
        return; // यहीं से वापस, तुम्हारा मैनुअल डिज़ाइन सुरक्षित रहेगा!
    }

    // 3. अगर नया टॉपिक जुड़ा है या पहली बार बन रहा है, तभी रीकैलकुलेट होगा
    console.log("Changes detected in topics list! Generating fresh structure...");
    let layoutData = generateRadialLayout(chap.title, chap.topics, true, 4800, canvasKey);

    Storage.save(canvasKey + '_nodes', layoutData.nodes);
    Storage.save(canvasKey + '_edges', layoutData.edges);
    Storage.save(canvasKey + '_itemCount', currentItemCount); // नया काउंटी सेव कर लो ताकि अगली बार लॉक लग जाए

    if (typeof FreeCanvasManager !== 'undefined') {
        FreeCanvasManager.openCanvas(canvasKey, chap.title + ' - Mind Map');
    } else {
        alert("Free Canvas module is not loaded.");
    }
}

// ==========================================
// 2. SUBJECT LEVEL MIND-MAP (With Smart Lock)
// ==========================================
function generateSubjectAutoCanvas(subId) {
    let data = fetchData();
    let sub = getSubjectById(data.studyPlanner, subId);
    if (!sub) return;

    let canvasKey = 'canvas_auto_sub_' + subId;
    
    // सब्जेक्ट लेवल पर चैप्टर्स की गिनती
    let currentItemCount = sub.chapters ? sub.chapters.length : 0;
    let savedItemCount = Storage.load(canvasKey + '_itemCount');
    let existingNodes = Storage.load(canvasKey + '_nodes') || [];

    // SMART LOCK
    if (existingNodes.length > 0 && savedItemCount === currentItemCount) {
        console.log("No new chapters added. Opening your saved manual layout!");
        if (typeof FreeCanvasManager !== 'undefined') {
            FreeCanvasManager.openCanvas(canvasKey, sub.title + ' - Chapters Mind Map');
        }
        return; 
    }

    console.log("Changes detected in chapters list! Generating fresh structure...");
    let layoutData = generateRadialLayout(sub.title, sub.chapters, false, 4800, canvasKey);

    Storage.save(canvasKey + '_nodes', layoutData.nodes);
    Storage.save(canvasKey + '_edges', layoutData.edges);
    Storage.save(canvasKey + '_itemCount', currentItemCount);

    if (typeof FreeCanvasManager !== 'undefined') {
        FreeCanvasManager.openCanvas(canvasKey, sub.title + ' - Chapters Mind Map');
    } else {
        alert("Free Canvas module is not loaded.");
    }
}