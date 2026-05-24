import './style.css'

// TaskFlow - Unified State & Persistent Caching Engine
$(document).ready(function() {
    // Initialize Bootstrap Popovers
    var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'))
    var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
      return new bootstrap.Popover(popoverTriggerEl)
    })

    // Close popover when clicking anywhere else
    $(document).on('click', function (e) {
        if ($(e.target).data('bs-toggle') !== 'popover' && $(e.target).parents('.popover.show').length === 0) {
            $('[data-bs-toggle="popover"]').popover('hide');
        }
    });

    const getTodayStr = () => new Date().toISOString().split('T')[0];
    const getFutureDate = (days) => {
        const d = new Date();
        d.setDate(d.getDate() + days);
        return d.toISOString().split('T')[0];
    };
    
    const priorityWeights = { 'High': 3, 'Medium': 2, 'Low': 1 };
    const STORAGE_KEY = 'TaskFlow_HET@29';

    // --- 12 Predefined Baseline Mock Tasks ---
    const mockTasks = [
        { id: 101, title: "Cloud Database Architecture Sync", priority: "High", isCompleted: false, dueDate: getTodayStr(), dueTime: "09:00", deadlineTimestamp: new Date(`${getTodayStr()}T11:00`).getTime() },
        { id: 102, title: "API Endpoint Security Audit", priority: "High", isCompleted: true, dueDate: getTodayStr(), dueTime: "10:30", deadlineTimestamp: new Date(`${getTodayStr()}T12:00`).getTime() },
        { id: 103, title: "Frontend Performance Profiling", priority: "Medium", isCompleted: false, dueDate: getTodayStr(), dueTime: "14:00", deadlineTimestamp: new Date(`${getTodayStr()}T16:00`).getTime() },
        { id: 104, title: "Review UI Depth Shadows", priority: "Low", isCompleted: true, dueDate: getTodayStr(), dueTime: "16:30", deadlineTimestamp: new Date(`${getTodayStr()}T17:30`).getTime() },
        { id: 105, title: "Stakeholder Milestone Review", priority: "High", isCompleted: false, dueDate: getFutureDate(1), dueTime: "11:00", deadlineTimestamp: new Date(`${getFutureDate(1)}T13:00`).getTime() },
        { id: 106, title: "Dependency Tree Tree-Shaking", priority: "Medium", isCompleted: false, dueDate: getFutureDate(1), dueTime: "15:00", deadlineTimestamp: new Date(`${getFutureDate(1)}T17:00`).getTime() },
        { id: 107, title: "Legacy Code Refactoring", priority: "Low", isCompleted: false, dueDate: getFutureDate(2), dueTime: "09:30", deadlineTimestamp: new Date(`${getFutureDate(2)}T13:30`).getTime() },
        { id: 108, title: "Unit Test Coverage Expansion", priority: "Medium", isCompleted: true, dueDate: getFutureDate(3), dueTime: "10:00", deadlineTimestamp: new Date(`${getFutureDate(3)}T12:00`).getTime() },
        { id: 109, title: "Productivity Heatmap Expansion", priority: "High", isCompleted: false, dueDate: getFutureDate(4), dueTime: "13:00", deadlineTimestamp: new Date(`${getFutureDate(4)}T15:00`).getTime() },
        { id: 110, title: "Quarterly Strategy Document", priority: "Medium", isCompleted: false, dueDate: getFutureDate(5), dueTime: "10:00", deadlineTimestamp: new Date(`${getFutureDate(5)}T12:00`).getTime() },
        { id: 111, title: "SVG Icon Set Optimization", priority: "Low", isCompleted: true, dueDate: getFutureDate(7), dueTime: "11:00", deadlineTimestamp: new Date(`${getFutureDate(7)}T12:00`).getTime() },
        { id: 112, title: "Infrastructure Scalability Test", priority: "High", isCompleted: false, dueDate: getFutureDate(10), dueTime: "08:00", deadlineTimestamp: new Date(`${getFutureDate(10)}T16:00`).getTime() }
    ];

    // Execution State
    let tasks = []; 
    let pendingTaskTitle = '';
    let currentView = 'Inbox';
    let selectedAnalyticsMonth = getTodayStr().substring(0, 7);

    const updateCache = () => {
        if (tasks.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        }
    };

    // 2. Core Render Function
    function renderTasks() {
        const $mainArea = $('#mainContentArea');
        $mainArea.empty().append(`
            <h3 id="viewHeader" class="fw-bold mb-3">${currentView}</h3>
            <p id="viewSubheader" class="text-muted small mb-4">Manage your ${currentView.toLowerCase()} workflow and priorities.</p>
            <div id="tasksListContainer" class="d-flex flex-column gap-2"></div>
        `);

        const $taskList = $('#tasksListContainer');
        const now = Date.now();
        const todayStr = getTodayStr();

        let filteredTasks = tasks.filter(task => {
            if (currentView === 'Inbox') return true;
            if (currentView === 'Today') return task.dueDate === todayStr;
            if (currentView === 'Upcoming') return task.dueDate && task.dueDate > todayStr;
            return true;
        });

        filteredTasks.sort((a, b) => {
            if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
            if (a.dueDate !== b.dueDate) {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return a.dueDate.localeCompare(b.dueDate);
            }
            return priorityWeights[b.priority] - priorityWeights[a.priority];
        });

        if (filteredTasks.length === 0) {
            $taskList.append(`<div class="text-muted p-4 text-center">No tasks in ${currentView.toLowerCase()}. Log in to synchronize your workspace.</div>`);
            updateFloatingHud();
            return;
        }

        filteredTasks.forEach(task => {
            let remainingText = '';
            let remainingClass = 'text-muted';
            if (task.deadlineTimestamp) {
                const diff = task.deadlineTimestamp - now;
                if (diff < 0) { remainingText = 'Overdue'; remainingClass = 'text-danger fw-bold'; }
                else if (diff > 3600000) { remainingText = `${Math.floor(diff / 3600000)}h remaining`; }
                else { remainingText = `${Math.floor(diff / 60000)}m remaining`; }
            }

            const priorityClass = `priority-${task.priority.toLowerCase()}-task`;
            $taskList.append(`
                <div class="task-item list-group-item d-flex align-items-center ${task.isCompleted ? 'completed' : ''} ${priorityClass}" data-id="${task.id}" style="min-height: 75px; padding: 1rem 1.25rem;">
                    <div class="task-checkbox ${task.isCompleted ? 'checked' : ''}"></div>
                    <div class="task-content flex-grow-1 ms-2">
                        <div class="task-title fw-bold" style="font-size: 1.05rem;">
                            ${task.title}
                            ${remainingText ? `<span class="${remainingClass} ms-2 small remaining-text" style="font-size: 0.8rem;">(${remainingText})</span>` : ''}
                        </div>
                        <div class="task-metadata d-flex align-items-center mt-1">
                            ${task.dueTime ? `<small class="text-muted d-flex align-items-center me-3"><i class="bi bi-clock me-1"></i>${task.dueTime}</small>` : ''}
                            ${task.dueDate ? `<small class="text-muted d-flex align-items-center"><i class="bi bi-calendar-event me-1"></i>${task.dueDate}</small>` : ''}
                        </div>
                    </div>
                    <div class="task-priority-tag d-flex align-items-center ms-3 px-3 py-1 bg-light rounded-pill border">
                        <span class="priority-dot priority-${task.priority.toLowerCase()}"></span>
                        <small class="text-muted fw-bold text-uppercase" style="font-size: 0.65rem; letter-spacing: 0.5px;">${task.priority}</small>
                    </div>
                    <div class="delete-btn ms-3">
                        <i class="bi bi-trash3"></i>
                    </div>
                </div>
            `);
        });

        updateFloatingHud();
    }

    // 3. Analytics Render Function
    function renderAnalytics() {
        const $mainArea = $('#mainContentArea');
        $mainArea.empty();

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const year = "2026";
        const selectedMonthIdx = parseInt(selectedAnalyticsMonth.split('-')[1]) - 1;

        $mainArea.append(`
            <div class="analytics-wrapper">
                <div class="heatmap-card">
                    <div class="d-flex align-items-center justify-content-between w-100 mb-4">
                        <h4 class="fw-bold mb-0">Productivity Analytics</h4>
                        <select id="monthSelector" class="form-select w-auto shadow-sm">
                            ${monthNames.map((name, i) => `<option value="2026-${String(i + 1).padStart(2, '0')}" ${i === selectedMonthIdx ? 'selected' : ''}>${name} ${year}</option>`).join('')}
                        </select>
                    </div>
                    <div class="heatmap-grid"></div>
                    <div id="dayDetailContainer" class="day-detail-panel">
                        <span class="text-muted small">Click any active day square above to view specific task details.</span>
                    </div>
                    <div class="chart-container">
                        <h6 class="fw-bold mb-3">Weekly Productivity Trend</h6>
                        <div id="weeklyCharts"></div>
                    </div>
                </div>
            </div>
        `);

        const [currYear, currMonth] = selectedAnalyticsMonth.split('-').map(Number);
        const daysInMonth = new Date(currYear, currMonth, 0).getDate();
        const $grid = $('.heatmap-grid');
        let weeklyStats = [{t:0,c:0}, {t:0,c:0}, {t:0,c:0}, {t:0,c:0}, {t:0,c:0}];

        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${selectedAnalyticsMonth}-${String(i).padStart(2, '0')}`;
            const dayTasks = tasks.filter(t => t.dueDate === dateStr);
            const total = dayTasks.length;
            const completed = dayTasks.filter(t => t.isCompleted).length;
            const weekIdx = Math.min(4, Math.floor((i - 1) / 7));
            weeklyStats[weekIdx].t += total;
            weeklyStats[weekIdx].c += completed;

            let statusClass = 'day-empty';
            if (total > 0) {
                const p = (completed / total) * 100;
                if (p === 100) statusClass = 'day-perfect';
                else if (p >= 75) statusClass = 'day-high';
                else if (p > 0) statusClass = 'day-mediocre';
                else statusClass = 'day-failed';
            }
            $grid.append(`<div class="heatmap-day ${statusClass}" data-date="${dateStr}" data-total="${total}" data-completed="${completed}">${i}</div>`);
        }

        const $chartBox = $('#weeklyCharts');
        weeklyStats.forEach((s, idx) => {
            const p = s.t === 0 ? 0 : Math.round((s.c / s.t) * 100);
            $chartBox.append(`<div class="chart-row"><div class="chart-label">Week ${idx + 1}</div><div class="chart-bar-bg"><div class="chart-bar-fill" style="width: ${p}%"></div></div><div class="chart-value">${p}%</div></div>`);
        });

        updateFloatingHud();
    }

    // Navigation Handlers
    $('#inboxLink, #todayLink, #upcomingLink').on('click', function(e) {
        e.preventDefault();
        $('#floatingHudContainer').show();
        $('#sidebar .nav-link').removeClass('active');
        $(this).addClass('active');
        currentView = $(this).text().trim();
        renderTasks();
    });

    $('#analyticsLink').on('click', function(e) {
        e.preventDefault();
        $('#floatingHudContainer').hide();
        $('#sidebar .nav-link').removeClass('active');
        $(this).addClass('active');
        currentView = 'Analytics';
        renderAnalytics();
    });

    $('#aboutUsLink').on('click', function(e) {
        e.preventDefault();
        $('#floatingHudContainer').hide();
        $('#sidebar .nav-link').removeClass('active');
        $(this).addClass('active');
        currentView = 'About';
        const $main = $('#mainContentArea');
        $main.empty().append(`<div class="analytics-wrapper"><div class="heatmap-card text-start about-card"><h3 class="fw-bold mb-3 text-dark"><i class="bi bi-rocket-takeoff me-2"></i>About TaskFlow</h3><p class="text-muted mb-4">High-octane productivity engine for modern builders.</p><h5 class="fw-bold mb-2 text-dark">Core Engine Features</h5><ul class="text-muted mb-4 ps-3"><li class="mb-2"><strong>Persistence:</strong> Scoped LocalStorage caching engine.</li><li class="mb-2"><strong>Sorting:</strong> Multi-tier chronological urgency.</li><li class="mb-2"><strong>Analytics:</strong> Productivity heatmap trends.</li></ul></div></div>`);
    });

    $('#upcomingFeaturesLink').on('click', function(e) {
        e.preventDefault();
        $('#floatingHudContainer').hide();
        $('#sidebar .nav-link').removeClass('active');
        $(this).addClass('active');
        currentView = 'UpcomingFeatures';
        
        const $main = $('#mainContentArea');
        $main.empty().append(`
            <div class="analytics-wrapper">
                <div class="heatmap-card text-start about-card">
                    <h3 class="fw-bold mb-3 text-dark"><i class="bi bi-stars me-2 text-danger"></i>Next-Gen AI Roadmap</h3>
                    <p class="text-muted mb-4">A strategic look at the upcoming intelligent sub-systems and context engines planned for the next deployment phase of TaskFlow.</p>
                    
                    <div class="mb-4">
                        <h5 class="fw-bold text-dark mb-1"><i class="bi bi-cpu me-2"></i>1. Supabase Vector RAG Engine</h5>
                        <p class="text-muted small ps-4">Integrating pgvector embeddings to semantic search across historical task logs, allowing the workspace to answer natural language queries about past project execution timelines.</p>
                    </div>
                    
                    <div class="mb-4">
                        <h5 class="fw-bold text-dark mb-1"><i class="bi bi-chat-square-quote me-2"></i>2. LLM-Powered Omni-Bar Parsing</h5>
                        <p class="text-muted small ps-4">Upgrading the standard input line with a local LLM prompt compiler that automatically extracts complex natural scheduling strings (e.g., "Review server logs every Friday at 4pm until June") into structured database arrays instantly.</p>
                    </div>
                    
                    <div class="mb-4">
                        <h5 class="fw-bold text-dark mb-1"><i class="bi bi-graph-up-arrow me-2"></i>3. Predictive Velocity Analytics</h5>
                        <p class="text-muted small ps-4">Algorithmic trend engines that track your completion speed and habit streaks to autonomously forecast project delays or optimize personal execution workloads before burnout happens.</p>
                    </div>
                    
                    <div class="p-3 border rounded border-dashed text-center bg-light mt-4">
                        <span class="small text-secondary fw-semibold"><i class="bi bi-shield-check me-1"></i>All planned features will run via secure cloud environments with active Row-Level Security (RLS) constraints.</span>
                    </div>
                </div>
            </div>
        `);
    });

    $(document).on('change', '#monthSelector', function() { selectedAnalyticsMonth = $(this).val(); renderAnalytics(); });

    $(document).on('click', '.heatmap-day', function() {
        const d = $(this).data('date'), t = $(this).data('total'), c = $(this).data('completed');
        const r = t - c, p = t === 0 ? 0 : Math.round((c / t) * 100);
        let color = "#666";
        if (p === 100) color = "#2ea843"; else if (p >= 75) color = "#1e6b2b"; else if (p > 0) color = "#eb8909"; else if (t > 0) color = "#db4c3f";
        const dateObj = new Date(d);
        const formattedDate = dateObj.toLocaleDateString('default', { month: 'long', day: 'numeric' });
        $('#dayDetailContainer').html(`<span style="color: ${color}"><strong>${formattedDate} Summary:</strong> ${t} Total Tasks | ${c} Completed | ${r} Remaining</span>`);
    });

    function updateFloatingHud() {
        if (['Analytics', 'About', 'UpcomingFeatures'].includes(currentView)) return;
        const todayStr = getTodayStr();
        let contextTasks = [];
        let labelText = "";
        if (currentView === 'Today') { contextTasks = tasks.filter(t => t.dueDate === todayStr); labelText = "Today's Progress"; }
        else if (currentView === 'Upcoming') { contextTasks = tasks.filter(t => t.dueDate && t.dueDate > todayStr); labelText = "Upcoming Pipeline Progress"; }
        else { contextTasks = tasks; labelText = "Overall Progress"; }
        const total = contextTasks.length, completed = contextTasks.filter(t => t.isCompleted).length;
        const p = total === 0 ? 0 : Math.round((completed / total) * 100);
        $('#hudPercentageText').text(`${p}% - ${labelText}`);
        $('#hudProgressBar').css('width', `${p}%`);
        if (p <= 10) $('#hudProgressBar').css('background-color', '#db4c3f');
        else if (p < 90) $('#hudProgressBar').css('background-color', '#eb8909');
        else $('#hudProgressBar').css('background-color', '#2ea843');
    }

    // --- Authentication & Simulation ---
    $('#navLoginBtn').on('click', function() { $('#loginModalContainer').removeClass('d-none'); $('#loginErrorMessage').addClass('d-none'); });
    $('#closeLoginModalBtn').on('click', function() { $('#loginModalContainer').addClass('d-none'); $('#loginUsernameInput, #loginPasswordInput').val(''); });

    $('#submitLoginBtn').on('click', function() {
        const user = $('#loginUsernameInput').val().trim(), pass = $('#loginPasswordInput').val().trim();
        if (user === "HET@29" && pass === "123456789") {
            $('#loginModalContainer').addClass('d-none');
            $('#dbLoadingOverlay').removeClass('d-none');
            $('#loadingStatusText').text("Synchronizing User Tables");
            setTimeout(() => { $('#loadingStatusText').text("Fetching Relational Task Rows..."); }, 750);
            setTimeout(() => {
                $('#dbLoadingOverlay').addClass('d-none');
                $('#navLoginBtn').addClass('d-none');
                $('#userProfileBadge').removeClass('d-none').addClass('d-flex');
                $('#loggedUserName').text("HET@29");
                
                let savedData = localStorage.getItem(STORAGE_KEY);
                if (savedData) tasks = JSON.parse(savedData);
                else { tasks = [...mockTasks]; updateCache(); }
                
                if (currentView === 'Analytics') renderAnalytics(); else renderTasks();
            }, 1500);
        } else {
            $('#loginUsernameInput, #loginPasswordInput').val('');
            $('#loginErrorMessage').removeClass('d-none');
        }
    });

    $('#navLogoutBtn').on('click', function() { $('#logoutConfirmationModal').removeClass('d-none'); });
    $('#confirmLogoutNoBtn').on('click', function() { $('#logoutConfirmationModal').addClass('d-none'); });

    $('#confirmLogoutYesBtn').on('click', function() {
        $('#logoutConfirmationModal').addClass('d-none');
        $('#dbLoadingOverlay').removeClass('d-none');
        $('#loadingStatusText').text('Disconnecting Session & Clearing State Token...');
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    });

    // Task Operations
    $('#omni-bar').on('keypress', function(e) {
        if (e.which === 13) {
            e.preventDefault();
            const title = $(this).val().trim();
            if (title) {
                pendingTaskTitle = title;
                $(this).val('');
                $('#task-date').val(getTodayStr());
                $('#task-time').val('');
                $('#taskDuration').val('');
                $('#priority-medium').prop('checked', true);
                $('#scheduleModal').modal('show');
            }
        }
    });

    $('#save-task-btn').on('click', function() {
        const d = $('#task-date').val() || getTodayStr(), t = $('#task-time').val() || '00:00', du = parseInt($('#taskDuration').val()) || 0, pr = $('input[name="priority"]:checked').val() || 'Medium';
        const ts = new Date(`${d}T${t}`).getTime() + (du * 3600000);
        tasks.unshift({id: Date.now(), title: pendingTaskTitle, dueDate: d, dueTime: t, durationHours: du, deadlineTimestamp: ts, priority: pr, isCompleted: false});
        updateCache();
        $('#scheduleModal').modal('hide');
        pendingTaskTitle = '';
        if (currentView === 'Analytics') renderAnalytics(); else renderTasks();
    });

    $('main').on('click', '.task-checkbox', function(e) {
        e.stopPropagation(); e.preventDefault();
        const id = $(this).closest('.task-item').data('id'), task = tasks.find(t => t.id === id);
        if (task) { task.isCompleted = !task.isCompleted; updateCache(); if (currentView !== 'Analytics') renderTasks(); else renderAnalytics(); }
    });

    $('main').on('click', '.delete-btn', function(e) {
        e.stopPropagation();
        const id = $(this).closest('.task-item').data('id');
        tasks = tasks.filter(t => t.id !== id);
        updateCache();
        if (currentView !== 'Analytics') renderTasks(); else renderAnalytics();
    });

    setInterval(() => { if (['Today', 'Upcoming'].includes(currentView)) renderTasks(); }, 60000);
    renderTasks();
});
