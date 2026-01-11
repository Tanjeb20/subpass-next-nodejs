import { Router } from "express";
import { requireUser, supabaseAdmin, AuthedRequest } from "../middleware/auth";
import { createTaskSchema, updateTaskSchema } from "../validators/taskValidator";

const router = Router();

// All routes require auth
router.use(requireUser);

// GET /tasks - list my tasks
router.get("/", async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  return res.json(data);
});

// POST /tasks - create task
router.post("/", async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { title, description, status } = parsed.data;

  const { data, error } = await supabaseAdmin
    .from("tasks")
    .insert({ user_id: userId, title, description, status })
    .select("*")
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json(data);
});

// PUT /tasks/:id - update task
router.put("/:id", async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  
  if (Object.keys(parsed.data).length === 0) {
    return res.status(400).json({ error: "Provide at least one field to update." });
  }

  // Ensure user can only update own tasks (extra protection)
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Task not found" });

  return res.json(data);
});

// DELETE /tasks/:id - delete task
router.delete("/:id", async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;

  const { data, error } = await supabaseAdmin
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Task not found" });

  return res.json({ ok: true, deletedId: data.id });
});

export default router;
