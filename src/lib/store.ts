import { create } from "zustand";

export type TaskType = "one-time" | "habit" | "long-term" | "cache";

export interface Task {
    id: string;
    title: string;
    type: TaskType;
    completed: boolean;
    createdAt: Date;
    deadline?: Date; // Used for "cache" tasks (e.g. meetings, applications)
    // For long-term goals
    segment?: "week" | "quarter" | "month" | "year";
}

export interface Note {
    id: string;
    title: string;
    content: string;
    courseId?: string; // e.g. "CS301", optional category
    updatedAt: Date;
    createdAt: Date;
}

export type TerritoryStatus = "owned" | "unclaimed" | "claiming" | "contested";

export interface TerritoryEntity {
    id: string;
    name: string;
    defense: number;
    isPlayer: boolean;
    cost: { g: number; s: number; w: number; action: string };
    status: TerritoryStatus;
    claimStartAt?: number;
    claimerId?: string;
    contestStartAt?: number;
    focusMinutes?: { player: number; challenger: number; challengerId: string };
}

interface AppState {
    tasks: Task[];
    notes: Note[];
    resources: { gold: number; silver: number; wood: number };
    addTask: (task: Omit<Task, "id" | "createdAt" | "completed">) => void;
    toggleTask: (id: string) => void;
    removeTask: (id: string) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;

    addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => string;
    updateNote: (id: string, updates: Partial<Note>) => void;
    removeNote: (id: string) => void;

    activeNoteId: string | null;
    setActiveNoteId: (id: string | null) => void;
    isEditingNote: boolean;
    setIsEditingNote: (editing: boolean) => void;

    addResource: (type: "gold" | "silver" | "wood", amount: number) => void;
    timerSettings: { isActive: boolean; durationMinutes: number; triggerId: number; targetResource: "gold" | "silver" | "wood" };
    setTimer: (durationMinutes: number, targetResource?: "gold" | "silver" | "wood") => void;
    startTimer: (durationMinutes?: number, targetResource?: "gold" | "silver" | "wood") => void;
    stopTimer: () => void;

    // AI & Filtering Context
    priorityTags: string[];
    addPriorityTag: (tag: string) => void;
    removePriorityTag: (tag: string) => void;

    // UI state
    activeView: string;
    setActiveView: (view: string) => void;

    // Gamification state
    territories: TerritoryEntity[];
    attackTerritory: (id: string) => { success: boolean; message: string };
    defendTerritory: (id: string) => { success: boolean; message: string };
    claimTerritory: (id: string, claimerId?: string) => { success: boolean; message: string };
    contestTerritory: (id: string, challengerId?: string) => { success: boolean; message: string };
}

