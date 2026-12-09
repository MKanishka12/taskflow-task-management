
// =====================================
// TASKFLOW - COMPLETE SCRIPT
// =====================================

const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");

const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authButton = document.getElementById("authButton");
const authSwitch = document.getElementById("authSwitch");
const authMessage = document.getElementById("authMessage");

const nameGroup = document.getElementById("nameGroup");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const taskList = document.getElementById("taskList");
const addTaskBtn = document.querySelector(".add-task-btn");
const addTaskForm = document.getElementById("addTaskForm");
const cancelTaskBtn = document.getElementById("cancelTaskBtn");
const saveTaskBtn = document.getElementById("saveTaskBtn");

let isRegister = false;
let token = localStorage.getItem("taskflowToken");
let editingTaskId = null;

// =====================================
// HELPERS
// =====================================

function showAuthMessage(message, success = false) {
    authMessage.textContent = message;
    authMessage.style.color = success ? "#4ade80" : "#fb7185";
}

function showTaskMessage(message, success = false) {
    const messageElement = document.getElementById("taskMessage");
    messageElement.textContent = message;
    messageElement.style.color = success ? "#4ade80" : "#fb7185";
}

function getDateValue(value) {
    return value ? String(value).slice(0, 10) : "";
}

function resetTaskForm() {
    document.getElementById("taskTitle").value = "";
    document.getElementById("taskDescription").value = "";
    document.getElementById("taskPriority").value = "Medium";
    document.getElementById("taskDueDate").value = "";

    editingTaskId = null;
    saveTaskBtn.textContent = "Save Task";
    showTaskMessage("");
}

// =====================================
// LOGIN / REGISTER SWITCH
// =====================================

function switchAuthHandler(event) {
    event.preventDefault();

    isRegister = !isRegister;

    authTitle.textContent = isRegister ? "Create Account" : "Welcome Back!";
    authSubtitle.textContent = isRegister
        ? "Register to start managing your tasks."
        : "Login to manage your daily tasks.";

    authButton.textContent = isRegister ? "Register" : "Login";
    nameGroup.style.display = isRegister ? "block" : "none";

    authSwitch.innerHTML = isRegister
        ? 'Already have an account? <a href="#" id="switchAuth">Login</a>'
        : 'Don\'t have an account? <a href="#" id="switchAuth">Register</a>';

    showAuthMessage("");

    document.getElementById("switchAuth")
        .addEventListener("click", switchAuthHandler);
}

document.getElementById("switchAuth")
    .addEventListener("click", switchAuthHandler);

// =====================================
// AUTHENTICATION
// =====================================

authButton.addEventListener("click", async function () {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password || (isRegister && !name)) {
        showAuthMessage("Please fill in all required fields.");
        return;
    }

    const endpoint = isRegister
        ? "/api/auth/register"
        : "/api/auth/login";

    const body = isRegister
        ? { name, email, password }
        : { email, password };

    try {
        authButton.disabled = true;
        authButton.textContent = "Please wait...";
        showAuthMessage("");

        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Authentication failed.");
        }

        if (isRegister) {
            isRegister = false;

            authTitle.textContent = "Welcome Back!";
            authSubtitle.textContent = "Login to manage your daily tasks.";
            authButton.textContent = "Login";
            nameGroup.style.display = "none";

            authSwitch.innerHTML =
                'Don\'t have an account? <a href="#" id="switchAuth">Register</a>';

            document.getElementById("switchAuth")
                .addEventListener("click", switchAuthHandler);

            nameInput.value = "";
            passwordInput.value = "";

            showAuthMessage("Registration successful! Please login.", true);
        } else {
            if (!data.token) {
                throw new Error("Login token was not received.");
            }

            token = data.token;
            localStorage.setItem("taskflowToken", token);

            authSection.style.display = "none";
            dashboard.style.display = "flex";

            addLogoutButton();
            await loadTasks();
        }

    } catch (error) {
        console.error("Authentication error:", error);
        showAuthMessage(error.message);
    } finally {
        authButton.disabled = false;
        authButton.textContent = isRegister ? "Register" : "Login";
    }
});

// =====================================
// LOGOUT
// =====================================

function addLogoutButton() {
    if (document.getElementById("logoutBtn")) return;

    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;

    const button = document.createElement("button");
    button.id = "logoutBtn";
    button.textContent = "Logout";

    button.style.cssText =
        "margin:20px;width:85%;padding:12px;" +
        "background:#783545;color:white;border:0;" +
        "border-radius:8px;cursor:pointer;";

    button.addEventListener("click", logout);
    sidebar.appendChild(button);
}

function logout() {
    token = null;
    localStorage.removeItem("taskflowToken");


    dashboard.style.display = "none";
    authSection.style.display = "flex";

    emailInput.value = "";
    passwordInput.value = "";
    nameInput.value = "";

    isRegister = false;

    authTitle.textContent = "Welcome Back!";
    authSubtitle.textContent = "Login to manage your daily tasks.";
    authButton.textContent = "Login";
    nameGroup.style.display = "none";

    authSwitch.innerHTML =
        'Don\'t have an account? <a href="#" id="switchAuth">Register</a>';

    document.getElementById("switchAuth")
        .addEventListener("click", switchAuthHandler);

    showAuthMessage("");
    addTaskForm.style.display = "none";
    resetTaskForm();
}

