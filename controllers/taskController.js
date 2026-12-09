
const db = require("../config/db");

// CREATE TASK
exports.createTask = async (req, res) => {
    try {
        const { title, description, priority, due_date } = req.body;

        if (!title) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO tasks
            (user_id, title, description, priority, due_date)
            VALUES (?, ?, ?, ?, ?)`,
            [
                req.user.id,
                title,
                description || null,
                priority || "Medium",
                due_date || null
            ]
        );

        res.status(201).json({
            message: "Task created successfully!",
            taskId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to create task"
        });
    }
};

// GET ALL TASKS
exports.getTasks = async (req, res) => {
    try {
        const [tasks] = await db.query(
            `SELECT * FROM tasks
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        res.json({
            message: "Tasks retrieved successfully!",
            tasks
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to retrieve tasks"
        });
    }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
    try {
        const { title, description, status, priority, due_date } = req.body;
        const { id } = req.params;

        const [result] = await db.query(
            `UPDATE tasks
             SET title = ?, description = ?, status = ?,
                 priority = ?, due_date = ?
             WHERE id = ? AND user_id = ?`,
            [
                title,
                description,
                status,
                priority,
                due_date || null,
                id,
                req.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to update task"
        });
    }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM tasks WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to delete task"
        });
    }
};



