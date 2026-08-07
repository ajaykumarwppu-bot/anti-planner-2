# ANTI PLANNER 2 - COMPLETE APPLICATION SPECIFICATION
## Technical Architecture Document for Exact Replication

---

## 📋 TABLE OF CONTENTS
1. [Application Overview](#1-application-overview)
2. [Core Architecture](#2-core-architecture)
3. [Storage System](#3-storage-system)
4. [Module Specifications](#4-module-specifications)
5. [Data Structures](#5-data-structures)
6. [Integration Points](#6-integration-points)
7. [Business Logic Rules](#7-business-logic-rules)

---

## 1. APPLICATION OVERVIEW

### 1.1 Purpose
A comprehensive productivity and self-improvement web application combining task management, goal tracking, habit formation, time tracking, subject planning, and visual mind-mapping into a unified system.

### 1.2 Technology Stack
- **Frontend**: Pure Vanilla JavaScript (ES6+)
- **Storage**: IndexedDB wrapper over localStorage API
- **UI Rendering**: Dynamic DOM manipulation with injected CSS/HTML
- **Architecture**: Modular component-based design
- **No Build Tools**: Direct browser execution

### 1.3 Core Modules
1. **Dashboard** - Central hub showing aggregated data from all modules
2. **Task Tracker** - Priority-based daily task management with anti-cheat
3. **Goal Tracker** - Long-term goal planning with Canvas integration
4. **Habit Tracker** - Good/bad habit tracking with discipline score
5. **Subject Tracker** - Academic subject/chapter/topic hierarchy
6. **Time Tracker** - Time logging with live/silent/countdown timers
7. **Calendar** - Unified view of all module events
8. **Free Canvas** - Visual mind-mapping with auto-task extraction

---

## 2. CORE ARCHITECTURE

### 2.1 File Structure
```
/workspace
├── index.html              # Main HTML with navigation sidebar
├── css/
│   └── style.css          # Global styles
├── js/
│   ├── app.js             # Main router & initialization
│   └── storage.js         # Storage abstraction layer
└── modules/
    ├── dashboard/
    │   ├── index.js       # Dashboard container setup
    │   ├── cards.js       # Aggregated card views
    │   └── routine.js     # (Reserved for future routine feature)
    ├── task_tracker.js    # Standalone task module
    ├── goal_tracker.js    # Goal management module
    ├── habit_tracker.js   # Habit tracking module
    ├── calendar.js        # Master calendar module
    ├── subject_tracker/
    │   ├── index.js       # Subject controller
    │   ├── ui.js          # Subject UI rendering
    │   ├── manager.js     # Subject CRUD operations
    │   ├── chapter_roadmap.js
    │   ├── topic.js
    │   ├── notes.js
    │   ├── study_source.js
    │   ├── revision.js
    │   ├── question_recall.js
    │   ├── history.js     # Subject history view
    │   ├── custom_canvas.js
    │   └── auto_mindmap.js
    ├── time_tracker/
    │   ├── index.js       # Time tracker manager
    │   ├── entry.js       # Time entry logic
    │   ├── timeline.js    # Timeline visualization
    │   ├── ui.js          # Time tracker UI
    │   └── limits.js      # Daily limit settings
    └── canvas/
        ├── canvas.js      # Main canvas manager
        ├── canvas.ui.js   # Canvas UI components
        └── canvas.engine.js # Canvas rendering engine
```

### 2.2 Initialization Flow
```javascript
// 1. Page Load → window.onload
// 2. Storage.init() → Initialize IndexedDB cache
// 3. Migration Check → Transfer old localStorage data if exists
// 4. DashboardCards.init() → Load dashboard widgets
// 5. Module Auto-Init → Each module initializes on DOMContentLoaded
```

### 2.3 Navigation System
- Single Page Application (SPA) architecture
- Tab-based navigation using `switchTab(tabId, title)` function
- Each module has a dedicated `<div id="view-{module}">` container
- Sidebar navigation with mobile-responsive toggle

---

## 3. STORAGE SYSTEM

### 3.1 Storage Abstraction Layer
```javascript
const Storage = {
    cache: {}, // In-memory cache for IndexedDB data
    
    init: async function() {
        // Initialize IndexedDB database
        // Create object stores for each module
    },
    
    save: function(key, data) {
        // Save to IndexedDB
        // Update in-memory cache
        // JSON.stringify data before storage
    },
    
    load: function(key) {
        // Load from in-memory cache (fast path)
        // Fallback to IndexedDB if not in cache
        // JSON.parse data after retrieval
    },
    
    remove: function(key) {
        // Delete from IndexedDB and cache
    },
    
    clearAll: function() {
        // Wipe all data with confirmation
    }
};
```

### 3.2 Data Keys Reference

| Module | Storage Key | Data Type | Description |
|--------|-------------|-----------|-------------|
| Task Tracker | `app_tasks` | Object | `{date: [tasks]}` |
| Task Tracker | `app_task_categories` | Array | Custom categories |
| Task Tracker | `app_history_stats` | Object | Deletion statistics |
| Goal Tracker | `goal_tracker_goals` | Array | Goal objects |
| Goal Tracker | `goal_tracker_logs` | Object | Activity logs |
| Goal Tracker | `global_canvas_tasks` | Array | Extracted canvas tasks |
| Habit Tracker | `antiplanner_habit_data` | Object | {goodHabits, badHabits, disciplineScore} |
| Subject Tracker | `planner_data` or `antiPlannerData` | Object | Study planner structure |
| Time Tracker | `time_logs` | Array | Time entries |
| Time Tracker | `time_limitations` | Array | Daily limits |
| Time Tracker | `tt_active_session` | Object | Live timer session |
| Time Tracker | `tt_silent_session` | Object | Silent timer session |
| Time Tracker | `tt_countdown_session` | Object | Countdown session |
| Canvas | `app_canvas_list` | Array | Canvas metadata |
| Canvas | `{canvasId}_nodes` | Array | Node positions/data |
| Canvas | `{canvasId}_edges` | Array | Connection data |
| Calendar | (Uses all above) | - | Aggregated view |

---

## 4. MODULE SPECIFICATIONS

### 4.1 DASHBOARD MODULE

#### Location: `/modules/dashboard/`

#### Components:
1. **index.js** - Sets up container structure
2. **cards.js** - Renders aggregated cards from all modules

#### Features:
- **Subject Tracker Card**: Shows today's active chapters with deadlines
- **Goal Tracker Card**: Displays canvas-mapped goals due today
- **Habit Tracker Card**: Split view of good/bad habits
- **Task Tracker Card**: 3-column priority board (High/Medium/Low)
- **Backup/Restore**: Export/import entire app data as JSON

#### Key Functions:
```javascript
DashboardCards = {
    init(): Setup styles, fetch data, render cards
    fetchData(): Load all module data into memory
    renderCards(): Generate HTML for all sections
    completeGoalTask(index): Mark goal complete with proof
    tickHabit(index): Increment habit repetition
    toggleTask(dateKey, taskIndex): Toggle task completion
    downloadLocalBackup(): Export all data as JSON file
    importLocalBackup(file): Import and restore backup
}
```

#### Date Handling:
- Uses ISO format `YYYY-MM-DD` for all date keys
- Supports alternate locale date formats for compatibility
- `makeDateString(year, month, day)` utility for consistent formatting

---

### 4.2 TASK TRACKER MODULE

#### Location: `/modules/task_tracker.js`

#### Core Features:
1. **Priority Boards**: High/Medium/Low columns
2. **Nested Subtasks**: Unlimited depth subtask hierarchy
3. **Ghost Cards**: Subtasks appear in their own priority column too
4. **Anti-Cheat System**: Prevents backdating completions
5. **History Snake Path**: Visual timeline of past days
6. **Next-Up Highlight**: Auto-highlights upcoming timed tasks
7. **Deletion Tracking**: Records quick vs late deletions

#### Data Structure:
```javascript
{
    "2024-01-15": [
        {
            id: "1705312345678",
            title: "Task Name",
            desc: "Description",
            priority: "high|medium|low",
            category: "Study|Work|Personal|Custom",
            deadline: "HH:MM" (optional),
            status: "In Progress|Completed",
            isExpanded: boolean,
            createdAt: timestamp,
            subtasks: [ /* same structure recursively */ ]
        }
    ]
}
```

#### Anti-Cheat Logic:
```javascript
// Prevent editing/completing tasks in past dates
if (currentDate < getTodayString()) {
    showShameMessage(); // Strict warning message
    return; // Block action
}

// Shame message explains:
// "You are lying to yourself by marking past tasks done"
// Available in English and Hindi
```

#### History Feature:
- **Snake Path View**: Capsules showing all dates with tasks
- **Detail View**: Shows completed/missed tasks per day
- **Deletion Records**: Tracks tasks deleted after 1 hour
- **Time Context Labels**: Past/Missed, Present/In Progress, Future/Scheduled

#### Next-Up Highlight:
```javascript
// Finds earliest未完成 task for current day
// Sorts by time, then by priority (high > medium > low)
// Expands parent tasks automatically
// Adds 'next-up-highlight' class with pulse animation
```

---

### 4.3 GOAL TRACKER MODULE

#### Location: `/modules/goal_tracker.js`

#### Core Features:
1. **Goal Creation**: Name, start date, deadline, pledge frequency
2. **Pledge System**: Daily/Weekly/Monthly commitment tracking
3. **Journey Grid**: Visual heatmap of work days (like GitHub contributions)
4. **Canvas Integration**: Auto-syncs tasks from linked canvas
5. **Penalty System**: -5% progress per missed target
6. **Edit History**: Tracks changes after 24 hours
7. **Proof System**: Requires proof when completing targets
8. **Auto-Archive**: Moves expired goals to history

#### Data Structure:
```javascript
{
    id: "goal_1705312345678",
    name: "Learn Python",
    startDate: "2024-01-01",
    deadline: "2024-12-31",
    pledge: "daily|weekly|monthly",
    createdAt: timestamp,
    editHistory: ["[timestamp] Modified: Name changed..."],
    monthlyTargets: [
        {
            id: "t_1705312345678",
            text: "Complete Chapter 1",
            dateRaw: "2024-01-15 to 2024-01-20" or "15 01 2024",
            isDone: boolean (for weekly/monthly),
            completedDates: ["2024-01-15", "2024-01-16"] (for daily),
            proof: "User entered proof text"
        }
    ]
}
```

#### Smart Pledge Logic:
```javascript
// Daily Pledge: Track completedDates array per target
if (pledge === 'daily') {
    isDone = completedDates.includes(viewDateStr);
}
// Weekly/Monthly: Single isDone flag
else {
    isDone = target.isDone;
}
```

#### Canvas Sync:
```javascript
// Automatically pulls tasks from linked canvas
autoSyncFromCanvas(goal) {
    const canvasTasks = Storage.load('global_canvas_tasks');
    const myTasks = canvasTasks.filter(t => t.canvasId === 'canvas_goal_' + goal.id);
    // Add missing tasks to goal.monthlyTargets
}
```

#### Journey Heatmap:
- Green box: Worked on goal that day
- Red border: Zero day (past date with no activity)
- Orange box: Today
- Gray box: Future date

---

### 4.4 HABIT TRACKER MODULE

#### Location: `/modules/habit_tracker.js`

#### Core Features:
1. **Discipline Score**: 0-100% based on habit performance
2. **Good Habits**: Track positive habits with repetition goals
3. **Bad Habits**: Track negative habits with trigger logging
4. **90-Day Grid**: Visual streak representation
5. **Challenge Mode**: Predefined challenges (75 Hard, Monk Mode, etc.)
6. **Edit History**: Full audit trail for habits
7. **24-Hour Delete Rule**: Recently created habits delete immediately, older ones go to history

#### Data Structure:
```javascript
{
    disciplineScore: 50, // Starting score
    goodHabits: [
        {
            name: "Morning Exercise",
            details: "Optional description",
            start: "2024-01-01",
            repetitions: 2, // Times per day
            history: {
                "2024-01-15": ["08:30 AM", "06:00 PM"] // Timestamps
            },
            createdAtTimestamp: timestamp,
            editHistory: [{time: timestamp, log: "Changed reps from 1 to 2"}]
        }
    ],
    badHabits: [
        {
            name: "Social Media",
            duration: "Since 2 years",
            history: {
                "2024-01-15": {
                    protected: boolean, // Shield activated
                    fails: [
                        {time: "02:30 PM", trigger: "Felt bored"}
                    ]
                }
            },
            createdAt: "2024-01-01",
            createdAtTimestamp: timestamp,
            editHistory: []
        }
    ],
    deletedGoodHabits: [], // Moved here after 24hrs
    deletedBadHabits: [],
    activeChallenge: null | {
        title: "75 Hard Challenge",
        tagline: "Mental Toughness",
        duration: 75,
        durationType: "Days",
        rules: ["Rule 1", "Rule 2"],
        progress: [false, false, ...], // Per day completion
        currentStep: 0
    }
}
```

#### Scoring System:
```javascript
updateScore(type) {
    if (type === 'good') score += 0.2;      // Per good habit completion
    if (type === 'bad') score -= 2.0;       // Per bad habit failure
    if (type === 'challenge_boost') score += 15.0;  // Challenge complete
    if (type === 'challenge_fail') score -= 10.0;   // Challenge failed
    // Clamped between 0-100
}
```

#### Streak Calculation:
```javascript
// Good Habit Streak: Count consecutive days meeting rep goal
calculateGoodStreak(history, reps, startDate) {
    // Start from today (or yesterday if not done yet)
    // Go backwards counting days where history[date].length >= reps
    // Stop at first miss or before startDate
}

// Bad Habit Streak: Count consecutive clean days
calculateBadStreak(history, startDate) {
    // Count days with no fails OR with shield protection
}
```

#### Shield Protection:
- User can activate shield for bad habits
- Protected day counts as success even without trigger
- Encourages proactive resistance

#### Challenge System:
**Predefined Challenges:**
- 75 Hard: Diet, 2 workouts, 4L water, 10 pages reading
- 66 Day: Build a habit
- Monk Mode: 90 days deep focus
- Dopamine Detox: 24 hours reset

**Custom Challenges:**
- User-defined name, purpose, rules, duration
- Sequential day completion required
- Any rule break resets to day 1

---

### 4.5 SUBJECT TRACKER MODULE

#### Location: `/modules/subject_tracker/`

#### Hierarchy Structure:
```
Subject
├── Chapter
│   ├── Topic
│   │   ├── Notes
│   │   ├── Questions (Recall System)
│   │   └── Revision Schedule
│   └── Custom Canvas
└── Study Sources
```

#### Components:

**index.js** - Controller
- Manages navigation state (currentSubjectId, currentChapterId)
- History mode toggle for read-only view
- Global event listeners

**ui.js** - Main Rendering
- Subject list view
- Chapter roadmap view
- Topic detail view
- Menu expansion/collapse system

**manager.js** - CRUD Operations
- Create/Read/Update/Delete subjects, chapters, topics
- Date range validation
- Data persistence

**chapter_roadmap.js** - Timeline View
- Visual chapter progression
- Start/end date mapping
- Progress indicators

**topic.js** - Topic Management
- Topic creation within chapters
- Linking to notes/questions

**notes.js** - Note Taking
- Rich text notes per topic
- Organization by topic

**question_recall.js** - Active Recall System
- Question bank per topic
- Self-testing interface
- Performance tracking

**revision.js** - Spaced Repetition
- Revision scheduling
- Due date calculations
- Completion tracking

**study_source.js** - Resource Management
- Book/video/article tracking
- Source categorization
- Progress through sources

**history.js** - Read-Only Archive
- Historical view of completed subjects
- Performance analytics
- No editing allowed

**custom_canvas.js** - Mind Mapping
- Mini canvas per chapter
- Visual note organization

**auto_mindmap.js** - Auto-generation
- Converts structured data to mind map nodes

#### Data Structure:
```javascript
{
    studyPlanner: [
        {
            id: "subj_123",
            title: "Mathematics",
            chapters: [
                {
                    id: "chap_456",
                    title: "Calculus",
                    startDateTime: "2024-01-01",
                    endDateTime: "2024-02-28",
                    topics: [
                        {
                            id: "topic_789",
                            title: "Limits",
                            notes: [...],
                            questions: [...],
                            revisionSchedule: {...}
                        }
                    ],
                    studySources: [...],
                    customCanvasId: "canvas_chap_456"
                }
            ]
        }
    ]
}
```

---

### 4.6 TIME TRACKER MODULE

#### Location: `/modules/time_tracker/`

#### Core Features:
1. **Live Timer**: Real-time stopwatch with category selection
2. **Silent Tracker**: Background timing without UI distraction
3. **Countdown Timer**: Pomodoro-style countdown
4. **Manual Entry**: Log past time sessions
5. **Daily Limits**: Set maximum time per category
6. **Timeline View**: Visual day/week timeline
7. **Universal Logs**: Aggregates time from all modules

#### Timer Modes:

**Live Timer:**
```javascript
{
    startTime: timestamp,
    category: "Subject Tracker",
    titleHint: "Mathematics > Calculus",
    warned: false,
    overtime: false
}
```

**Silent Tracker:**
```javascript
{
    startTime: timestamp,
    category: "Goal Tracker",
    titleHint: "Learn Python"
    // No UI updates, minimal distraction
}
```

**Countdown Timer:**
```javascript
{
    startTime: timestamp,
    category: "Task Tracker",
    titleHint: "Complete Assignment",
    totalMins: 25,
    warned: false
}
```

#### Data Structure:
```javascript
// Time Logs
[
    {
        id: "log_1705312345678",
        date: "2024-01-15",
        category: "Subject Tracker",
        durationMinutes: 45,
        title: "Calculus Practice",
        startTime: timestamp
    }
]

// Daily Limits
[
    {
        name: "Subject Tracker",
        limitMins: 480, // 8 hours
        isDaily: true
        // OR for one-day limit:
        // date: "2024-01-15"
    }
]
```

#### Integration Modal:
When user clicks timer from any module:
1. Shows context (category + current task)
2. Checks for existing active sessions
3. Offers: Live Timer / Silent Tracker / Countdown / Manual Entry
4. Prevents multiple simultaneous timers

#### Limit Enforcement:
```javascript
// After saving time log
if (totalMinsToday > limitMins) {
    showAlert("Daily Limit Exceeded!");
    // Shows how much over the limit
}
```

#### Color Coding:
```javascript
getColor(category) {
    const colors = {
        'Subject Tracker': '#bb86fc',
        'Goal Tracker': '#ffb86c',
        'Habit Tracker': '#4CAF50',
        'Task Tracker': '#2196F3',
        'Untracked': '#333333'
    };
    // Custom categories get hash-based color
}
```

---

### 4.7 CALENDAR MODULE

#### Location: `/modules/calendar.js`

#### Core Features:
1. **Monthly Grid View**: Standard calendar layout
2. **Task Badges**: Count indicator on each day
3. **Sidebar Detail Panel**: Shows all objectives for selected date
4. **Multi-Source Aggregation**: Pulls from all modules
5. **Past/Present/Future States**: Different styling based on date
6. **Priority Colors**: Task priorities reflected in display

#### Data Aggregation:
```javascript
getCombinedObjectives(dateStr) {
    return {
        subjects: [],    // From Subject Tracker
        goals: {},       // From Goal Tracker (grouped by goal name)
        habits: [],      // From Habit Tracker
        tasks: [],       // From Task Tracker
        canvases: []     // From Free Canvas
    };
}
```

#### Task Card States:
- **Deadline Card**: Red background (due on this day)
- **Done State**: Green background, strikethrough
- **Missed State**: Red tint (past date, not completed)
- **Priority Borders**: High=Red, Medium=Orange, Low=Blue

#### Nested Subtask Rendering:
```javascript
compileSubtasksHTML(subtasks, isPastDate) {
    // Recursive function
    // Indented display with dashed border
    // Individual completion states
}
```

#### Subject Tracker Integration:
- Shows chapter status: (Start), (In Progress), (Deadline)
- Only displays chapters whose date range includes selected date

#### Goal Tracker Integration:
- Groups tasks by parent goal name
- Shows both Canvas-mapped tasks and manual targets
- Respects date ranges from `dateRaw` field

#### Habit Tracker Integration:
- Calculates completion percentage for selected date
- Shows "X/Y Reps Done - Z%"
- Only shows habits that have started by selected date

---

### 4.8 FREE CANVAS MODULE

#### Location: `/modules/canvas/`

#### Core Features:
1. **Infinite Canvas**: Pan and zoom workspace
2. **Node System**: Draggable content cards
3. **Edge Connections**: Bezier curve connections
4. **Tag System**: #hashtags for organization
5. **Color Coding**: Custom node/edge colors
6. **Task Extraction**: Auto-creates tasks from tagged nodes
7. **History Undo/Redo**: Full action history

#### Node Structure:
```javascript
{
    id: 1,
    x: 100,
    y: 200,
    width: 200,
    height: 100,
    content: "Node text with #task tags",
    color: "#bb86fc",
    isExpanded: true
}
```

#### Edge Structure:
```javascript
{
    id: 1,
    fromNodeId: 1,
    toNodeId: 2,
    fromSide: 'right', // top, right, bottom, left
    toSide: 'left',
    label: "Connection label",
    color: "#ffffff"
}
```

#### Task Extraction Logic:
```javascript
extractGlobalTasks(canvasId, nodes) {
    const globalTasks = Storage.load('global_canvas_tasks') || [];
    
    nodes.forEach(node => {
        // Find #task tags in node content
        const taskMatches = node.content.match(/#task\s+(.+?)(?=#|$)/g);
        
        taskMatches.forEach(match => {
            // Parse task details
            // Extract date if present
            // Create task object:
            {
                id: "task_" + Date.now(),
                canvasId: canvasId,
                canvasName: canvasName,
                taskName: extractedText,
                dateRaw: parsedDate,
                isCompleted: false,
                proof: ""
            }
        });
    });
    
    Storage.save('global_canvas_tasks', globalTasks);
}
```

#### Canvas-Goal Linking:
- Canvas ID format: `canvas_goal_{goalId}`
- Tasks from these canvases auto-sync to Goal Tracker
- Appear in Goal Tracker's target list

#### Zoom/Pan System:
```javascript
// Transform applied to canvas container
transform: translate(panX, panY) scale(scale)

// Mouse wheel zoom
scale *= event.deltaY > 0 ? 0.9 : 1.1;
scale = Math.min(Math.max(0.1, scale), 5);

// Drag to pan
panX += event.movementX;
panY += event.movementY;
```

#### Bezier Connections:
```javascript
generateBezier(x1, y1, x2, y2, controlOffset) {
    // Calculate control points for smooth curve
    // Returns SVG path d attribute
    return `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`;
}
```

---

## 5. DATA STRUCTURES

### 5.1 Complete Schema Reference

#### App Tasks (Task Tracker)
```json
{
  "app_tasks": {
    "2024-01-15": [
      {
        "id": "string_timestamp",
        "title": "string",
        "desc": "string",
        "priority": "high|medium|low",
        "category": "string",
        "deadline": "HH:MM",
        "status": "In Progress|Completed",
        "isExpanded": "boolean",
        "createdAt": "number_timestamp",
        "subtasks": ["recursive_same_structure"]
      }
    ]
  }
}
```

#### Goal Tracker Goals
```json
{
  "goal_tracker_goals": [
    {
      "id": "string_unique",
      "name": "string",
      "startDate": "YYYY-MM-DD",
      "deadline": "YYYY-MM-DD",
      "pledge": "daily|weekly|monthly",
      "createdAt": "number_timestamp",
      "editHistory": ["string_log_entries"],
      "monthlyTargets": [
        {
          "id": "string_unique",
          "text": "string",
          "dateRaw": "DD MM YYYY to DD MM YYYY",
          "isDone": "boolean",
          "completedDates": ["YYYY-MM-DD"],
          "proof": "string"
        }
      ]
    }
  ]
}
```

#### Habit Tracker Data
```json
{
  "antiplanner_habit_data": {
    "disciplineScore": "number_0_to_100",
    "goodHabits": [
      {
        "name": "string",
        "details": "string",
        "start": "YYYY-MM-DD",
        "repetitions": "number",
        "history": {
          "YYYY-MM-DD": ["HH:MM AM/PM"]
        },
        "createdAtTimestamp": "number",
        "editHistory": [
          {
            "time": "number_timestamp",
            "log": "string"
          }
        ]
      }
    ],
    "badHabits": [
      {
        "name": "string",
        "duration": "string",
        "history": {
          "YYYY-MM-DD": {
            "protected": "boolean",
            "fails": [
              {
                "time": "HH:MM AM/PM",
                "trigger": "string"
              }
            ]
          }
        },
        "createdAt": "YYYY-MM-DD",
        "createdAtTimestamp": "number",
        "editHistory": ["object"]
      }
    ],
    "deletedGoodHabits": ["same_structure_with_deletedAt"],
    "deletedBadHabits": ["same_structure_with_deletedAt"],
    "activeChallenge": "null_or_object"
  }
}
```

#### Study Planner (Subject Tracker)
```json
{
  "planner_data": {
    "studyPlanner": [
      {
        "id": "string",
        "title": "string",
        "chapters": [
          {
            "id": "string",
            "title": "string",
            "startDateTime": "YYYY-MM-DD",
            "endDateTime": "YYYY-MM-DD",
            "topics": [
              {
                "id": "string",
                "title": "string",
                "notes": ["array"],
                "questions": ["array"],
                "revisionSchedule": "object"
              }
            ],
            "studySources": ["array"],
            "customCanvasId": "string"
          }
        ]
      }
    ]
  }
}
```

#### Time Logs
```json
{
  "time_logs": [
    {
      "id": "log_string",
      "date": "YYYY-MM-DD",
      "category": "string",
      "durationMinutes": "number",
      "title": "string",
      "startTime": "number_timestamp"
    }
  ]
}
```

#### Canvas Data
```json
{
  "app_canvas_list": [
    {
      "id": "canvas_data_number",
      "name": "string",
      "createdAt": "number_timestamp"
    }
  ],
  "canvas_data_123_nodes": [
    {
      "id": "number",
      "x": "number",
      "y": "number",
      "width": "number",
      "height": "number",
      "content": "string",
      "color": "hex_string",
      "isExpanded": "boolean"
    }
  ],
  "canvas_data_123_edges": [
    {
      "id": "number",
      "fromNodeId": "number",
      "toNodeId": "number",
      "fromSide": "top|right|bottom|left",
      "toSide": "top|right|bottom|left",
      "label": "string",
      "color": "hex_string"
    }
  ],
  "global_canvas_tasks": [
    {
      "id": "task_string",
      "canvasId": "string",
      "canvasName": "string",
      "taskName": "string",
      "dateRaw": "string_date_range",
      "isCompleted": "boolean",
      "proof": "string"
    }
  ]
}
```

---

## 6. INTEGRATION POINTS

### 6.1 Cross-Module Data Flow

```
┌─────────────────┐
│  Free Canvas    │
│  (Task Creator) │
└────────┬────────┘
         │ Extracts #task tags
         ▼
┌─────────────────┐
│ global_canvas_tasks │ ◄──────┐
└────────┬────────┘          │
         │                   │
         ├───────────────────┼──────────────────┐
         ▼                   ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐
│  Goal Tracker   │ │  Dashboard      │ │   Calendar   │
│  (via canvasId) │ │  (Cards View)   │ │  (Aggregated)│
└─────────────────┘ └─────────────────┘ └──────────────┘

┌─────────────────┐
│  Subject        │
│  Tracker        │
└────────┬────────┘
         │ Chapter dates
         ▼
┌─────────────────┐ ┌─────────────────┐
│  Dashboard      │ │   Calendar      │
│  Cards          │ │                 │
└─────────────────┘ └─────────────────┘

┌─────────────────┐
│  Time Tracker   │
│  (Universal)    │
└────────┬────────┘
         │ Collects from all modules
         ▼
┌─────────────────┐
│  Timeline View  │
│  Analytics      │
└─────────────────┘
```

### 6.2 Shared Utilities

**Date Formatting:**
```javascript
// Used across all modules
makeDateString(year, month, day) // Returns "YYYY-MM-DD"
parseFlexibleDate(string) // Handles multiple formats
getTodayString() // Returns current date string
```

**Storage Access:**
```javascript
// All modules use centralized Storage
Storage.save(key, data)
Storage.load(key)
Storage.remove(key)
```

**Modal System:**
```javascript
// Custom modal implementations vary by module
// Common pattern: overlay div + centered content box
```

---

## 7. BUSINESS LOGIC RULES

### 7.1 Anti-Cheat Rules (Task Tracker)

1. **Past Date Lock**: Cannot add/edit/complete tasks for past dates
2. **Shame Message**: Bilingual warning when attempting to cheat
3. **Instant Visual Feedback**: Checkbox reverts immediately on past date click
4. **Exception**: Viewing history is allowed, modification is blocked

### 7.2 24-Hour Rule (Habit Tracker)

1. **New Habits (< 24 hours)**: Delete removes completely
2. **Old Habits (> 24 hours)**: Delete moves to `deleted*Habits` array
3. **Purpose**: Prevent hiding poor track records
4. **History View**: Shows both active and deleted habits

### 7.3 Edit History Rules (Goal Tracker)

1. **First 24 Hours**: Edits are silent (no history logged)
2. **After 24 Hours**: All changes logged with timestamp
3. **Tracked Changes**: Name, dates, pledge frequency
4. **Display**: Edit history shown in goal detail view

### 7.4 Penalty System (Goal Tracker)

```javascript
expectedTargets = calculateExpectedBasedOnPledge(daysPassed)
penalty = max(0, expectedTargets - completedTargets) * 5
finalProgress = baseProgress - penalty
```

### 7.5 Challenge Reset Rule

1. **Sequential Completion**: Must complete day N before N+1
2. **Any Rule Break**: Resets entire challenge to day 1
3. **Confirmation Required**: "Followed ALL rules?" prompt
4. **Score Impact**: +15 for completion, -10 for failure

### 7.6 Time Limit Enforcement

1. **Check Trigger**: After every time log save
2. **Calculation**: Sum of today's logs for category
3. **Warning**: Alert if exceeds daily limit
4. **Soft Block**: Allows override but warns user

### 7.7 Ghost Card Logic (Task Tracker)

1. **Priority Mismatch**: If subtask priority ≠ parent priority
2. **Dual Display**: Show in both parent section AND own priority column
3. **Shared ID**: Same `data-task-id` for synchronized highlighting
4. **Visual Distinction**: Dashed border, source label

### 7.8 Canvas Task Extraction

1. **Tag Pattern**: `#task` followed by text
2. **Date Parsing**: Recognizes "DD MM YYYY" or "DD MM YYYY to DD MM YYYY"
3. **Deduplication**: Won't create duplicate tasks on re-extract
4. **Sync Direction**: One-way (Canvas → Tasks, not reverse)

### 7.9 Discipline Score Boundaries

```javascript
score = clamp(score, 0, 100)
// Minimum: 0%
// Maximum: 100%
// Starting: 50%
```

### 7.10 Migration Lock

```javascript
// One-time migration from old localStorage to IndexedDB
if (oldDataExists && !migrationDone) {
    migrate();
    localStorage.setItem("migration_done", "true"); // Lock
    location.reload();
}
// Never runs again after first successful migration
```

---

## 8. IMPLEMENTATION CHECKLIST

To recreate this exact application:

### Phase 1: Foundation
- [ ] Create index.html with sidebar navigation
- [ ] Implement Storage.js with IndexedDB wrapper
- [ ] Create app.js router with switchTab function
- [ ] Set up CSS variables and global styles

### Phase 2: Core Modules
- [ ] Task Tracker with anti-cheat system
- [ ] Goal Tracker with pledge system
- [ ] Habit Tracker with discipline score
- [ ] Dashboard cards aggregation

### Phase 3: Advanced Features
- [ ] Subject Tracker hierarchy
- [ ] Time Tracker with multiple timer modes
- [ ] Calendar aggregation view
- [ ] Free Canvas with node/edge system

### Phase 4: Integration
- [ ] Cross-module data sync
- [ ] Canvas task extraction
- [ ] Universal time logging
- [ ] Backup/restore functionality

### Phase 5: Polish
- [ ] Mobile responsive CSS
- [ ] History views for all modules
- [ ] Edit tracking systems
- [ ] Performance optimization

---

## 9. KEY DESIGN PATTERNS

### 9.1 Module Pattern (IIFE)
```javascript
const ModuleName = (function() {
    let privateState = {};
    
    function privateHelper() {}
    
    return {
        publicMethod() {}
    };
})();
```

### 9.2 Event Delegation
```javascript
// Instead of attaching listeners to each item
container.addEventListener('click', (e) => {
    const btn = e.target.closest('.action-btn');
    if (btn) handleAction(btn.dataset.id);
});
```

### 9.3 State-Driven Rendering
```javascript
function render() {
    const data = loadData();
    container.innerHTML = generateHTML(data);
}
// Any state change → saveData() → render()
```

### 9.4 Dependency Injection
```javascript
// Modules receive Storage, not import it
function init(storageInstance) {
    Storage = storageInstance;
}
```

---

## 10. PERFORMANCE CONSIDERATIONS

1. **Lazy Loading**: Modules initialize only when tab is opened
2. **Cache Layer**: In-memory cache before IndexedDB access
3. **Debounced Saves**: Batch rapid changes before persisting
4. **DOM Recycling**: Reuse containers instead of full re-renders
5. **Event Delegation**: Single listener vs many individual listeners

---

## END OF SPECIFICATION

This document contains complete specifications to recreate the Anti Planner 2 application exactly as implemented. All business logic, data structures, integration points, and edge cases are documented.
