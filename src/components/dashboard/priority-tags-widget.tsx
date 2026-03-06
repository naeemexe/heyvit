"use client";

import { useAppStore } from "@/lib/store";
import { Tag, X, Plus } from "lucide-react";
import { useState } from "react";

export function PriorityTagsWidget() {
    const { priorityTags, addPriorityTag, removePriorityTag } = useAppStore();
    const [newTag, setNewTag] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const formattedTag = newTag.trim();
        if (formattedTag) {
            // Capitalize first letter logic can be applied if wanted, but preserving casing is fine for now
            addPriorityTag(formattedTag);
            setNewTag("");
            setIsAdding(false);
        }
    };

    return (
        <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2">
                    <Tag className="w-5 h-5 text-primary" />
                    Priority Tags
                </h2>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="p-1.5 rounded-md hover:bg-secondary text-primary transition-colors"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
                Keywords Vit will prioritize when scanning your email and university portals.
            </p>

            <div className="flex flex-wrap gap-2 mt-2">
                {priorityTags.map(tag => (
                    <div
                        key={tag}
                        className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-full text-xs font-medium text-secondary-foreground"
                    >
                        <span>{tag}</span>
                        <button
                            onClick={() => removePriorityTag(tag)}
                            className="hover:bg-background/50 rounded-full p-0.5 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>

            {isAdding && (
                <form onSubmit={handleSubmit} className="mt-2 pt-2 border-t border-border">
                    <div className="flex items-center gap-2">
                        <input
                            autoFocus
                            type="text"
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            placeholder="Add a keyword..."
                            className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                        />
                        <button
                            type="submit"
                            className="bg-primary text-primary-foreground text-xs px-3 py-1.5 rounded-lg hover:bg-primary/90 font-medium"
                        >
                            Add
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
