"use client";

import { useAppStore } from "@/lib/store";
import { REGIONS, MAP_WIDTH, MAP_HEIGHT } from "./territory-map";
import { Expand, Map } from "lucide-react";

export function MiniMapWidget() {
    const { territories, setActiveView } = useAppStore();

    return (
        <div
            onClick={() => setActiveView("territories")}
            className="group relative h-48 bg-[#0a0a0c] border border-border rounded-2xl overflow-hidden cursor-pointer shadow-sm transition-all hover:ring-2 hover:ring-primary/50"
        >
            {/* Header / Expand overlay */}
            <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10 pointer-events-none">
                <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-md px-2 py-1 border border-border rounded-lg">
                    <Map className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-[10px] font-bold tracking-wider uppercase">Live Map</span>
                </div>
                <div className="bg-background/80 backdrop-blur-md p-1.5 border border-border rounded-lg text-muted-foreground group-hover:text-primary transition-colors">
                    <Expand className="w-3.5 h-3.5" />
                </div>
            </div>

            {/* Scaled SVG Mini-Map */}
            <div className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none">
                <svg
                    viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                    className="w-[150%] h-[150%] opacity-80 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-105"
                    style={{ transformOrigin: 'center center' }}
                >
                    <pattern id="grid-mini" width="100" height="100" patternUnits="userSpaceOnUse">
                        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="2" />
                    </pattern>
                    <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#grid-mini)" />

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

                        return (
                            <g key={region.id}>
                                <path
                                    d={region.path}
                                    className={`${fillColor} ${strokeColor} stroke-[8px]`}
                                />
                                <circle
                                    cx={region.cityPos.x}
                                    cy={region.cityPos.y}
                                    r="25"
                                    className={`${entityNode?.isPlayer || isConquered ? "fill-blue-500" : (entityNode ? "fill-red-500" : "fill-border")} stroke-background stroke-[8px]`}
                                />
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
}
