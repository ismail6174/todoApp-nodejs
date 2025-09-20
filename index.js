import chalk from "chalk";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";

// ========== App Setup ==========
const app = express();
app.use(express.json());
app.use(cors());

// ========== MongoDB Connection ==========
const MONGODB_URI = `mongodb+srv://ismailshah:todoapp6174@cluster0.b9qsnlc.mongodb.net/`;

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log(chalk.greenBright("MongoDB connected")))
  .catch((err) => console.log(err));

// ========== Todo Schema ==========
const todoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const todoModel = mongoose.model("Todo", todoSchema);

// ========== Routes ==========

// Create todo
app.post("/api/todo", async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Title is required",
        status: false,
      });
    }

    const newTodo = await todoModel.create({ title });

    res.status(200).json({
      message: "Todo created successfully",
      data: newTodo,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
});

// Get all todos
app.get("/api/todo", async (req, res) => {
  try {
    const todos = await todoModel.find();
    res.status(200).json({ message: "All todos", data: todos });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
});

// Update todo (mark as completed or edit title)
app.put("/api/todo/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const updatedTodo = await todoModel.findByIdAndUpdate(
      id,
      { title, completed },
      { new: true }
    );

    if (!updatedTodo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(200).json({
      message: "Todo updated successfully",
      data: updatedTodo,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
});

// Delete todo
app.delete("/api/todo/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedTodo = await todoModel.findByIdAndDelete(id);

    if (!deletedTodo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(200).json({
      message: "Todo deleted successfully",
      data: deletedTodo,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({ message: "Todo app server running..." });
});

// ========== Start Server ==========
const PORT = 8000;
app.listen(PORT, () => {
  console.log(
    chalk.bgCyanBright.bold.italic(
      `Server is running on http://localhost:${PORT}`
    )
  );
});
