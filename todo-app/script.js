// Modern To-Do List App with Local Storage

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');
const currentDateEl = document.getElementById('currentDate');
const productivityRateEl = document.getElementById('productivityRate');
const clearAllBtn = document.getElementById('clearAllBtn');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');
const addExampleBtn = document.getElementById('addExampleBtn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const toastIcon = document.getElementById('toastIcon');
const toastClose = document.getElementById('toastClose');
const modal = document.getElementById('confirmationModal');
const modalMessage = document.getElementById('modalMessage');
const modalCancel = document.getElementById('modalCancel');
const modalConfirm = document.getElementById('modalConfirm');
const modalClose = document.getElementById('modalClose');
const priorityButtons = document.querySelectorAll('.priority-btn');
const sortDateBtn = document.getElementById('sortDateBtn');
const sortPriorityBtn = document.getElementById('sortPriorityBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const resetBtn = document.getElementById('resetBtn');

// App State
let tasks = [];
let currentFilter = 'all';
let currentPriority = 'medium';
let sortBy = 'date';
let taskToDelete = null;

// Initialize app
function initApp() {
    // Load tasks from localStorage
    loadTasks();
    
    // Set current date
    updateCurrentDate();
    
    // Set up event listeners
    setupEventListeners();
    
    // Update statistics
    updateStats();
    
    // Render tasks
    renderTasks();
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('taskFlowTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('taskFlowTasks', JSON.stringify(tasks));
    updateStats();
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
    productivityRateEl.textContent = `${productivity}%`;
    
    // Update empty state visibility
    emptyState.style.display = total === 0 ? 'block' : 'none';
}

// Update current date display
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    currentDateEl.textContent = now.toLocaleDateString('en-US', options);
}

// Set up event listeners
function setupEventListeners() {
    // Add task on button click
    addTaskBtn.addEventListener('click', addTask);
    
    // Add task on Enter key
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // Clear all tasks
    clearAllBtn.addEventListener('click', () => {
        if (tasks.length > 0) {
            showModal('Are you sure you want to delete all tasks?', () => {
                tasks = [];
                saveTasks();
                renderTasks();
                showToast('All tasks deleted successfully', 'success');
            });
        } else {
            showToast('No tasks to delete', 'warning');
        }
    });
    
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentFilter = button.dataset.filter;
            renderTasks();
        });
    });
    
    // Search input
    searchInput.addEventListener('input', () => {
        renderTasks();
    });
    
    // Add example tasks
    addExampleBtn.addEventListener('click', addExampleTasks);
    
    // Priority buttons
    priorityButtons.forEach(button => {
        button.addEventListener('click', () => {
            priorityButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentPriority = button.dataset.priority;
        });
    });
    
    // Sort buttons
    sortDateBtn.addEventListener('click', () => {
        sortBy = 'date';
        sortTasks();
        renderTasks();
        showToast('Tasks sorted by date', 'info');
    });
    
    sortPriorityBtn.addEventListener('click', () => {
        sortBy = 'priority';
        sortTasks();
        renderTasks();
        showToast('Tasks sorted by priority', 'info');
    });
    
    // Toast close button
    toastClose.addEventListener('click', () => {
        toast.classList.remove('show');
    });
    
    // Modal buttons
    modalCancel.addEventListener('click', closeModal);
    modalClose.addEventListener('click', closeModal);
    
    // Export/Import/Reset buttons
    exportBtn.addEventListener('click', exportTasks);
    importBtn.addEventListener('click', importTasks);
    resetBtn.addEventListener('click', resetApp);
    
    // Click outside modal to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Add a new task
function addTask() {
    const text = taskInput.value.trim();
    
    // Validate input
    if (!text) {
        showToast('Please enter a task', 'warning');
        taskInput.focus();
        return;
    }
    
    if (text.length > 100) {
        showToast('Task is too long (max 100 characters)', 'warning');
        return;
    }
    
    // Create new task object
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: currentPriority,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Add to tasks array
    tasks.push(newTask);
    
    // Save to localStorage
    saveTasks();
    
    // Clear input
    taskInput.value = '';
    taskInput.focus();
    
    // Render tasks
    renderTasks();
    
    // Show success message
    showToast('Task added successfully!', 'success');
}

