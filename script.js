  // DOM Elements
        const taskInput = document.getElementById("taskInput");
        const addBtn = document.getElementById("addBtn");
        const taskList = document.getElementById("taskList");
        const clearCompletedBtn = document.getElementById("clearCompletedBtn");
        
        let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
        let currentFilter = "all";

        // Save to Local Storage
        function saveToLocalStorage() {
            localStorage.setItem("tasks", JSON.stringify(tasks));
        }

        // Update Counter
        function updateCounter() {
            const total = tasks.length;
            const completed = tasks.filter(t => t.completed).length;
            const remaining = total - completed;
            
            document.getElementById("counter").innerHTML = `
                <span>📋 Total: ${total}</span>
                <span>✅ Completed: ${completed}</span>
                <span>⏳ Remaining: ${remaining}</span>
            `;
        }

        // Toggle Complete (with proper icon)
        function toggleComplete(index) {
            tasks[index].completed = !tasks[index].completed;
            saveToLocalStorage();
            renderTasks();
        }

        // Delete Task
        function deleteTask(index) {
            tasks.splice(index, 1);
            saveToLocalStorage();
            renderTasks();
        }

        // Toggle Star (with proper sorting: starred move to top, unstarred move to bottom)
        function toggleStar(index) {
            tasks[index].starred = !tasks[index].starred;
            
            // Sort: starred tasks first, then by original order
            const starredTasks = tasks.filter(t => t.starred);
            const unstarredTasks = tasks.filter(t => !t.starred);
            tasks = [...starredTasks, ...unstarredTasks];
            
            saveToLocalStorage();
            renderTasks();
        }

        // Get filtered tasks based on current filter
        function getFilteredTasks() {
            if (currentFilter === "completed") {
                return tasks.filter(task => task.completed);
            } else if (currentFilter === "pending") {
                return tasks.filter(task => !task.completed);
            }
            return tasks;
        }

        // Render Tasks
        function renderTasks() {
            const filteredTasks = getFilteredTasks();
            
            if (filteredTasks.length === 0) {
                taskList.innerHTML = '<div class="empty-message">🎯 No tasks here. Add one above!</div>';
                updateCounter();
                return;
            }

            taskList.innerHTML = "";
            
            filteredTasks.forEach((task, filteredIndex) => {
                // Find original index for operations
                const originalIndex = tasks.findIndex((t, idx) => 
                    t.text === task.text && t.completed === task.completed && t.starred === task.starred && idx === tasks.indexOf(t)
                );
                
                const li = document.createElement("li");
                li.className = "task";
                if (task.completed) {
                    li.classList.add("completed");
                }
                
                li.innerHTML = `
                    <span onclick="toggleComplete(${originalIndex})">${task.text}</span>
                    <div class="icons">
                        <span onclick="toggleStar(${originalIndex})">${task.starred ? "⭐" : "☆"}</span>
                        <span onclick="toggleComplete(${originalIndex})">${task.completed ? "✅" : "◯"}</span>
                        <span onclick="deleteTask(${originalIndex})">🗑️</span>
                    </div>
                `;
                
                taskList.appendChild(li);
            });
            
            updateCounter();
        }

        // Add Task
        function addTask() {
            const text = taskInput.value.trim();
            
            if (!text) {
                alert("Please enter a task!");
                return;
            }
            
            tasks.push({
                text: text,
                completed: false,
                starred: false
            });
            
            // Re-sort to maintain starred order
            const starredTasks = tasks.filter(t => t.starred);
            const unstarredTasks = tasks.filter(t => !t.starred);
            tasks = [...starredTasks, ...unstarredTasks];
            
            taskInput.value = "";
            saveToLocalStorage();
            renderTasks();
        }

        // Clear Completed Tasks
        function clearCompleted() {
            tasks = tasks.filter(task => !task.completed);
            saveToLocalStorage();
            renderTasks();
        }

        // Set Filter
        function setFilter(filter) {
            currentFilter = filter;
            
            // Update active button styling
            document.querySelectorAll('.filter-btn').forEach(btn => {
                if (btn.dataset.filter === filter) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            renderTasks();
        }

        // Event Listeners
        addBtn.addEventListener("click", addTask);
        taskInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") addTask();
        });
        clearCompletedBtn.addEventListener("click", clearCompleted);
        
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                setFilter(btn.dataset.filter);
            });
        });

        // Initial Render
        renderTasks();
        
        // Make functions global for onclick
        window.toggleComplete = toggleComplete;
        window.deleteTask = deleteTask;
        window.toggleStar = toggleStar;
   