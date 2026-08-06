const TaskTracker = {
    currentDate: '',
    tasks: [],
    categories: ['Study', 'Work', 'Personal'], 
    
    editingTaskId: null,
    addingSubtaskToId: null,
    promptCallback: null,
    promptCancelCallback: null,
    confirmCallback: null,

    // 1. CSS Injection
    injectCSS: function() {
        if (document.getElementById('task-tracker-styles')) return;
        const style = document.createElement('style');
        style.id = 'task-tracker-styles';
        style.innerHTML = `
            :root {
                --bg-color: #121212; --surface-color: #1e1e1e;
                --text-main: #ffffff; --text-muted: #a0a0a0;
                --high-color: #ff4757; --med-color: #ffa502; --low-color: #2ed573;  
            }

            .task-tracker-wrapper { background-color: var(--bg-color); color: var(--text-main); padding: 20px; min-height: 100vh; font-family: sans-serif; }
            .task-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
            .task-header h2 { margin: 0; font-size: 24px; font-weight: 600; }
            
            .date-nav { display: flex; align-items: center; gap: 10px; }
            .date-arrow { background: #333; color: white; border: none; width: 35px; height: 35px; border-radius: 50%; cursor: pointer; font-weight: bold; font-size: 16px; }
            .date-arrow:hover { background: #555; }
            
            .colorful-date { background: linear-gradient(45deg, #8a2387, #e94057, #f27121); color: white; border: none; padding: 10px 20px; border-radius: 50px; font-weight: bold; outline: none; cursor: pointer; color-scheme: dark; }

            .btn-main-history { background: #2c3e50; color: white; border: 1px solid #34495e; padding: 10px 20px; border-radius: 50px; font-weight: bold; cursor: pointer; transition: 0.3s; display: flex; align-items: center; gap: 8px;}
            .btn-main-history:hover { background: #34495e; box-shadow: 0 0 10px rgba(255,255,255,0.1); }

            .priority-boards { display: flex; gap: 20px; justify-content: space-between; align-items: flex-start; }
            .board { flex: 1; background: var(--surface-color); border-radius: 12px; padding: 20px; min-height: 400px; display: flex; flex-direction: column; }
            .board-high { border-bottom: 5px solid var(--high-color); }
            .board-medium { border-bottom: 5px solid var(--med-color); }
            .board-low { border-bottom: 5px solid var(--low-color); }

            .board-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
            .board-header h3 { margin: 0; font-size: 18px; text-transform: uppercase; }
            .board-high h3 { color: var(--high-color); } .board-medium h3 { color: var(--med-color); } .board-low h3 { color: var(--low-color); }

            .btn-quick-add { background: transparent; border: 1px solid var(--text-muted); color: var(--text-muted); border-radius: 50%; width: 30px; height: 30px; cursor: pointer; font-size: 18px; display: flex; justify-content: center; align-items: center; }
            .btn-quick-add:hover { color: white; border-color: white; }

            .task-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding-bottom: 15px; }

            .task-item { background: #2a2a2a; border-radius: 8px; padding: 12px; border-left: 4px solid #555; position: relative; transition: all 0.3s ease; }
            .task-item.high-task { border-left-color: var(--high-color); } .task-item.medium-task { border-left-color: var(--med-color); } .task-item.low-task { border-left-color: var(--low-color); }
            
            /* CSS Fix for nested fading subtasks */
            .task-item.completed > .task-header-row,
            .task-item.completed > .task-meta { opacity: 0.4; filter: grayscale(100%); text-decoration: line-through; }
            
            .task-header-row { display: flex; justify-content: space-between; align-items: flex-start; }
            .task-title-area { display: flex; gap: 8px; align-items: flex-start; flex: 1; }
            .task-item h4 { margin: 0 0 5px 0; font-size: 16px; display: flex; align-items: center; }
            .task-item p { margin: 0 0 8px 0; color: var(--text-muted); font-size: 14px; }
            
            .toggle-btn { background: transparent; color: #888; border: none; cursor: pointer; font-size: 12px; width: 20px; text-align: left; padding: 0; outline: none;}
            .toggle-btn:hover { color: white; }

            .subtask-container { margin-left: 8px; padding-left: 10px; border-left: 2px dashed #444; margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
            .subtask-container .task-item { background: rgba(255, 255, 255, 0.03); padding: 10px; border-left: 2px solid #666; }
            
            .action-btns { display: flex; gap: 5px; }
            .btn-action { background: transparent; border: none; color: #888; cursor: pointer; font-size: 14px; padding: 2px; }
            .btn-action:hover { color: white; }
            
            .task-meta { display: flex; justify-content: space-between; margin-top: 10px; align-items: center; flex-wrap: wrap; gap: 5px;}
            .badge { font-size: 11px; background: #444; padding: 3px 8px; border-radius: 20px; }
            .time-badge { font-size: 12px; font-weight: bold; color: #fff; background: rgba(0,0,0,0.5); padding: 3px 8px; border-radius: 4px;}
            .btn-subtask { background: transparent; color: #3498db; border: none; cursor: pointer; font-size: 13px; font-weight:bold;}

            /* Ghost Card Styles */
            .ghost-card { border: 1px dashed #777; background: #1a1a1a; }
            .ghost-parent-tag { font-size: 11px; color: #ffa502; background: rgba(255,165,2,0.1); padding: 3px 6px; border-radius: 4px; display: inline-block; margin-bottom: 5px; }

            @keyframes pulse-glow { 0% { box-shadow: 0 0 5px #3498db; border-color: #3498db; } 50% { box-shadow: 0 0 20px #3498db, 0 0 30px #3498db; border-color: #fff; } 100% { box-shadow: 0 0 5px #3498db; border-color: #3498db; } }
            .next-up-highlight { animation: pulse-glow 1.5s infinite; z-index: 10; border: 1px solid #3498db !important; }

            .custom-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); display: flex; justify-content: center; align-items: center; z-index: 1000; }
            .custom-modal-box { background: var(--surface-color); color: white; padding: 25px; border-radius: 15px; width: 450px; display: flex; flex-direction: column; gap: 15px; border: 1px solid #333; box-shadow: 0 15px 30px rgba(0,0,0,0.8); max-height: 80vh; overflow-y: auto;}
            .custom-modal-box.small-box { width: 350px; text-align: center; }
            .custom-modal-box input, .custom-modal-box textarea, .custom-modal-box select { padding: 12px; width: 100%; box-sizing: border-box; background: #121212; color: white; border: 1px solid #444; border-radius: 8px; outline: none; }
            .custom-modal-box input:focus, .custom-modal-box textarea:focus { border-color: #3498db; }
            .rounded-time { border-radius: 50px !important; text-align: center; background: #2a2a2a !important; font-weight: bold; letter-spacing: 2px; color-scheme: dark; }

            .modal-actions { display: flex; gap: 15px; margin-top: 10px; }
            .modal-actions button { flex: 1; padding: 12px; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; }
            .btn-save { background: #2ed573; color: #121212; } .btn-cancel { background: #ff4757; color: white; } .btn-ok { background: #3498db; color: white; }

            /* Snake History UI */
            .history-view-container { display: none; background: var(--surface-color); border-radius: 12px; padding: 30px; min-height: 500px; margin-top: 20px; }
            .snake-path-container { display: flex; flex-wrap: wrap; justify-content: center; gap: 40px; position: relative; padding: 40px 20px; }
            .history-capsule {
                background: #2c3e50; border: 2px solid #3498db; border-radius: 40px; padding: 15px 30px;
                cursor: pointer; position: relative; z-index: 2; transition: transform 0.3s, box-shadow 0.3s;
                text-align: center; min-width: 120px; box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            }
            .history-capsule:hover { transform: scale(1.05); box-shadow: 0 5px 20px #3498db; }
            .history-capsule::after {
                content: ''; position: absolute; top: 50%; left: 100%; width: 40px; height: 3px; background: #555; z-index: -1;
            }
            .history-capsule:last-child::after { display: none; }
            .cap-year { font-size: 11px; color: #aaa; text-transform: uppercase; letter-spacing: 1px; }
            .cap-date { font-size: 20px; font-weight: bold; color: #fff; margin: 5px 0; }
            .cap-day { font-size: 13px; color: #3498db; }

            /* Deep History Details UI */
            .history-detail-box { display: none; margin-top: 20px; }
            .detail-card { background: #1a1a1a; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #555; }
            .detail-green { border-left-color: #2ed573; } .detail-green-text { color: #2ed573; font-weight: bold; font-size: 14px; }
            .detail-red { border-left-color: #ff4757; } .detail-red-text { color: #ff4757; font-weight: bold; font-size: 14px; }
            .status-yellow { color: #ffa502; font-weight: bold; font-size: 14px;}
            .status-blue { color: #3498db; font-weight: bold; font-size: 14px;}
            .detail-title { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
            .detail-subtask { margin-left: 20px; border-left: 2px dashed #444; padding-left: 10px; margin-top: 10px; }

            /* 🌟 MOBILE RESPONSIVE CSS (MEDIA QUERIES) 🌟 */
            @media screen and (max-width: 768px) {
                .task-tracker-wrapper { padding: 10px; }
                .task-header { flex-direction: column; gap: 15px; text-align: center; margin-bottom: 20px; }
                .date-nav { justify-content: center; width: 100%; }
                
                .priority-boards { flex-direction: column; gap: 15px; }
                .board { width: 100%; min-height: 250px; padding: 15px; box-sizing: border-box; }
                
                .custom-modal-box { width: 92% !important; max-width: 450px; padding: 20px; box-sizing: border-box; }
                .modal-actions { flex-direction: column; gap: 10px; }
                .modal-actions button { width: 100%; }

                .history-view-container { padding: 15px; min-height: 300px; }
                .snake-path-container { gap: 20px; padding: 20px 0; flex-direction: column; align-items: center; }
                
                /* स्नेक पाथ के कनेक्टिंग लाइन को वर्टिकल (नीचे) कर दिया गया है */
                .history-capsule::after {
                    top: 100%; left: 50%; width: 3px; height: 20px; transform: translateX(-50%);
                }
            }
        `;
        document.head.appendChild(style);
    },

    // 2. HTML Structure
    injectHTML: function() {
        const container = document.getElementById('view-task');
        if (!container) return;
        
        container.innerHTML = `
            <div class="task-tracker-wrapper">
                <div class="task-header">
                    <h2>Daily Tasks</h2>
                    <div class="date-nav" id="main-date-nav">
                        <button class="date-arrow" onclick="TaskTracker.changeDate(-1)">&#9664;</button>
                        <input type="date" id="task-date" class="colorful-date" onchange="TaskTracker.loadTasks()">
                        <button class="date-arrow" onclick="TaskTracker.changeDate(1)">&#9654;</button>
                    </div>
                    <button class="btn-main-history" id="btn-history-toggle" onclick="TaskTracker.toggleHistoryView()">⏱️ History</button>
                </div>

                <div class="priority-boards" id="main-priority-boards">
                    <div class="board board-high">
                        <div class="board-header"><h3>High Priority</h3><button class="btn-quick-add btn-high-add" onclick="TaskTracker.openTaskModal('high')">+</button></div>
                        <div id="high-tasks" class="task-list"></div>
                    </div>
                    <div class="board board-medium">
                        <div class="board-header"><h3>Medium Priority</h3><button class="btn-quick-add btn-med-add" onclick="TaskTracker.openTaskModal('medium')">+</button></div>
                        <div id="medium-tasks" class="task-list"></div>
                    </div>
                    <div class="board board-low">
                        <div class="board-header"><h3>Low Priority</h3><button class="btn-quick-add btn-low-add" onclick="TaskTracker.openTaskModal('low')">+</button></div>
                        <div id="low-tasks" class="task-list"></div>
                    </div>
                </div>

                <div id="history-view" class="history-view-container">
                    <div id="snake-path-container" class="snake-path-container"></div>
                    <div id="history-detail-container" class="history-detail-box"></div>
                </div>

                <div id="task-modal" class="custom-overlay" style="display:none;">
                    <div class="custom-modal-box">
                        <h3 id="modal-title" style="margin:0 0 10px 0; border-bottom: 1px solid #333; padding-bottom:10px;">New Task</h3>
                        <input type="text" id="task-title" placeholder="Task Name (e.g. Learn Math)">
                        <textarea id="task-desc" placeholder="Task details..." rows="3"></textarea>
                        
                        <div style="display:flex; gap:10px;">
                            <select id="task-priority">
                                <option value="high">High Priority</option><option value="medium">Medium Priority</option><option value="low">Low Priority</option>
                            </select>
                            <select id="task-category" onchange="TaskTracker.handleCategoryChange()"></select>
                        </div>
                        <input type="time" id="task-deadline" class="rounded-time" title="Optional Time">
                        <div class="modal-actions">
                            <button class="btn-save" onclick="TaskTracker.saveTask()">Save</button>
                            <button class="btn-cancel" onclick="TaskTracker.closeTaskModal()">Cancel</button>
                        </div>
                    </div>
                </div>

                <div id="custom-alert" class="custom-overlay" style="display:none;">
                    <div class="custom-modal-box" style="width: 400px;">
                        <div id="alert-msg" style="margin:0 0 15px 0;"></div>
                        <div class="modal-actions"><button class="btn-ok" onclick="TaskTracker.closeAlert()" style="width:100%">Okay</button></div>
                    </div>
                </div>

                <div id="custom-prompt" class="custom-overlay" style="display:none;"><div class="custom-modal-box small-box"><h4 id="prompt-msg" style="margin:0 0 15px 0;"></h4><input type="text" id="prompt-val" /><div class="modal-actions"><button class="btn-save" onclick="TaskTracker.submitPrompt()">OK</button><button class="btn-cancel" onclick="TaskTracker.closePrompt()">Cancel</button></div></div></div>
                <div id="custom-confirm" class="custom-overlay" style="display:none;"><div class="custom-modal-box small-box"><h4 id="confirm-msg" style="margin:0 0 15px 0;"></h4><div class="modal-actions"><button class="btn-save" onclick="TaskTracker.submitConfirm()">Yes</button><button class="btn-cancel" onclick="TaskTracker.closeConfirm()">No</button></div></div></div>
            </div>
        `;
    },

    getTodayString: function() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    formatTime12Hour: function(time24) {
        if (!time24) return '';
        let [hour, min] = time24.split(':');
        let h = parseInt(hour, 10);
        let ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12; h = h ? h : 12;
        return `${h}:${min} ${ampm}`;
    },

    init: function() {
        this.injectCSS();
        this.injectHTML();
        
        const savedCats = Storage.load('app_task_categories');
        if(savedCats && savedCats.length > 0) this.categories = savedCats;
        this.updateCategoryDropdown();

        const today = this.getTodayString();
        document.getElementById('task-date').value = today;
        this.currentDate = today;
        this.loadTasks();

        setInterval(() => this.updateNextHighlight(), 60000);
    },

    changeDate: function(days) {
        let dateInput = document.getElementById('task-date');
        let current = new Date(dateInput.value);
        if(isNaN(current)) current = new Date();
        current.setDate(current.getDate() + days);
        const year = current.getFullYear();
        const month = String(current.getMonth() + 1).padStart(2, '0');
        const day = String(current.getDate()).padStart(2, '0');
        dateInput.value = `${year}-${month}-${day}`;
        this.loadTasks();
    },

    showAlert: function(htmlMsg) { document.getElementById('custom-alert').style.display = 'flex'; document.getElementById('alert-msg').innerHTML = htmlMsg; },
    closeAlert: function() { document.getElementById('custom-alert').style.display = 'none'; },
    showShameMessage: function() {
        const eng = "<strong style='color:#ff4757; font-size:16px;'>You should be ashamed of yourself!</strong><br><span style='font-size:14px; color:#ddd;'>You are lying to yourself. You scheduled a task for that day but didn't do it. Now, to make your history look clean, you came back to tick this old task. At least don't lie to yourself! Be truthful to your mind. This app exists so you don't lie to yourself. Please try not to do this again. We can never change our past; we can only fix the mistake moving forward. Sorry, this task cannot be marked done now.</span>";
        const hin = "<strong style='color:#ff4757; font-size:16px;'>शर्म आनी चाहिए भाई तुम्हें!</strong><br><span style='font-size:14px; color:#ddd;'>कि तुम खुद से ही झूठ बोल रहे हो। तुमने टास्क लगाया उस दिन का करने के लिए, लेकिन तुमने किया नहीं। बट आज तुम अपनी हिस्ट्री को क्लीन दिखाने के लिए फिर से इस पुराने टास्क पर आए हो और तुम इसे टिक करना चाहते हो। कम से कम खुद से तो झूठ मत बोलो! खुद से तो सच कहो, अपने दिमाग से तो सच कहो। यह ऐप इसलिए है कि तुम खुद से झूठ ना बोलो। प्लीज आगे से ट्राई करना कि खुद से झूठ ना बोलो। हम कभी अपने पास्ट को बदल नहीं सकते, बस उस गलती को आगे से सुधारो। ओके, और सॉरी यह टास्क अभी डन नहीं हो सकता।</span>";
        this.showAlert(`<div style="text-align:left; line-height:1.5;">${eng}<br><br>${hin}</div>`);
    },

    showPrompt: function(msg, placeholder, onSave, onCancel) { document.getElementById('custom-prompt').style.display = 'flex'; document.getElementById('prompt-msg').innerText = msg; const input = document.getElementById('prompt-val'); input.value = ''; input.placeholder = placeholder; this.promptCallback = onSave; this.promptCancelCallback = onCancel; setTimeout(() => input.focus(), 50); },
    submitPrompt: function() { let val = document.getElementById('prompt-val').value; this.closePrompt(); if(this.promptCallback) this.promptCallback(val); },
    closePrompt: function() { document.getElementById('custom-prompt').style.display = 'none'; if(this.promptCancelCallback) this.promptCancelCallback(); },

    showConfirm: function(msg, onConfirm) { document.getElementById('custom-confirm').style.display = 'flex'; document.getElementById('confirm-msg').innerText = msg; this.confirmCallback = onConfirm; },
    submitConfirm: function() { this.closeConfirm(); if(this.confirmCallback) this.confirmCallback(); },
    closeConfirm: function() { document.getElementById('custom-confirm').style.display = 'none'; },

    updateCategoryDropdown: function() {
        const select = document.getElementById('task-category');
        if(!select) return;
        select.innerHTML = '';
        this.categories.forEach(cat => select.innerHTML += `<option value="${cat}">${cat}</option>`);
        select.innerHTML += `<option value="add_new" style="background:#333; color:#2ed573;">+ Add Custom...</option>`;
    },

    // 👇 नया फंक्शन यहाँ ऐड किया गया है 👇
    handleCategoryChange: function() {
        const select = document.getElementById('task-category');
        if (select && select.value === 'add_new') {
            this.showPrompt("Enter new category name:", "Category Name", (newCat) => {
                if (newCat && newCat.trim() !== '') {
                    this.categories.push(newCat.trim());
                    Storage.save('app_task_categories', this.categories);
                    this.updateCategoryDropdown();
                    document.getElementById('task-category').value = newCat.trim();
                } else {
                    this.updateCategoryDropdown(); 
                }
            });
        }
    },
    // 👆 नया फंक्शन यहाँ ख़त्म 👆

    loadTasks: function() {
        this.currentDate = document.getElementById('task-date').value;
        const allTasks = Storage.load('app_tasks') || {};
        this.tasks = allTasks[this.currentDate] || [];
        this.renderTasks();
    },

    openTaskModal: function(defaultPriority = 'high', parentId = null, editId = null) {
        // Anti-Cheat: block adding/editing in the past
        if (this.currentDate < this.getTodayString()) {
            this.showAlert("<span style='color:#ff4757'>Past Dates are locked!</span><br>You cannot edit or add new tasks in the past.");
            return;
        }

        document.getElementById('task-modal').style.display = 'flex';
        this.addingSubtaskToId = parentId; this.editingTaskId = editId;

        const titleEl = document.getElementById('modal-title');
        
        if (editId) {
            titleEl.innerText = "Edit Task";
            let taskToEdit = this.findTask(this.tasks, editId);
            document.getElementById('task-title').value = taskToEdit.title;
            document.getElementById('task-desc').value = taskToEdit.desc || '';
            document.getElementById('task-priority').value = taskToEdit.priority || defaultPriority;
            document.getElementById('task-category').value = taskToEdit.category || this.categories[0];
            document.getElementById('task-deadline').value = taskToEdit.deadline || '';
        } else {
            titleEl.innerText = parentId ? "Add Subtask" : "New Task";
            document.getElementById('task-title').value = ''; document.getElementById('task-desc').value = '';
            document.getElementById('task-deadline').value = '';
            document.getElementById('task-priority').value = defaultPriority;
            document.getElementById('task-category').value = this.categories[0];
        }
        setTimeout(() => document.getElementById('task-title').focus(), 100);
    },

    closeTaskModal: function() { document.getElementById('task-modal').style.display = 'none'; },

    saveTask: function() {
        const title = document.getElementById('task-title').value;
        const time = document.getElementById('task-deadline').value;
        if (!title) return this.showAlert("Task Name is required!");

        const taskData = {
            title: title, desc: document.getElementById('task-desc').value,
            priority: document.getElementById('task-priority').value,
            category: document.getElementById('task-category').value, deadline: time, isExpanded: false,
            createdAt: Date.now() // Track creation time for Delete History Rule
        };

        if (this.editingTaskId) {
            let task = this.findTask(this.tasks, this.editingTaskId);
            Object.assign(task, taskData);
        } else {
            taskData.id = Date.now().toString(); taskData.status = 'In Progress'; taskData.subtasks = [];
            if (this.addingSubtaskToId) {
                let parent = this.findTask(this.tasks, this.addingSubtaskToId);
                parent.subtasks.push(taskData); parent.isExpanded = true;
            } else { this.tasks.push(taskData); }
        }
        this.saveToStorage(); this.closeTaskModal(); this.renderTasks();
    },

    deleteTaskUI: function(id) {
        if (this.currentDate < this.getTodayString()) {
            this.showAlert("<span style='color:#ff4757'>Past Dates are locked!</span><br>You cannot delete tasks from the past.");
            return;
        }
        this.showConfirm("Are you sure you want to delete this?", () => {
            
            // Delete History Rule Tracking
            const taskToDelete = this.findTask(this.tasks, id);
            if (taskToDelete) {
                const now = Date.now();
                const createdAt = taskToDelete.createdAt || now; 
                const timeDiff = now - createdAt;
                
                let historyStats = Storage.load('app_history_stats') || {};
                if (!historyStats[this.currentDate]) {
                    historyStats[this.currentDate] = { quickDeleted: 0, lateDeleted: [] };
                }
                
                if (timeDiff < 3600000) { // 1 Hour in milliseconds
                    historyStats[this.currentDate].quickDeleted += 1;
                } else {
                    historyStats[this.currentDate].lateDeleted.push({
                        title: taskToDelete.title,
                        priority: taskToDelete.priority,
                        category: taskToDelete.category,
                        deletedAt: now
                    });
                }
                Storage.save('app_history_stats', historyStats);
            }

            this.removeTaskRecursive(this.tasks, id); this.saveToStorage(); this.renderTasks();
        });
    },

    removeTaskRecursive: function(taskList, id) {
        for (let i = 0; i < taskList.length; i++) {
            if (taskList[i].id === id) { taskList.splice(i, 1); return true; }
            if (taskList[i].subtasks && taskList[i].subtasks.length > 0) {
                if(this.removeTaskRecursive(taskList[i].subtasks, id)) return true;
            }
        }
        return false;
    },

    saveToStorage: function() {
        const allTasks = Storage.load('app_tasks') || {};
        allTasks[this.currentDate] = this.tasks;
        Storage.save('app_tasks', allTasks);
    },

    toggleStatus: function(id) {
        // Anti-Cheat: Intercept click if date is past
        if (this.currentDate < this.getTodayString()) {
            this.renderTasks(); // instantly uncheck visually
            this.showShameMessage(); // Show Strict Modal
            return;
        }

        const task = this.findTask(this.tasks, id);
        if(task) {
            const newStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
            const changeStatusRecursive = (t) => {
                t.status = newStatus;
                if(t.subtasks && t.subtasks.length > 0) { t.subtasks.forEach(sub => changeStatusRecursive(sub)); }
            };
            changeStatusRecursive(task); this.saveToStorage(); this.renderTasks();
        }
    },

    toggleCollapse: function(id) { const task = this.findTask(this.tasks, id); if (task) { task.isExpanded = !task.isExpanded; this.renderTasks(); } },

    findTask: function(taskList, id) {
        for (let task of taskList) {
            if (task.id === id) return task;
            if (task.subtasks && task.subtasks.length > 0) { let found = this.findTask(task.subtasks, id); if (found) return found; }
        }
        return null;
    },

    getEarliestTime: function(task) {
        let minTime = task.deadline || "24:00"; 
        if (task.subtasks && task.subtasks.length > 0) {
            task.subtasks.forEach(sub => {
                let subTime = this.getEarliestTime(sub);
                if (subTime < minTime) minTime = subTime;
            });
        }
        return minTime;
    },

    sortTasksChronologically: function(taskList) {
        taskList.forEach(t => { if(t.subtasks && t.subtasks.length > 0) this.sortTasksChronologically(t.subtasks); });
        taskList.sort((a, b) => this.getEarliestTime(a).localeCompare(this.getEarliestTime(b)));
    },

    renderTasks: function() {
        const highBox = document.getElementById('high-tasks'); const medBox = document.getElementById('medium-tasks'); const lowBox = document.getElementById('low-tasks');
        if(!highBox) return;
        highBox.innerHTML = ''; medBox.innerHTML = ''; lowBox.innerHTML = '';

        // Hide '+' buttons in headers if past date
        let isPast = this.currentDate < this.getTodayString();
        document.querySelectorAll('.btn-quick-add').forEach(btn => btn.style.display = isPast ? 'none' : 'flex');

        this.sortTasksChronologically(this.tasks);

        // Standard Render
        this.tasks.forEach(task => {
            const taskHTML = this.createTaskHTML(task, isPast, false, null);
            if (task.priority === 'high') highBox.insertAdjacentHTML('beforeend', taskHTML);
            else if (task.priority === 'medium') medBox.insertAdjacentHTML('beforeend', taskHTML);
            else lowBox.insertAdjacentHTML('beforeend', taskHTML);
        });

        // Ghost Card Render Logic
        const renderGhostCards = (list, parent) => {
            list.forEach(sub => {
                if (parent && sub.priority && parent.priority && sub.priority !== parent.priority) {
                    const ghostHTML = this.createTaskHTML(sub, isPast, true, parent);
                    if (sub.priority === 'high') highBox.insertAdjacentHTML('beforeend', ghostHTML);
                    else if (sub.priority === 'medium') medBox.insertAdjacentHTML('beforeend', ghostHTML);
                    else lowBox.insertAdjacentHTML('beforeend', ghostHTML);
                }
                if (sub.subtasks && sub.subtasks.length > 0) {
                    renderGhostCards(sub.subtasks, sub);
                }
            });
        };
        this.tasks.forEach(t => {
            if (t.subtasks && t.subtasks.length > 0) renderGhostCards(t.subtasks, t);
        });

        setTimeout(() => this.updateNextHighlight(), 100);
    },

    createTaskHTML: function(task, isPast, isGhost = false, parentObj = null) {
        const isCompleted = task.status === 'Completed' ? 'completed' : '';
        const priorityClass = task.priority ? task.priority + '-task' : 'medium-task'; 
        const timeDisplay = task.deadline ? `<span class="time-badge">🕒 ${this.formatTime12Hour(task.deadline)}</span>` : '';

        // Render Ghost Card 
        if (isGhost) {
            // Using data-task-id to allow dual-highlighting!
            return `
                <div data-task-id="${task.id}" class="task-item ghost-card ${isCompleted} ${priorityClass}">
                    <div class="ghost-parent-tag">
                        ↳ From: ${parentObj.title} (${parentObj.priority} Priority)
                    </div>
                    <div class="task-header-row">
                        <div class="task-title-area">
                            <input type="checkbox" style="margin-top:4px;" ${task.status === 'Completed' ? 'checked' : ''} onchange="TaskTracker.toggleStatus('${task.id}')">
                            <div style="flex: 1;">
                                <h4>${task.title}</h4>
                            </div>
                        </div>
                    </div>
                    <div class="task-meta">
                        <span class="badge">${task.category || 'Task'}</span>
                        ${timeDisplay}
                    </div>
                </div>
            `;
        }

        let subtasksHTML = ''; let toggleIcon = '';
        if (task.subtasks && task.subtasks.length > 0) {
            toggleIcon = `<button class="toggle-btn" onclick="TaskTracker.toggleCollapse('${task.id}')">${task.isExpanded ? '▼' : '▶'}</button>`;
            if (task.isExpanded) {
                subtasksHTML = `<div class="subtask-container">${task.subtasks.map(sub => this.createTaskHTML(sub, isPast)).join('')}</div>`;
            }
        }
        
        // Hide edit/delete & +subtask if past date
        let actionBtns = isPast ? '' : `
            <div class="action-btns">
                <button class="btn-action" onclick="TaskTracker.openTaskModal(null, null, '${task.id}')" title="Edit">✏️</button>
                <button class="btn-action" onclick="TaskTracker.deleteTaskUI('${task.id}')" title="Delete">🗑️</button>
            </div>`;
        let subtaskBtn = isPast ? '' : `<button class="btn-subtask" onclick="TaskTracker.openTaskModal('${task.priority}', '${task.id}', null)">+ Subtask</button>`;

        return `
            <div data-task-id="${task.id}" class="task-item ${isCompleted} ${priorityClass}">
                <div class="task-header-row">
                    <div class="task-title-area">
                        <input type="checkbox" style="margin-top:4px;" ${task.status === 'Completed' ? 'checked' : ''} onchange="TaskTracker.toggleStatus('${task.id}')">
                        <div style="flex: 1;">
                            <h4>${toggleIcon} ${task.title}</h4>
                            ${task.desc ? `<p>${task.desc}</p>` : ''}
                        </div>
                    </div>
                    ${actionBtns}
                </div>
                <div class="task-meta">
                    <span class="badge">${task.category || 'Task'}</span>
                    ${timeDisplay}
                    ${subtaskBtn}
                </div>
                ${subtasksHTML}
            </div>
        `;
    },

    updateNextHighlight: function() {
        document.querySelectorAll('.next-up-highlight').forEach(el => el.classList.remove('next-up-highlight'));
        if (this.currentDate !== this.getTodayString()) return; // strict today check

        let now = new Date();
        let currentTime = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');

        let upcomingTasks = [];
        const findUpcoming = (list, path) => {
            list.forEach(t => {
                if (t.deadline && t.deadline >= currentTime && t.status !== 'Completed') {
                    upcomingTasks.push({ task: t, parentPath: [...path] });
                }
                if (t.subtasks && t.subtasks.length > 0) findUpcoming(t.subtasks, [...path, t]);
            });
        };
        findUpcoming(this.tasks, []);

        if (upcomingTasks.length > 0) {
            // TIE-BREAKER LOGIC: If same time, Highest Priority blinks first (high > medium > low)
            upcomingTasks.sort((a, b) => {
                if (a.task.deadline === b.task.deadline) {
                    const p = { 'high': 3, 'medium': 2, 'low': 1 };
                    let pA = p[a.task.priority || 'medium'] || 0;
                    let pB = p[b.task.priority || 'medium'] || 0;
                    return pB - pA; // Descending
                }
                return a.task.deadline.localeCompare(b.task.deadline);
            });

            let targetData = upcomingTasks[0];
            let UI_Needs_Update = false;
            targetData.parentPath.forEach(parent => {
                if (!parent.isExpanded) { parent.isExpanded = true; UI_Needs_Update = true; }
            });

            if (UI_Needs_Update) { this.saveToStorage(); this.renderTasks(); return; }

            // NEW: Highlight both Ghost and Original Cards using string concatenation to avoid syntax errors
            let targetNodes = document.querySelectorAll('[data-task-id="' + targetData.task.id + '"]');
            targetNodes.forEach(node => node.classList.add('next-up-highlight'));
        }
    },

    // ------------------- NEW HISTORY LOGIC & UI ------------------- //
    
    toggleHistoryView: function() {
        const boards = document.getElementById('main-priority-boards');
        const nav = document.getElementById('main-date-nav');
        const histView = document.getElementById('history-view');
        const btn = document.getElementById('btn-history-toggle');

        if (histView.style.display === 'none' || histView.style.display === '') {
            boards.style.display = 'none';
            nav.style.display = 'none';
            histView.style.display = 'block';
            btn.innerHTML = '🔙 Back';
            this.renderSnakePath();
        } else {
            boards.style.display = 'flex';
            nav.style.display = 'flex';
            histView.style.display = 'none';
            btn.innerHTML = '⏱️ History';
            this.loadTasks(); 
        }
    },

    renderSnakePath: function() {
        const snakeContainer = document.getElementById('snake-path-container');
        document.getElementById('history-detail-container').style.display = 'none';
        snakeContainer.style.display = 'flex';
        snakeContainer.innerHTML = '';

        const allTasks = Storage.load('app_tasks') || {};
        const dates = Object.keys(allTasks).filter(k => k.match(/^\d{4}-\d{2}-\d{2}$/)).sort((a, b) => b.localeCompare(a)); 

        if (dates.length === 0) {
            snakeContainer.innerHTML = "<p style='color:#888;'>No history recorded yet.</p>";
            return;
        }

        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        dates.forEach(dateStr => {
            const d = new Date(dateStr);
            if(isNaN(d)) return;
            snakeContainer.innerHTML += `
                <div class="history-capsule" onclick="TaskTracker.showHistoryDetails('${dateStr}')">
                    <div class="cap-year">${d.getFullYear()} • ${months[d.getMonth()]}</div>
                    <div class="cap-date">${String(d.getDate()).padStart(2, '0')}</div>
                    <div class="cap-day">${days[d.getDay()]}</div>
                </div>
            `;
        });
    },

    formatDateForHistory: function(dateStr) {
        const d = new Date(dateStr); if(isNaN(d)) return dateStr;
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')} ${days[d.getDay()]}`;
    },

    showHistoryDetails: function(dateStr) {
        document.getElementById('snake-path-container').style.display = 'none';
        const detailBox = document.getElementById('history-detail-container');
        detailBox.style.display = 'block';

        const allTasks = Storage.load('app_tasks') || {};
        const stats = Storage.load('app_history_stats') || {};
        const tasks = allTasks[dateStr] || [];
        const dayStats = stats[dateStr] || { quickDeleted: 0, lateDeleted: [] };

        // Determine Time Context (Past, Present, Future)
        const todayStr = this.getTodayString();
        let timeContext = 'past';
        if (dateStr === todayStr) timeContext = 'present';
        else if (dateStr > todayStr) timeContext = 'future';

        // Helper recursive function to render task items cleanly
        const renderTaskItem = (t) => {
            const isDone = t.status === 'Completed';
            
            let statusText = '';
            let textClass = '';
            let statusClass = isDone ? 'detail-green' : 'detail-red';

            if (isDone) {
                statusText = '✓ Completed';
                textClass = 'detail-green-text';
            } else {
                if (timeContext === 'past') {
                    statusText = '✗ Missed';
                    textClass = 'detail-red-text';
                } else if (timeContext === 'present') {
                    statusText = '⏳ In Progress';
                    textClass = 'status-yellow';
                    statusClass = 'detail-card'; // neutral border for in-progress
                } else {
                    statusText = '🗓️ In Future';
                    textClass = 'status-blue';
                    statusClass = 'detail-card'; // neutral border for future
                }
            }

            let subHtml = '';
            if (t.subtasks && t.subtasks.length > 0) {
                subHtml = `<div class="detail-subtask">
                    ${t.subtasks.map(s => renderTaskItem(s)).join('')}
                </div>`;
            }

            return `
                <div class="detail-card ${statusClass}">
                    <div class="detail-title">
                        <span style="font-size: 16px; font-weight: 500; color: #fff;">${t.title}</span>
                        <span class="${textClass}">${statusText}</span>
                    </div>
                    <div style="font-size: 12px; color: #888;">
                        Category: ${t.category} | Scheduled: ${t.deadline ? this.formatTime12Hour(t.deadline) : 'No time'}
                    </div>
                    ${subHtml}
                </div>
            `;
        };

        const highTasks = tasks.filter(t => t.priority === 'high');
        const medTasks = tasks.filter(t => t.priority === 'medium');
        const lowTasks = tasks.filter(t => t.priority === 'low');

        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #333; padding-bottom: 15px; margin-bottom: 20px;">
                <h3 style="margin: 0;">Details for ${this.formatDateForHistory(dateStr)}</h3>
                <button onclick="TaskTracker.renderSnakePath()" style="background: transparent; color: #fff; border: 1px solid #555; padding: 5px 15px; border-radius: 5px; cursor: pointer;">✖ Close Details</button>
            </div>
        `;

        if (highTasks.length > 0) { html += `<h4 style="color: var(--high-color);">High Priority</h4>` + highTasks.map(renderTaskItem).join(''); }
        if (medTasks.length > 0) { html += `<h4 style="color: var(--med-color); margin-top: 20px;">Medium Priority</h4>` + medTasks.map(renderTaskItem).join(''); }
        if (lowTasks.length > 0) { html += `<h4 style="color: var(--low-color); margin-top: 20px;">Low Priority</h4>` + lowTasks.map(renderTaskItem).join(''); }

        html += `<hr style="border-color: #333; margin: 30px 0;">`;
        html += `<h4 style="color: #aaa;">Deletion Records (Escape Attempts)</h4>`;
        
        if (dayStats.quickDeleted > 0) {
            html += `<p style="color: #888;">ℹ️ ${dayStats.quickDeleted} task(s) were created and deleted before 1 hour (No detailed record kept).</p>`;
        }

        if (dayStats.lateDeleted && dayStats.lateDeleted.length > 0) {
            html += `<p style="color: #ff4757;">⚠️ The following tasks were added, left for over 1 hour, and then deleted:</p>`;
            dayStats.lateDeleted.forEach(del => {
                html += `
                    <div class="detail-card" style="border-left-color: #555; background: #111;">
                        <div class="detail-title">
                            <span style="color: #aaa; text-decoration: line-through;">${del.title}</span>
                            <span style="color: #888; font-weight: bold;">Deleted</span>
                        </div>
                        <div style="font-size: 12px; color: #666;">Category: ${del.category} | Priority: ${del.priority}</div>
                    </div>
                `;
            });
        }

        if (tasks.length === 0 && (!dayStats.lateDeleted || dayStats.lateDeleted.length === 0) && dayStats.quickDeleted === 0) {
             html += `<p style="color: #666;">No activity recorded for this day.</p>`;
        }

        html += `
            <div style="margin-top: 40px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 8px; text-align: center; color: #bbb; font-style: italic; line-height: 1.6;">
                "आप कभी भी अपने पास्ट को नहीं बदल सकते। आप सिर्फ उससे सीख सकते हो और अगली बार अपनी गलतियां सुधार सकते हैं।"<br>
                (You can never change your past. You can only learn from it and fix your mistakes next time.)
            </div>
        `;

        detailBox.innerHTML = html;
    }
};

document.addEventListener('DOMContentLoaded', () => { TaskTracker.init(); });