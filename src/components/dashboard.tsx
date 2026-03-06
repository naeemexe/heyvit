"use client";

import { Sidebar } from "./layout/sidebar";
import { AgentWidget } from "./layout/agent-widget";
import { TaskList } from "./tasks/task-list";
import { GoalList } from "./goals/goal-list";
import { FocusTimer } from "./timer/focus-timer";
import { TerritoryMap } from "./territory/territory-map";
import { DeadlineSidebar } from "./tasks/deadline-sidebar";
import { ResourceStats } from "./dashboard/resource-stats";
import { MiniMapWidget } from "./territory/mini-map-widget";
import { PriorityTagsWidget } from "./dashboard/priority-tags-widget";
import { NotesView } from "./notes/notes-view";
import { useAppStore } from "@/lib/store";

export function Dashboard() {
    const { activeView } = useAppStore();

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-8 relative">
                <header className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2">Morning, Naeem</h1>
                        <p className="text-muted-foreground">Here is your focus for today.</p>
                    </div>
                    {activeView !== "territories" && <ResourceStats />}
                </header>

                {/* Dynamic Content Views */}
                {activeView === "territories" ? (
                    <div className="h-[calc(100vh-140px)] w-full">
                        <TerritoryMap />
                    </div>
                ) : activeView === "notes" ? (
                    <div className="h-[calc(100vh-140px)] w-full">
                        <NotesView />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        <div className="xl:col-span-2 space-y-6">
                            <TaskList />
                            <GoalList />
                        </div>
                        <div className="space-y-6">
                            <DeadlineSidebar />
                            <FocusTimer />
                            <MiniMapWidget />
                            <PriorityTagsWidget />
                        </div>
                    </div>
                )}

                <AgentWidget />
            </main>
        </div>
    );
}
