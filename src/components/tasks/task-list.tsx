"use client";

import { useAppStore, Task } from "@/lib/store";
import { CheckCircle2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function TaskList() {
    const { tasks, toggleTask } = useAppStore();

    const habits = tasks.filter((t) => t.type === "habit");
    const oneTime = tasks.filter((t) => t.type === "one-time");
    const cacheTasks = tasks.filter((t) => t.type === "cache");

    return (
        <div className="space-y-6">
            <TaskGroup title="Priority suggestions by Vit" tasks={oneTime} toggleTask={toggleTask} />
            <TaskGroup title="Daily Habits" tasks={habits} toggleTask={toggleTask} />
            <TaskGroup title="Lined up / Cache" tasks={cacheTasks} toggleTask={toggleTask} />
        </div>
    );
}

function TaskGroup({ title, tasks, toggleTask }: { title: string; tasks: Task[]; toggleTask: (id: string) => void }) {
    if (tasks.length === 0) return null;

    return (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold mb-4 text-foreground/90">{title}</h3>
            <div className="space-y-2">
                <AnimatePresence>
                    {tasks.map((task) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group cursor-pointer"
                            onClick={() => toggleTask(task.id)}
                        >
                            <button className="text-muted-foreground group-hover:text-primary transition-colors focus:outline-none">
                                {task.completed ? (
                                    <CheckCircle2 className="w-5 h-5 text-primary" />
                                ) : (
                                    <Circle className="w-5 h-5" />
                                )}
                            </button>
                            <div className="flex flex-col">
                                <span
                                    className={`text-sm font-medium transition-all ${task.completed ? "text-muted-foreground line-through" : "text-foreground"
                                        }`}
                                >
                                    {task.title}
                                </span>
                                {task.deadline && (
                                    <span className="text-xs text-muted-foreground mt-0.5">
                                        🗓️ {new Date(task.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
