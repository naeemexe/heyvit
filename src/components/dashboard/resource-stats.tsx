"use client";

import { useAppStore } from "@/lib/store";
import { Coins, Disc, TreePine } from "lucide-react";

export function ResourceStats() {
    const { resources } = useAppStore();

    return (
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-full">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-bold text-yellow-500">{resources.gold}</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-400/10 border border-gray-400/20 px-3 py-1.5 rounded-full">
                <Disc className="w-4 h-4 text-gray-300" />
                <span className="text-sm font-bold text-gray-300">{resources.silver}</span>
            </div>
            <div className="flex items-center gap-2 bg-amber-700/10 border border-amber-700/20 px-3 py-1.5 rounded-full">
                <TreePine className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-bold text-amber-600">{resources.wood}</span>
            </div>
        </div>
    );
}
