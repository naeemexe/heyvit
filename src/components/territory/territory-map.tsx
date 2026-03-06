"use client";

import { useAppStore } from "@/lib/store";
import { Coins, Disc, TreePine, Shield, Swords, Info } from "lucide-react";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import { useDrag } from "@use-gesture/react";
import { useState, useRef, useEffect } from "react";

// Map definition: using exact coordinates on an 800x600 SVG canvas
// A real Ages of Empires style map would be huge and pan-able, 
// for this scoped component we use a static aesthetic framed map.
// Expanded Map definition: larger canvas, more districts.
export const MAP_WIDTH = 2000;
export const MAP_HEIGHT = 1500;

export const REGIONS = [
    // Player Districts
    { id: "r1a", ownerId: "player", name: "Naeem's Capital", path: "M 800,700 L 900,600 L 1000,625 L 950,800 L 850,900 Z", cityPos: { x: 880, y: 720 }, fill: "fill-blue-500/20", stroke: "stroke-blue-400" },
    { id: "r1b", ownerId: "player_farms", name: "Naeem's Farms", path: "M 900,600 L 1100,650 L 1050,850 L 950,800 L 1000,625 Z", cityPos: { x: 1020, y: 730 }, fill: "fill-blue-500/10", stroke: "stroke-blue-400" },

    // Enemy 1 Districts
    { id: "r2a", ownerId: "enemy1", name: "Sarah's Keep", path: "M 1100,650 L 1200,575 L 1300,700 L 1200,800 L 1050,850 Z", cityPos: { x: 1180, y: 680 }, fill: "fill-red-500/20", stroke: "stroke-red-400" },
    { id: "r2b", ownerId: "enemy1_mines", name: "Sarah's Mines", path: "M 1200,575 L 1300,500 L 1500,600 L 1400,800 L 1300,700 Z", cityPos: { x: 1350, y: 650 }, fill: "fill-red-500/10", stroke: "stroke-red-400" },

    // Enemy 2 Districts
    { id: "r3a", ownerId: "enemy2", name: "Alex's Outpost", path: "M 1200,800 L 1400,800 L 1400,900 L 1200,900 L 1050,850 Z", cityPos: { x: 1250, y: 850 }, fill: "fill-amber-500/20", stroke: "stroke-amber-400" },
    { id: "r3b", ownerId: "enemy2_plains", name: "Alex's Plains", path: "M 1200,900 L 1400,900 L 1500,1000 L 1300,1100 L 1100,1000 Z", cityPos: { x: 1300, y: 980 }, fill: "fill-amber-500/10", stroke: "stroke-amber-400" },

    // Unclaimed territories forming a larger world
    { id: "r4", ownerId: "unclaimed1", name: "Unclaimed Forest", path: "M 800,700 L 850,900 L 600,1000 L 500,800 Z", cityPos: { x: 680, y: 850 }, fill: "fill-foreground/5", stroke: "stroke-border" },
    { id: "r5", ownerId: "unclaimed2", name: "Northern Wastes", path: "M 800,700 L 900,600 L 1100,650 L 1300,500 L 1100,300 L 700,400 Z", cityPos: { x: 1000, y: 480 }, fill: "fill-foreground/5", stroke: "stroke-border" },
    { id: "r6", ownerId: "unclaimed3", name: "Eastern Coast", path: "M 1500,600 L 1700,500 L 1800,800 L 1600,1100 L 1500,1000 L 1400,800 Z", cityPos: { x: 1600, y: 800 }, fill: "fill-foreground/5", stroke: "stroke-border" },
    { id: "r7", ownerId: "unclaimed4", name: "Southern Desert", path: "M 1050,850 L 1200,800 L 1100,1000 L 1300,1100 L 1000,1300 L 800,1200 L 850,900 Z", cityPos: { x: 1050, y: 1100 }, fill: "fill-foreground/5", stroke: "stroke-border" },
];

// Entities are now managed globally in store.ts

