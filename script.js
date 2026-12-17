
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");
const filterSection = document.querySelector(".filter-section");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");


// ==========================================
// 2. APPLICATION STATE
// ==========================================

// Retrieve saved tasks from Local Storage

const STORAGE_KEY = "myTodoTasks";

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );
    }

} catch (error) {
    console.error("Unable to load saved tasks:", error);
}


// Current filter
let currentFilter = "all";


// ==========================================
// 3. SAVE TASKS TO LOCAL STORAGE
// ==========================================

function saveTasks() {

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
        alert("Unable to save tasks. Check your browser storage.");
    }

}


// ==========================================
// 4. CREATE A NEW TASK
// ==========================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    // Check empty input
    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    // Create task object
    const newTask = {
        id: crypto.randomUUID(),
        text: taskText,
        completed: false
    };

    // Add task to array
    tasks.push(newTask);

    // Save and display
    saveTasks();
    renderTasks();

    // Clear input
    taskInput.value = "";
    taskInput.focus();

});


// ==========================================
// 5. DISPLAY TASKS (READ OPERATION)
// ==========================================

function renderTasks() {

    // Clear previous task elements
    taskList.innerHTML = "";

    // Apply selected filter
    let filteredTasks = tasks;

    if (currentFilter === "active") {

        filteredTasks = tasks.filter(task =>
            !task.completed
        );

    } else if (currentFilter === "completed") {

        filteredTasks = tasks.filter(task =>
            task.completed
        );

    }

    // Create task elements dynamically
    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");

        li.className = "task-item";

        li.dataset.id = task.id;

        if (task.completed) {
            li.classList.add("completed");
        }

        // Checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark " + task.text + " as completed");
        checkbox.dataset.action = "toggle";

        // Task text
        const span = document.createElement("span");

        span.className = "task-text";
        span.textContent = task.text;

        // Action buttons container
        const actions = document.createElement("div");

        actions.className = "task-actions";

        // Edit button
        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.setAttribute("aria-label", "Edit " + task.text);

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.setAttribute("aria-label", "Delete " + task.text);

        // Add buttons to action container
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        // Add all elements to list item
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(actions);

        // Add list item to task list
        taskList.appendChild(li);

    });

    // Update empty message
    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    // Update remaining task count
    updateTaskCount();

}


// ==========================================
// 6. UPDATE TASK COUNT
// ==========================================

function updateTaskCount() {

    const remainingTasks = tasks.filter(task =>
        !task.completed
    ).length;

    taskCount.textContent =
        remainingTasks + (remainingTasks === 1
            ? " task remaining"
            : " tasks remaining");

}


// ==========================================
// 7. EVENT DELEGATION - EDIT & DELETE
// ==========================================

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !taskList.contains(button)) {
        return;
    }

    const li = button.closest(".task-item");

    const taskId = li.dataset.id;

    const action = button.dataset.action;

    // Find selected task
    const task = tasks.find(task =>
        task.id === taskId
    );

    if (!task) {
        return;
    }

    // EDIT TASK
    if (action === "edit") {

        const updatedText = prompt(
            "Edit your task:",
            task.text
        );

        if (updatedText === null) {
            return;
        }

        const newText = updatedText.trim();

        if (newText === "") {
            alert("Task cannot be empty!");
            return;
        }

        // Update task
        task.text = newText;

        saveTasks();
        renderTasks();

    }


    // DELETE TASK
    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) {
            return;
        }

        // Remove task from array
        tasks = tasks.filter(task =>
            task.id !== taskId
        );

        saveTasks();
        renderTasks();

    }

});


// ==========================================
// 8. MARK TASK AS COMPLETED
// ==========================================

taskList.addEventListener("change", function(event) {

    if (
        event.target.matches('input[data-action="toggle"]')
    ) {

        const li = event.target.closest(".task-item");

        const taskId = li.dataset.id;

        const task = tasks.find(task =>
            task.id === taskId
        );

        if (!task) {
            return;
        }

        // Change completion status
        task.completed = event.target.checked;

        saveTasks();
        renderTasks();

    }

});


// ==========================================
// 9. FILTER TASKS
// ==========================================

filterSection.addEventListener("click", function(event) {

    const button = event.target.closest(".filter-btn");

    if (!button || !filterSection.contains(button)) {
        return;
    }

    // Change current filter
    currentFilter = button.dataset.filter;

    // Remove active class from all buttons
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    // Highlight selected filter
    button.classList.add("active");

    // Display filtered tasks
    renderTasks();

});


// ==========================================
// 10. CLEAR COMPLETED TASKS
// ==========================================

clearCompletedBtn.addEventListener("click", function() {

    const completedCount = tasks.filter(task =>
        task.completed
    ).length;

    if (completedCount === 0) {
        alert("There are no completed tasks!");
        return;
    }

    const confirmClear = confirm(
        "Are you sure you want to clear all completed tasks?"
    );

    if (!confirmClear) {
        return;
    }

    // Keep only active tasks
    tasks = tasks.filter(task =>
        !task.completed
    );

    saveTasks();
    renderTasks();

});


// ==========================================
// 11. INITIAL DISPLAY
// ==========================================

// Load and display saved tasks when page opens

renderTasks();