// Add example tasks
function addExampleTasks() {
    const exampleTasks = [
        {
            text: 'Complete project documentation',
            priority: 'high'
        },
        {
            text: 'Buy groceries for the week',
            priority: 'medium'
        },
        {
            text: 'Schedule dentist appointment',
            priority: 'low'
        },
        {
            text: 'Read 20 pages of current book',
            priority: 'medium'
        },
        {
            text: 'Plan weekend trip with family',
            priority: 'high'
        }
    ];
    
    exampleTasks.forEach(task => {
        tasks.push({
            id: Date.now() + Math.random(),
            text: task.text,
            completed: false,
            priority: task.priority,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
    });
    
    saveTasks();
    renderTasks();
    showToast('Example tasks added!', 'success');
}

// Sort tasks
function sortTasks() {
    if (sortBy === 'date') {
        tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        tasks.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
    }
}

// Render tasks based on filter and search
function renderTasks() {
    // Clear tasks list
    tasksList.innerHTML = '';
    
    // Filter tasks
    let filteredTasks = [...tasks];
    
    // Apply status filter
    if (currentFilter === 'pending') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }
    
    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task => 
            task.text.toLowerCase().includes(searchTerm)
        );
    }
    
    // Sort tasks
    if (sortBy === 'date') {
        filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filteredTasks.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
    }
    
    // Create task elements
    if (filteredTasks.length === 0) {
        if (searchTerm) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-search"></i>
                    </div>
                    <h3>No matching tasks</h3>
                    <p>No tasks found matching "${searchTerm}"</p>
                </div>
            `;
        }
        return;
    }
    
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
}

// Create task element
function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskElement.dataset.id = task.id;
    
    // Format date
    const date = new Date(task.createdAt);
    const formattedDate = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
    
    // Priority colors
    const priorityColors = {
        low: '#16a34a',
        medium: '#d97706',
        high: '#dc2626'
    };
    
    taskElement.innerHTML = `
        <div class="task-checkbox ${task.completed ? 'checked' : ''}">
            <i class="fas fa-check"></i>
        </div>
        <div class="task-content">
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-meta">
                <span class="task-date">
                    <i class="far fa-calendar"></i>
                    ${formattedDate}
                </span>
                <span class="task-priority ${task.priority}">
                    <i class="fas fa-flag" style="color: ${priorityColors[task.priority]}"></i>
                    ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                </span>
            </div>
        </div>
        <div class="task-actions">
            <button class="task-action-btn edit-btn" title="Edit task">
                <i class="fas fa-edit"></i>
            </button>
            <button class="task-action-btn delete-btn" title="Delete task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add event listeners to task element
    const checkbox = taskElement.querySelector('.task-checkbox');
    const editBtn = taskElement.querySelector('.edit-btn');
    const deleteBtn = taskElement.querySelector('.delete-btn');
    
    // Toggle completion
    checkbox.addEventListener('click', () => toggleTaskCompletion(task.id));
    
    // Edit task
    editBtn.addEventListener('click', () => editTask(task.id));
    
    // Delete task
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return taskElement;
}

// Toggle task completion
function toggleTaskCompletion(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        tasks[taskIndex].updatedAt = new Date().toISOString();
        saveTasks();
        renderTasks();
        
        const status = tasks[taskIndex].completed ? 'completed' : 'pending';
        showToast(`Task marked as ${status}`, 'info');
    }
}

// Edit task
function editTask(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex === -1) return;
    
    const task = tasks[taskIndex];
    const newText = prompt('Edit your task:', task.text);
    
    if (newText !== null && newText.trim() !== '') {
        if (newText.length > 100) {
            showToast('Task is too long (max 100 characters)', 'warning');
            return;
        }
        
        tasks[taskIndex].text = newText.trim();
        tasks[taskIndex].updatedAt = new Date().toISOString();
        saveTasks();
        renderTasks();
        showToast('Task updated successfully!', 'success');
    }
}

// Delete task
function deleteTask(taskId) {
    taskToDelete = taskId;
    const task = tasks.find(t => t.id === taskId);
    showModal(`Are you sure you want to delete "${task.text}"?`, confirmDeleteTask);
}

// Confirm task deletion
function confirmDeleteTask() {
    if (!taskToDelete) return;
    
    const taskIndex = tasks.findIndex(task => task.id === taskToDelete);
    if (taskIndex !== -1) {
        const taskText = tasks[taskIndex].text;
        tasks.splice(taskIndex, 1);
        saveTasks();
        renderTasks();
        showToast(`"${taskText}" deleted successfully`, 'info');
    }
    
    taskToDelete = null;
}

// Export tasks
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `taskflow-tasks-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Tasks exported successfully!', 'success');
}

// Import tasks
function importTasks() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(event) {
            try {
                const importedTasks = JSON.parse(event.target.result);
                
                // Validate imported data
                if (!Array.isArray(importedTasks)) {
                    throw new Error('Invalid file format');
                }
                
                // Merge with existing tasks
                tasks = [...tasks, ...importedTasks];
                saveTasks();
                renderTasks();
                showToast(`${importedTasks.length} tasks imported successfully!`, 'success');
            } catch (error) {
                showToast('Failed to import tasks. Invalid file format.', 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Reset app
function resetApp() {
    showModal('Are you sure you want to reset the app? This will delete all tasks and settings.', () => {
        tasks = [];
        localStorage.clear();
        renderTasks();
        showToast('App reset successfully', 'success');
    });
}

// Show modal
function showModal(message, confirmCallback) {
    modalMessage.textContent = message;
    modalConfirm.onclick = () => {
        confirmCallback();
        closeModal();
    };
    modal.classList.add('show');
}

// Close modal
function closeModal() {
    modal.classList.remove('show');
    taskToDelete = null;
}

// Show toast notification
function showToast(message, type = 'info') {
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    const colors = {
        success: '#4ade80',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    
    toastMessage.textContent = message;
    toastIcon.className = icons[type] || icons.info;
    toast.style.backgroundColor = colors[type] || colors.info;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);