"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { apiFetch } from "../../../lib/api";

type Task = {
    id: string;
    title: string;
    description: string;
    status: "Pending" | "Completed";
    created_at: string;
};

export default function DashboardPage() {
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [error, setError] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editStatus, setEditStatus] = useState<"Pending" | "Completed">("Pending");


    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<"Pending" | "Completed">("Pending");

    const pendingCount = useMemo(() => tasks.filter(t => t.status === "Pending").length, [tasks]);

    async function loadTasks() {
        setError(null);
        const data = await apiFetch<Task[]>("/tasks");
        setTasks(data);
    }

    useEffect(() => {
        (async () => {
            const { data } = await supabase.auth.getSession();
            if (!data.session) {
                router.push("/login");
                return;
            }
            try {
                await loadTasks();
            } catch (e: any) {
                setError(e.message || "Failed to load tasks");
            } finally {
                setLoading(false);
            }
        })();
    }, [router]);

    function startEdit(t: Task) {
        setEditingId(t.id);
        setEditTitle(t.title);
        setEditDescription(t.description);
        setEditStatus(t.status);
    }

    function cancelEdit() {
        setEditingId(null);
        setEditTitle("");
        setEditDescription("");
        setEditStatus("Pending");
    }

    async function saveEdit(id: string) {
        setError(null);
        try {
            await apiFetch<Task>(`/tasks/${id}`, {
                method: "PUT",
                body: JSON.stringify({
                    title: editTitle,
                    description: editDescription,
                    status: editStatus
                })
            });
            cancelEdit();
            await loadTasks();
        } catch (e: any) {
            setError(e.message || "Failed to update task");
        }
    }


    async function onCreate(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        try {
            await apiFetch<Task>("/tasks", {
                method: "POST",
                body: JSON.stringify({ title, description, status })
            });

            setTitle("");
            setDescription("");
            setStatus("Pending");
            await loadTasks();
        } catch (e: any) {
            setError(e.message || "Failed to create task");
        }
    }

    async function onToggleStatus(task: Task) {
        setError(null);
        const newStatus: Task["status"] = task.status === "Pending" ? "Completed" : "Pending";

        try {
            await apiFetch<Task>(`/tasks/${task.id}`, {
                method: "PUT",
                body: JSON.stringify({ status: newStatus })
            });
            await loadTasks();
        } catch (e: any) {
            setError(e.message || "Failed to update task");
        }
    }

    async function onDelete(id: string) {
        setError(null);
        try {
            await apiFetch<{ ok: boolean; deletedId: string }>(`/tasks/${id}`, { method: "DELETE" });
            await loadTasks();
        } catch (e: any) {
            setError(e.message || "Failed to delete task");
        }
    }

    async function logout() {
        await supabase.auth.signOut();
        router.push("/login");
    }

    if (loading) {
        return <div className="p-6">Loading...</div>;
    }

    return (
        <div className="min-h-screen p-6 max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">Dashboard</h1>
                    <p className="text-sm">Pending tasks: {pendingCount}</p>
                </div>

                <button className="border rounded px-3 py-2" onClick={logout}>
                    Logout
                </button>
            </div>

            {error && (
                <div className="border rounded p-3">
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* Create Task */}
            <form onSubmit={onCreate} className="border rounded-lg p-4 space-y-3">
                <h2 className="text-lg font-medium">Create Task</h2>

                <div className="space-y-1">
                    <label className="text-sm">Title</label>
                    <input
                        className="w-full border rounded px-3 py-2"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Finish assignment"
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm">Description</label>
                    <textarea
                        className="w-full border rounded px-3 py-2"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add details..."
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm">Status</label>
                    <select
                        className="w-full border rounded px-3 py-2"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as "Pending" | "Completed")}
                    >
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>

                <button className="border rounded px-3 py-2" type="submit">
                    Add Task
                </button>
            </form>

            {/* Task List */}
            <div className="border rounded-lg p-4 space-y-3">
                <h2 className="text-lg font-medium">My Tasks</h2>

                {tasks.length === 0 ? (
                    <p className="text-sm">No tasks yet.</p>
                ) : (
                    <ul className="space-y-2">
                        {tasks.map((t) => (
                            <li key={t.id} className="border rounded p-3 space-y-3">
                                {editingId === t.id ? (
                                    <div className="space-y-3">
                                        <div className="space-y-1">
                                            <label className="text-sm">Title</label>
                                            <input
                                                className="w-full border rounded px-3 py-2"
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-sm">Description</label>
                                            <textarea
                                                className="w-full border rounded px-3 py-2"
                                                value={editDescription}
                                                onChange={(e) => setEditDescription(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-sm">Status</label>
                                            <select
                                                className="w-full border rounded px-3 py-2"
                                                value={editStatus}
                                                onChange={(e) => setEditStatus(e.target.value as "Pending" | "Completed")}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </div>

                                        <div className="flex gap-2">
                                            <button className="border rounded px-3 py-2" onClick={() => saveEdit(t.id)}>
                                                Save
                                            </button>
                                            <button className="border rounded px-3 py-2" onClick={cancelEdit}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-medium break-words">{t.title}</p>
                                            <p className="text-sm break-words">{t.description}</p>
                                            <p className="text-xs mt-1">Status: {t.status}</p>
                                        </div>

                                        <div className="flex gap-2 shrink-0">
                                            <button className="border rounded px-3 py-2" onClick={() => startEdit(t)}>
                                                Edit
                                            </button>
                                            <button className="border rounded px-3 py-2" onClick={() => onToggleStatus(t)}>
                                                Toggle
                                            </button>
                                            <button className="border rounded px-3 py-2" onClick={() => onDelete(t.id)}>
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>

                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