export function TerritoryMap() {
    const { resources, territories, attackTerritory, defendTerritory, claimTerritory, contestTerritory } = useAppStore();
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Pan state
    const x = useMotionValue(-200);
    const y = useMotionValue(-200);

    const bind = useDrag(({ offset: [ox, oy] }) => {
        x.set(ox);
        y.set(oy);
    }, {
        from: () => [x.get(), y.get()],
        bounds: { left: -MAP_WIDTH + (typeof window !== 'undefined' ? window.innerWidth / 2 : 0), right: 0, top: -MAP_HEIGHT + (typeof window !== 'undefined' ? window.innerHeight / 2 : 0), bottom: 0 },
        rubberband: true
    });

    const handleAction = (targetId: string, actionType: string) => {
        const target = territories.find(e => e.id === targetId);
        if (!target) return;

        let result = { success: false, message: "" };

        if (actionType === "DEFEND") {
            result = defendTerritory(targetId);
        } else if (actionType === "ATTACK") {
            result = attackTerritory(targetId);
        } else if (actionType === "CLAIM" && target.status === "unclaimed") {
            result = claimTerritory(targetId);
        } else if (actionType === "CLAIM" && target.status === "claiming") {
            // Technically it's 'CONTEST' now
            result = contestTerritory(targetId);
        }

        if (result.success) {
            setSelectedId(null);
            alert(result.message);
        } else if (result.message) {
            alert(result.message);
        }
    };

    return (
        <div className="bg-card w-full h-full border border-border rounded-2xl shadow-sm flex flex-col relative overflow-hidden">
            {/* Header overlay */}
            <div className="absolute top-4 left-6 right-6 flex items-center justify-between z-20 pointer-events-none">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md px-4 py-2 border border-border rounded-xl shadow-sm pointer-events-auto">
                    <Swords className="w-5 h-5 text-primary" />
                    <div>
                        <h3 className="font-semibold text-foreground/90 leading-tight">Global Territories</h3>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Expand your empire</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-background/80 backdrop-blur-md p-2 border border-border rounded-xl shadow-sm pointer-events-auto">
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-yellow-500/10 text-yellow-500 font-medium text-sm">
                        <Coins className="w-4 h-4" />
                        {resources.gold}
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-300/10 text-gray-300 font-medium text-sm">
                        <Disc className="w-4 h-4" />
                        {resources.silver}
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-700/10 text-amber-700 font-medium text-sm">
                        <TreePine className="w-4 h-4" />
                        {resources.wood}
                    </div>
                </div>
            </div>

            {/* SVG Interactive Map with Panning */}
            <div className="relative flex-1 w-full h-full bg-[#0a0a0c] overflow-hidden cursor-grab active:cursor-grabbing">
                <motion.div
                    {...(bind() as any)}
                    style={{ x, y, width: MAP_WIDTH, height: MAP_HEIGHT, touchAction: 'none' }}
                    className="absolute inset-0"
                >
                    <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="w-full h-full pointer-events-none">
                        {/* Map Grid / Texture background */}
                        <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                        </pattern>
                        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#grid)" />

                        {/* Regions */}
                        {REGIONS.map((region) => {
                            const entityNode = territories.find(e => e.id === region.ownerId);
                            const isConquered = entityNode && !entityNode.isPlayer && entityNode.defense <= 0 && entityNode.status !== "unclaimed";

                            let fillColor = region.fill;
                            let strokeColor = region.stroke;

                            if (entityNode) {
                                if (entityNode.status === "claiming") {
                                    fillColor = "fill-orange-500/20";
                                    strokeColor = "stroke-orange-400";
                                } else if (entityNode.status === "contested") {
                                    fillColor = "fill-purple-500/30";
                                    strokeColor = "stroke-purple-400";
                                } else if (isConquered) {
                                    fillColor = "fill-blue-500/20";
                                    strokeColor = "stroke-blue-400";
                                }
                            }

                            const isSelected = selectedId === region.ownerId;

                            return (
                                <g key={region.id} className="transition-all duration-500 group">
                                    {/* Territory Path */}
                                    <path
                                        d={region.path}
                                        className={`${fillColor} ${strokeColor} ${isSelected ? 'stroke-[4px] filter drop-shadow-[0_0_12px_rgba(var(--primary),0.6)]' : 'stroke-2'} hover:opacity-80 transition-all duration-300 pointer-events-auto cursor-crosshair`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedId(region.ownerId === selectedId ? null : region.ownerId);
                                        }}
                                        style={{ strokeDasharray: "10,5" }}
                                    />

                                    {/* City Outpost Node */}
                                    <circle
                                        cx={region.cityPos.x}
                                        cy={region.cityPos.y}
                                        r={isSelected ? "14" : "10"}
                                        className={`${entityNode?.isPlayer || isConquered ? "fill-blue-500" : (entityNode ? "fill-red-500" : "fill-border")} stroke-background stroke-[3px] transition-all duration-300 pointer-events-none`}
                                    />

                                    {/* Shield value badge */}
                                    {entityNode && (
                                        <g transform={`translate(${region.cityPos.x}, ${region.cityPos.y + 30})`} className="pointer-events-none">
                                            <rect x="-28" y="-12" width="56" height="24" rx="6" fill="#18181b" className="stroke-white/10 stroke-1" />
                                            <text x="0" y="4" textAnchor="middle" fill="white" className="text-[12px] font-bold font-mono">
                                                🛡 {entityNode.defense}
                                            </text>
                                        </g>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                </motion.div>
            </div>

            {/* Action Menu Modal (Popup over selected region) */}
            <AnimatePresence>
                {selectedId && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 bg-background/95 backdrop-blur-xl border border-border shadow-2xl p-5 rounded-2xl w-[320px]"
                    >
                        {territories.map(entity => {
                            if (entity.id !== selectedId) return null;
                            const isConquered = !entity.isPlayer && entity.defense <= 0;

                            return (
                                <div key={entity.id} className="flex flex-col gap-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-base">{entity.name}</h4>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                                <Shield className="w-3 h-3 text-blue-400" />
                                                Current Defense: {entity.defense}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setSelectedId(null)}
                                            className="text-muted-foreground hover:text-foreground p-1 rounded-md"
                                        >
                                            ✕
                                        </button>
                                    </div>

                                    {entity.status === "claiming" && (
                                        <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-sm">
                                            <p className="text-orange-400 font-medium mb-1">Claim in Progress (24h)</p>
                                            <p className="text-muted-foreground text-xs">Claimer: {entity.claimerId}</p>
                                        </div>
                                    )}

                                    {entity.status === "contested" && entity.focusMinutes && (
                                        <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-sm">
                                            <p className="text-purple-400 font-medium mb-2">Focus Battle (7 Days)</p>
                                            <div className="flex justify-between text-xs mb-1 font-mono">
                                                <span>You: {entity.focusMinutes.player}m</span>
                                                <span className="text-muted-foreground">Challenger: {entity.focusMinutes.challenger}m</span>
                                            </div>
                                            <div className="w-full bg-background rounded-full h-2.5 overflow-hidden border border-border">
                                                <div
                                                    className="bg-purple-500 h-full transition-all duration-500"
                                                    style={{ width: `${(entity.focusMinutes.player / Math.max(1, entity.focusMinutes.player + entity.focusMinutes.challenger)) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="p-3 bg-muted/40 rounded-xl border border-background/50 text-sm">
                                        {isConquered ? (
                                            <span className="text-green-500 font-medium">✨ You have conquered this territory!</span>
                                        ) : (
                                            <>
                                                <div className="flex items-center justify-between mb-2 pb-2 border-b border-border/50">
                                                    <span className="text-muted-foreground font-medium text-xs">ACTION REQUIRED</span>
                                                    <span className="font-bold">{entity.status === "claiming" ? "CONTEST" : entity.cost.action}</span>
                                                </div>
                                                <div className="flex gap-3">
                                                    {entity.cost.g > 0 && <span className="flex items-center gap-1 text-yellow-500 font-medium whitespace-nowrap"><Coins className="w-4 h-4" /> {entity.cost.g} Gold</span>}
                                                    {entity.cost.s > 0 && <span className="flex items-center gap-1 text-gray-300 font-medium whitespace-nowrap"><Disc className="w-4 h-4" /> {entity.cost.s} Silver</span>}
                                                    {entity.cost.w > 0 && <span className="flex items-center gap-1 text-amber-700 font-medium whitespace-nowrap"><TreePine className="w-4 h-4" /> {entity.cost.w} Wood</span>}
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {!isConquered && entity.status !== "contested" && (
                                        <button
                                            onClick={() => handleAction(entity.id, entity.cost.action)}
                                            className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${entity.isPlayer
                                                ? "bg-blue-500 text-white hover:bg-blue-600"
                                                : entity.status === "unclaimed" ? "bg-emerald-500 text-white hover:bg-emerald-600"
                                                    : entity.status === "claiming" && entity.claimerId !== "player" ? "bg-orange-500 text-white hover:bg-orange-600"
                                                        : "bg-red-500 text-white hover:bg-red-600"
                                                }`}
                                            disabled={entity.status === "claiming" && entity.claimerId === "player"}
                                        >
                                            {entity.status === "unclaimed" || entity.status === "claiming" ? <Swords className="w-4 h-4" /> : (entity.isPlayer ? <Shield className="w-4 h-4" /> : <Swords className="w-4 h-4" />)}
                                            {entity.isPlayer ? "Fortify Defenses"
                                                : entity.status === "unclaimed" ? "Claim Territory"
                                                    : entity.status === "claiming" && entity.claimerId === "player" ? "Claiming..."
                                                        : entity.status === "claiming" && entity.claimerId !== "player" ? "Contest Claim"
                                                            : "Launch Attack"}
                                        </button>
                                    )}
                                    {entity.status === "contested" && (
                                        <div className="w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 bg-purple-500/20 text-purple-400 border border-purple-500/30">
                                            Start a timer to gain focus!
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
