
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Task = require("../models/Task");

const taskFields = new Set(["title", "description", "status", "priority", "dueDate"]);
const taskStatuses = new Set(["Pending", "In Progress", "Completed"]);
const taskPriorities = new Set(["Low", "Medium", "High"]);

function validateTaskPayload(body, { requireTitle = false } = {}) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Request body must be a JSON object" };
    }

    const hasField = field => Object.prototype.hasOwnProperty.call(body, field);

    if (requireTitle && !hasField("title")) {
        return { error: "Task title is required" };
    }

    const fields = Object.keys(body);

    if (fields.length === 0) {
        return { error: "At least one task field must be provided" };
    }

    const unknownField = fields.find(field => !taskFields.has(field));

    if (unknownField) {
        return { error: `Unknown task field: ${unknownField}` };
    }

    const taskData = {};

    if (hasField("title")) {
        if (typeof body.title !== "string" || !body.title.trim()) {
            return { error: "Task title must be a non-empty string" };
        }

        if (body.title.trim().length > 120) {
            return { error: "Task title must be 120 characters or fewer" };
        }

        taskData.title = body.title.trim();
    }

    if (hasField("description")) {
        if (typeof body.description !== "string") {
            return { error: "Task description must be a string" };
        }

        if (body.description.trim().length > 1000) {
            return { error: "Task description must be 1000 characters or fewer" };
        }

        taskData.description = body.description.trim();
    }

    if (hasField("status")) {
        if (typeof body.status !== "string" || !taskStatuses.has(body.status)) {
            return { error: "Status must be Pending, In Progress, or Completed" };
        }

        taskData.status = body.status;
    }

    if (hasField("priority")) {
        if (typeof body.priority !== "string" || !taskPriorities.has(body.priority)) {
            return { error: "Priority must be Low, Medium, or High" };
        }

        taskData.priority = body.priority;
    }

    if (hasField("dueDate")) {
        if (body.dueDate === null) {
            taskData.dueDate = null;
        } else if (typeof body.dueDate !== "string") {
            return { error: "Due date must be a YYYY-MM-DD string or null" };
        } else {
            const datePattern = /^\d{4}-\d{2}-\d{2}$/;
            const parsedDate = new Date(`${body.dueDate}T00:00:00.000Z`);

            if (
                !datePattern.test(body.dueDate) ||
                Number.isNaN(parsedDate.getTime()) ||
                parsedDate.toISOString().slice(0, 10) !== body.dueDate
            ) {
                return { error: "Due date must be a valid YYYY-MM-DD date" };
            }

            taskData.dueDate = parsedDate;
        }
    }

    return { data: taskData };
}

function sendTaskError(res, error) {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            message: "The database is temporarily unavailable. Please try again."
        });
    }

    if (error instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({ message: "Task data is invalid." });
    }

    if (error instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: "A task ID or field value is invalid." });
    }

    console.error("Task API operation failed:", error.name || "Error");
    return res.status(500).json({ message: "Unable to complete the task request." });
}

// 1. Get all tasks
router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.status(200).json(tasks);
    } catch (error) {
        sendTaskError(res, error);
    }
});

// 2. Add a new task
router.post("/", async (req, res) => {
    try {
        const validation = validateTaskPayload(req.body, { requireTitle: true });

        if (validation.error) {
            return res.status(400).json({ message: validation.error });
        }

        const newTask = new Task(validation.data);

        const savedTask = await newTask.save();

        res.status(201).json(savedTask);
    } catch (error) {
        sendTaskError(res, error);
    }
});

// 3. Update a task
router.put("/:id", async (req, res) => {
    try {
        const validation = validateTaskPayload(req.body);

        if (validation.error) {
            return res.status(400).json({ message: validation.error });
        }

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            validation.data,
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(updatedTask);
    } catch (error) {
        sendTaskError(res, error);
    }
});

// 4. Delete a task
router.delete("/:id", async (req, res) => {
    try {
        const deletedTask = await Task.findByIdAndDelete(req.params.id);

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        sendTaskError(res, error);
    }
});

module.exports = router;
