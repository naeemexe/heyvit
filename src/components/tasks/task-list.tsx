"use client";

import { useAppStore } from "@/lib/store";
import { CheckCircle2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function TaskList() {
    const { tasks, toggleTask } = useAppStore();

    const habits = tasks.filter((t) => t.type === "habit");
    const oneTime = tasks.filter((t) => t.type === "one-time");

    return (
        <div className="space-y-6">
            <TaskGroup title="Daily Habits" tasks={habits} toggleTask={toggleTask} />
            <TaskGroup title="Today's Tasks" tasks={oneTime} toggleTask={toggleTask} />
        </div>
    );
}

function TaskGroup({ title, tasks, toggleTask }: { title: string; tasks: any[]; toggleTask: (id: string) => void }) {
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
                            <span
                                className={`text-sm font-medium transition-all ${task.completed ? "text-muted-foreground line-through" : "text-foreground"
                                    }`}
                            >
                                {task.title}
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
