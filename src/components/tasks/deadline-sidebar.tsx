"use client";

import { useAppStore } from "@/lib/store";
import { CalendarClock } from "lucide-react";
import { format, isThisWeek, isToday, isTomorrow } from "date-fns";

export function DeadlineSidebar() {
    const { tasks } = useAppStore();

    // Filter tasks that have a deadline and aren't completed, sort by date
    const deadlines = tasks
        .filter(t => t.deadline && !t.completed)
        .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime());

    if (deadlines.length === 0) {
        return (
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-foreground/90">
                    <CalendarClock className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">Upcoming Deadlines</h3>
                </div>
                <p className="text-sm text-muted-foreground py-4 text-center">No upcoming deadlines. You&apos;re clear!</p>
            </div>
        );
    }

    const formatDeadline = (dateStr: Date) => {
        const date = new Date(dateStr);
        if (isToday(date)) return `Today, ${format(date, 'h:mm a')}`;
        if (isTomorrow(date)) return `Tomorrow, ${format(date, 'h:mm a')}`;
        if (isThisWeek(date)) return format(date, 'EEEE, h:mm a');
        return format(date, 'MMM do, h:mm a');
    };

    return (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4 text-foreground/90">
                <CalendarClock className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Upcoming Deadlines</h3>
            </div>

            <div className="space-y-3">
                {deadlines.map(task => (
                    <div key={task.id} className="flex flex-col gap-1 p-3 rounded-xl bg-muted/40 border border-border/50">
                        <span className="text-sm font-medium text-foreground">{task.title}</span>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                            <span>{formatDeadline(task.deadline!)}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