export const useAppStore = create<AppState>((set) => ({
    tasks: [
        {
            id: "1",
            title: "Complete CS301 Assignment",
            type: "one-time",
            completed: false,
            createdAt: new Date(),
        },
        {
            id: "2",
            title: "Read 10 pages",
            type: "habit",
            completed: true,
            createdAt: new Date(),
        },
        {
            id: "3",
            title: "Learn Next.js App Router",
            type: "long-term",
            segment: "month",
            completed: false,
            createdAt: new Date(),
        },
    ],
    notes: [
        {
            id: "n1",
            title: "Operating Systems Architectures",
            content: "Kernel handles CPU scheduling and memory management. Monolithic vs Microkernel.",
            courseId: "CS301",
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        {
            id: "n2",
            title: "Project Ideas",
            content: "Need to build a gamified task manager using Next.js and Tailwind.",
            createdAt: new Date(),
            updatedAt: new Date(),
        }
    ],
    activeNoteId: null,
    setActiveNoteId: (id) => set({ activeNoteId: id }),
    isEditingNote: false,
    setIsEditingNote: (editing) => set({ isEditingNote: editing }),
    priorityTags: ["Hiring", "Job", "Exam", "Assignment", "Contest"],
    addPriorityTag: (tag) => set((state) => ({
        priorityTags: state.priorityTags.includes(tag) ? state.priorityTags : [...state.priorityTags, tag]
    })),
    removePriorityTag: (tag) => set((state) => ({
        priorityTags: state.priorityTags.filter(t => t !== tag)
    })),
    resources: { gold: 100, silver: 100, wood: 100 },
    timerSettings: { isActive: false, durationMinutes: 25, triggerId: 0, targetResource: "gold" },
    setTimer: (durationMinutes, targetResource) =>
        set((state) => ({
            timerSettings: {
                ...state.timerSettings,
                durationMinutes,
                targetResource: targetResource || state.timerSettings.targetResource,
                triggerId: state.timerSettings.triggerId + 1
            },
        })),
    startTimer: (durationMinutes = 25, targetResource = "gold") =>
        set((state) => ({
            timerSettings: { isActive: true, durationMinutes, targetResource, triggerId: state.timerSettings.triggerId + 1 },
        })),
    stopTimer: () =>
        set((state) => {
            const duration = state.timerSettings.durationMinutes;

            // Add to active contested territories
            const updatedTerritories = state.territories.map(t => {
                if (t.status === "contested" && t.focusMinutes) {
                    return {
                        ...t,
                        focusMinutes: {
                            ...t.focusMinutes,
                            player: t.focusMinutes.player + duration
                        }
                    };
                }
                return t;
            });

            return {
                timerSettings: { ...state.timerSettings, isActive: false, triggerId: state.timerSettings.triggerId + 1 },
                territories: updatedTerritories
            };
        }),
    activeView: "dashboard",
    setActiveView: (view) => set({ activeView: view }),

    territories: [
        { id: "player", name: "Naeem's Capital", defense: 15, isPlayer: true, status: "owned", cost: { g: 0, s: 10, w: 5, action: "DEFEND" } },
        { id: "player_farms", name: "Naeem's Farms", defense: 5, isPlayer: true, status: "owned", cost: { g: 0, s: 5, w: 2, action: "DEFEND" } },
        { id: "enemy1", name: "Sarah's Keep (Level 5)", defense: 25, isPlayer: false, status: "owned", cost: { g: 5, s: 0, w: 5, action: "ATTACK" } },
        { id: "enemy1_mines", name: "Sarah's Mines (Level 2)", defense: 10, isPlayer: false, status: "owned", cost: { g: 3, s: 0, w: 3, action: "ATTACK" } },
        { id: "enemy2", name: "Alex's Outpost (Level 2)", defense: 8, isPlayer: false, status: "owned", cost: { g: 5, s: 0, w: 5, action: "ATTACK" } },
        { id: "enemy2_plains", name: "Alex's Plains (Level 1)", defense: 3, isPlayer: false, status: "owned", cost: { g: 2, s: 0, w: 2, action: "ATTACK" } },
        { id: "unclaimed1", name: "Unclaimed Forest", defense: 2, isPlayer: false, status: "unclaimed", cost: { g: 2, s: 0, w: 2, action: "CLAIM" } },
        { id: "unclaimed2", name: "Northern Wastes", defense: 2, isPlayer: false, status: "unclaimed", cost: { g: 2, s: 0, w: 2, action: "CLAIM" } },
        { id: "unclaimed3", name: "Eastern Coast", defense: 2, isPlayer: false, status: "unclaimed", cost: { g: 2, s: 0, w: 2, action: "CLAIM" } },
        { id: "unclaimed4", name: "Southern Desert", defense: 3, isPlayer: false, status: "unclaimed", cost: { g: 3, s: 0, w: 3, action: "CLAIM" } },
    ],

    attackTerritory: (id: string) => {
        let result = { success: false, message: "" };
        set((state) => {
            const target = state.territories.find(t => t.id === id);
            if (!target || target.isPlayer || target.defense <= 0) {
                result.message = "Invalid target or already conquered.";
                return state;
            }
            if (state.resources.gold >= target.cost.g && state.resources.wood >= target.cost.w) {
                const successMsg = Math.random() > 0.4 ? "Attack Successful! You breached their walls." : "Attack Failed! Their shields held.";
                result = { success: true, message: successMsg };

                return {
                    resources: {
                        ...state.resources,
                        gold: state.resources.gold - target.cost.g,
                        wood: state.resources.wood - target.cost.w
                    },
                    territories: state.territories.map(t =>
                        t.id === id ? { ...t, defense: Math.max(0, t.defense - 5) } : t
                    )
                };
            } else {
                result.message = "Not enough resources.";
                return state;
            }
        });
        return result;
    },

    defendTerritory: (id: string) => {
        let result = { success: false, message: "" };
        set((state) => {
            const target = state.territories.find(t => t.id === id);
            if (!target || !target.isPlayer) {
                result.message = "Can only defend your own territories.";
                return state;
            }
            if (state.resources.silver >= target.cost.s && state.resources.wood >= target.cost.w) {
                result = { success: true, message: "Defense Fortified!" };
                return {
                    resources: {
                        ...state.resources,
                        silver: state.resources.silver - target.cost.s,
                        wood: state.resources.wood - target.cost.w
                    },
                    territories: state.territories.map(t =>
                        t.id === id ? { ...t, defense: t.defense + 10 } : t
                    )
                };
            } else {
                result.message = "Not enough resources.";
                return state;
            }
        });
        return result;
    },

    claimTerritory: (id: string, claimerId = "player") => {
        let result = { success: false, message: "" };
        set((state) => {
            const target = state.territories.find(t => t.id === id);
            if (!target || target.status !== "unclaimed") {
                result.message = "Territory is not unclaimed.";
                return state;
            }
            if (state.resources.gold >= target.cost.g && state.resources.wood >= target.cost.w) {
                result = { success: true, message: "Claim started! It takes 24 hours." };
                return {
                    resources: {
                        ...state.resources,
                        gold: state.resources.gold - target.cost.g,
                        wood: state.resources.wood - target.cost.w
                    },
                    territories: state.territories.map(t =>
                        t.id === id ? { ...t, status: "claiming", claimStartAt: Date.now(), claimerId } : t
                    )
                };
            } else {
                result.message = "Not enough resources to claim.";
                return state;
            }
        });
        return result;
    },

    contestTerritory: (id: string, challengerId = "player") => {
        let result = { success: false, message: "" };
        set((state) => {
            const target = state.territories.find(t => t.id === id);
            if (!target || target.status !== "claiming") {
                result.message = "You can only contest territories currently being claimed.";
                return state;
            }
            if (target.claimerId === challengerId) {
                result.message = "You cannot contest your own claim.";
                return state;
            }

            // Contesting costs the same as claiming
            if (state.resources.gold >= target.cost.g && state.resources.wood >= target.cost.w) {
                result = { success: true, message: "Contest started! The 1-week focus battle begins." };
                return {
                    resources: {
                        ...state.resources,
                        gold: state.resources.gold - target.cost.g,
                        wood: state.resources.wood - target.cost.w
                    },
                    territories: state.territories.map(t =>
                        t.id === id ? {
                            ...t,
                            status: "contested",
                            contestStartAt: Date.now(),
                            focusMinutes: { player: 0, challenger: 0, challengerId: t.claimerId === "player" ? challengerId : target.claimerId! }
                        } : t
                    )
                };
            } else {
                result.message = "Not enough resources to contest.";
                return state;
            }
        });
        return result;
    },

    addTask: (task) =>
        set((state) => ({
            tasks: [
                ...state.tasks,
                {
                    ...task,
                    id: Math.random().toString(36).substring(7),
                    completed: false,
                    createdAt: new Date(),
                },
            ],
        })),
    toggleTask: (id) =>
        set((state) => ({
            tasks: state.tasks.map((task) => {
                if (task.id === id) {
                    // If task completed now, we could trigger a tree planting logic here 
                    // but we'll manage gamification separately or in a middleware
                    return { ...task, completed: !task.completed };
                }
                return task;
            }),
        })),
    removeTask: (id) =>
        set((state) => ({
            tasks: state.tasks.filter((task) => task.id !== id),
        })),
    updateTask: (id, updates) =>
        set((state) => ({
            tasks: state.tasks.map((task) => {
                if (task.id === id) {
                    return { ...task, ...updates };
                }
                return task;
            })
        })),

    addNote: (note) => {
        const id = Math.random().toString(36).substring(7);
        set((state) => ({
            notes: [
                {
                    ...note,
                    id,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
                ...state.notes,
            ],
        }));
        return id;
    },
    updateNote: (id, updates) =>
        set((state) => ({
            notes: state.notes.map((note) => {
                if (note.id === id) {
                    return { ...note, ...updates, updatedAt: new Date() };
                }
                return note;
            })
        })),
    removeNote: (id) =>
        set((state) => ({
            notes: state.notes.filter((note) => note.id !== id),
        })),

    addResource: (type, amount) => set((state) => ({
        resources: { ...state.resources, [type]: state.resources[type] + amount }
    })),
}));
