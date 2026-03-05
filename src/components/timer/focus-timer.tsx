"use client";

import { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Coins, Disc, TreePine } from "lucide-react";
import { useAppStore } from "@/lib/store";

const resourceTypes = [
    { id: "gold", label: "Gold", icon: Coins, color: "text-yellow-500", bg: "bg-yellow-500/20" },
    { id: "silver", label: "Silver", icon: Disc, color: "text-gray-300", bg: "bg-gray-300/20" },
    { id: "wood", label: "Wood", icon: TreePine, color: "text-amber-700", bg: "bg-amber-700/20" },
] as const;

export function FocusTimer() {
    const { addResource, timerSettings, startTimer, stopTimer } = useAppStore();
    const [timeLeft, setTimeLeft] = useState(timerSettings.durationMinutes * 60);
    const [isActive, setIsActive] = useState(false);
    const [localResource, setLocalResource] = useState<"gold" | "silver" | "wood">(timerSettings.targetResource);

    useEffect(() => {
        setIsActive(timerSettings.isActive);
        setLocalResource(timerSettings.targetResource);
        if (timerSettings.isActive) {
            setTimeLeft(timerSettings.durationMinutes * 60);
        } else {
            setTimeLeft(timerSettings.durationMinutes * 60);
        }
    }, [timerSettings.triggerId, timerSettings.isActive, timerSettings.durationMinutes, timerSettings.targetResource]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((time) => time - 1);
            }, 1000);
        } else if (timeLeft === 0 && isActive) {
            setIsActive(false);
            stopTimer(); // Ensure store knows it's stopped
            addResource(timerSettings.targetResource, timerSettings.durationMinutes); // Reward!
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, addResource, timerSettings, stopTimer]);

    const handlePlayPause = () => {
        if (!isActive) {
            // Start the global timer with current settings
            startTimer(timeLeft / 60, localResource);
        } else {
            // Pause it
            setIsActive(false);
        }
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, "0");
        const s = (seconds % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    const progress = ((timerSettings.durationMinutes * 60 - timeLeft) / (timerSettings.durationMinutes * 60)) * 100;

    return (
        <div className="relative bg-zinc-900 border border-primary/20 rounded-2xl flex flex-col p-6 text-primary shadow-sm overflow-hidden group">
            {/* Background progress */}
            <div
                className="absolute bottom-0 left-0 h-1 bg-primary/40 transition-all duration-1000"
                style={{ width: `${progress}%` }}
            />
            <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors pointer-events-none" />

            {/* Resource Selector Menu */}
            <div className="flex justify-center gap-2 mb-4 z-10">
                {resourceTypes.map((res) => {
                    const Icon = res.icon;
                    const isSelected = localResource === res.id;
                    return (
                        <button
                            key={res.id}
                            disabled={isActive}
                            onClick={() => setLocalResource(res.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${isSelected ? res.bg + " " + res.color : "bg-zinc-800 text-muted-foreground hover:bg-zinc-700"} ${isActive ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                            <Icon className="w-3.5 h-3.5" />
                            {res.label}
                        </button>
                    )
                })}
            </div>

            <div className="flex flex-col items-center justify-center">
                <span className="text-5xl font-mono font-bold tracking-tight mb-4 z-10">{formatTime(timeLeft)}</span>

                <div className="flex items-center gap-4 z-10">
                    <button
                        onClick={handlePlayPause}
                        className="w-12 h-12 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center transition-colors focus:outline-none"
                    >
                        {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                    </button>
                    <button
                        onClick={() => {
                            stopTimer();
                            setTimeLeft(25 * 60);
                        }}
                        className="block text-primary/60 hover:text-primary transition-colors focus:outline-none"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
