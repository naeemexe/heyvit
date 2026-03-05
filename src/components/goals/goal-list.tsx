"use client";

import { useAppStore } from "@/lib/store";
import { Target, TrendingUp, Calendar, Zap, Clock } from "lucide-react";

export function GoalList() {
    const { tasks } = useAppStore();
    const goals = tasks.filter((t) => t.type === "long-term");

    const segments = [
        { id: "week", label: "This Week", icon: Clock },
        { id: "month", label: "This Month", icon: Calendar },
        { id: "quarter", label: "This Quarter", icon: TrendingUp },
        { id: "year", label: "This Year", icon: Target },
    ];

    return (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm h-full">
            <div className="flex items-center gap-2 mb-6">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground/90">Long-term Visions</h3>
            </div>

            <div className="space-y-6">
                {segments.map((segment) => {
                    const segmentGoals = goals.filter((g) => g.segment === segment.id);
                    const Icon = segment.icon;

                    return (
                        <div key={segment.id} className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                <Icon className="w-4 h-4" />
                                {segment.label}
                            </div>

                            {segmentGoals.length > 0 ? (
                                <div className="space-y-2">
                                    {segmentGoals.map((goal) => (
                                        <div
                                            key={goal.id}
                                            className="p-3 bg-muted/30 border border-border/50 rounded-xl flex items-center gap-3"
                                        >
                                            <div className={`w-1.5 h-1.5 rounded-full ${goal.completed ? "bg-primary" : "bg-muted-foreground"}`} />
                                            <span className={`text-sm ${goal.completed ? "text-muted-foreground line-through" : ""}`}>
                                                {goal.title}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-xs text-muted-foreground/50 pl-6 border-l-2 border-border/50 ml-2 py-1">
                                    No visions set. Ask Vit to add one!
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