// =====================================
// LOAD TASKS
// =====================================

async function loadTasks() {
    if (!token) return;

    taskList.innerHTML = "<p>Loading tasks...</p>";

    try {
        const response = await fetch("/api/tasks", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load tasks.");
        }

        const tasks = data.tasks || [];

        document.getElementById("totalTasks").textContent = tasks.length;

        document.getElementById("pendingTasks").textContent =
            tasks.filter(task => task.status === "Pending").length;

        document.getElementById("progressTasks").textContent =
            tasks.filter(task => task.status === "In Progress").length;

        document.getElementById("completedTasks").textContent =
            tasks.filter(task => task.status === "Completed").length;

        // Clear previous task cards
        taskList.innerHTML = "";

        if (tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <h3>No tasks yet</h3>
                    <p>Your tasks will appear here.</p>
                </div>`;
            return;
        }

        tasks.forEach(task => {
            const card = document.createElement("div");
            card.className = "task-card";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "No description";

            const details = document.createElement("div");
            details.className = "task-details";

            const priority = document.createElement("span");
            priority.textContent = "Priority: " + task.priority;

            const status = document.createElement("span");
            status.textContent = "Status: " + task.status;

            const dueDate = document.createElement("span");
            dueDate.textContent =
                "Due: " + (getDateValue(task.due_date) || "Not set");

            details.append(priority, status, dueDate);

            const actions = document.createElement("div");
            actions.style.cssText =
                "display:flex;gap:10px;flex-wrap:wrap;margin-top:15px;";

            // COMPLETE BUTTON
            const completeBtn = document.createElement("button");
            completeBtn.textContent =
                task.status === "Completed" ? "Completed" : "Complete";

            completeBtn.disabled = task.status === "Completed";

            completeBtn.addEventListener("click", () => {
                updateTask(task.id, {
                    title: task.title,
                    description: task.description || "",
                    status: "Completed",
                    priority: task.priority,
                    due_date: getDateValue(task.due_date) || null
                });
            });

            // EDIT BUTTON
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => editTask(task));

            // DELETE BUTTON
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => deleteTask(task.id));

            actions.append(completeBtn, editBtn, deleteBtn);
            card.append(title, description, details, actions);
            taskList.appendChild(card);
        });

    } catch (error) {
        console.error("Load tasks error:", error);
        taskList.textContent = error.message;
    }
}

// =====================================
// UPDATE TASK
// =====================================

async function updateTask(taskId, body) {
    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Task update failed.");
        }

        await loadTasks();

    } catch (error) {
        console.error("Update error:", error);
        alert(error.message);
    }
}

// =====================================
// EDIT TASK
// =====================================

function editTask(task) {
    const title = prompt("Enter task title:", task.title);
    if (title === null) return;

    if (!title.trim()) {
        alert("Task title cannot be empty.");
        return;
    }

    const description = prompt(
        "Enter task description:",
        task.description || ""
    );
    if (description === null) return;

    const priority = prompt(
        "Enter priority: Low, Medium, or High",
        task.priority
    );
    if (priority === null) return;

    const cleanPriority = priority.trim();

    if (!["Low", "Medium", "High"].includes(cleanPriority)) {
        alert("Priority must be Low, Medium, or High.");
        return;
    }

    const dueDate = prompt(
        "Enter due date (YYYY-MM-DD), or leave empty:",
        getDateValue(task.due_date)
    );
    if (dueDate === null) return;

    updateTask(task.id, {
        title: title.trim(),
        description: description.trim(),
        status: task.status,
        priority: cleanPriority,
        due_date: dueDate.trim() || null
    });
}

// =====================================
// DELETE TASK
// =====================================

async function deleteTask(taskId) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Task deletion failed.");
        }

        await loadTasks();

    } catch (error) {
        console.error("Delete error:", error);
        alert(error.message);
    }
}

// =====================================
// ADD TASK FORM
// =====================================

addTaskBtn.addEventListener("click", function () {
    resetTaskForm();
    addTaskForm.style.display = "block";
    document.getElementById("taskTitle").focus();
});

cancelTaskBtn.addEventListener("click", function () {
    addTaskForm.style.display = "none";
    resetTaskForm();
});

// =====================================
// CREATE TASK
// =====================================

saveTaskBtn.addEventListener("click", async function () {
    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();
    const priority = document.getElementById("taskPriority").value;
    const dueDate = document.getElementById("taskDueDate").value;

    if (!title) {
        showTaskMessage("Please enter a task title.");
        return;
    }

    const body = {
        title: title,
        description: description,
        priority: priority,
        due_date: dueDate || null
    };

    try {
        saveTaskBtn.disabled = true;
        saveTaskBtn.textContent = "Saving...";
        showTaskMessage("");

        const response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Task creation failed.");
        }

        resetTaskForm();
        addTaskForm.style.display = "none";

        await loadTasks();

    } catch (error) {
        console.error("Create task error:", error);
        showTaskMessage(error.message);
    } finally {
        saveTaskBtn.disabled = false;
        saveTaskBtn.textContent = "Save Task";
    }
});
// Restore login after browser refresh
if (token) {
    authSection.style.display = "none";
    dashboard.style.display = "flex";
    addLogoutButton();
    loadTasks();
}