"use client";

import { cn } from "@/lib/utils";
import { LayoutDashboard, CheckSquare, Target, Globe, Settings, BookText } from "lucide-react";
import { useAppStore } from "@/lib/store";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
    { icon: CheckSquare, label: "Tasks & Habits", id: "tasks" },
    { icon: Target, label: "Goals", id: "goals" },
    { icon: BookText, label: "Notes", id: "notes" },
    { icon: Globe, label: "Territories", id: "territories" },
];

export function Sidebar() {
    const { activeView, setActiveView } = useAppStore();

    return (
        <div className="w-64 h-full border-r border-border bg-card/50 flex flex-col p-4 space-y-8">
            <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                    V
                </div>
                <span className="text-xl font-bold tracking-tight">heyVit</span>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeView === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            )}
                        >
                            <Icon className="w-5 h-5" />
                            {item.label}
                        </button>
                    );
                })}
            </nav>

            <div className="pt-4 border-t border-border mt-auto">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-muted-foreground hover:bg-secondary hover:text-foreground text-sm font-medium">
                    <Settings className="w-5 h-5" />
                    Settings
                </button>
            </div>
        </div>
    );
}
