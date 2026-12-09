
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    createTask,
    getTasks,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

// Create a task
router.post("/", verifyToken, createTask);

// View all tasks
router.get("/", verifyToken, getTasks);

// Update a task
router.put("/:id", verifyToken, updateTask);

// Delete a task
router.delete("/:id", verifyToken, deleteTask);

module.exports = router;
