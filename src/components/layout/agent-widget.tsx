"use client";

import { Send, Sparkles, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import { type TaskType } from "@/lib/store";

interface Message {
    role: "user" | "ai";
    content: string;
}

export function AgentWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: "ai", content: "Hey! I'm Vit. What should we focus on today?" }
    ]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { addTask, removeTask, updateTask, startTimer, setTimer, stopTimer, resources, territories, attackTerritory, tasks, notes, addNote, updateNote, setActiveView, setActiveNoteId, setIsEditingNote, priorityTags } = useAppStore();

    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        const userMsg = query;
        const newMessages: Message[] = [...messages, { role: "user", content: userMsg }];

        setMessages(newMessages);
        setQuery("");
        setIsTyping(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages,
                    resources,
                    territories,
                    tasks,
                    notes,
                    priorityTags
                }),
            });
            const data = await response.json();

            setMessages(prev => [...prev, { role: "ai", content: data.response }]);

            if (data.action?.type === "ADD_TASK") {
                addTask({
                    title: data.action.payload.title,
                    type: data.action.payload.type,
                    segment: data.action.payload.segment,
                    deadline: data.action.payload.deadline ? new Date(data.action.payload.deadline) : undefined,
                });
            } else if (data.action?.type === "DELETE_TASK") {
                if (data.action.payload?.taskId) {
                    removeTask(data.action.payload.taskId);
                }
            } else if (data.action?.type === "MODIFY_TASK") {
                if (data.action.payload?.taskId) {
                    const updates: Partial<{ title: string; type: TaskType; segment: "week" | "month" | "quarter" | "year" }> = {};
                    if (data.action.payload.title) updates.title = data.action.payload.title;
                    if (data.action.payload.type) updates.type = data.action.payload.type as TaskType;
                    if (data.action.payload.segment) updates.segment = data.action.payload.segment as "week" | "month" | "quarter" | "year";
                    updateTask(data.action.payload.taskId, updates);
                }
            } else if (data.action?.type === "START_TIMER") {
                startTimer(data.action.payload?.durationMinutes || 25, data.action.payload?.targetResource || "gold");
            } else if (data.action?.type === "SET_TIMER") {
                setTimer(data.action.payload?.durationMinutes || 25, data.action.payload?.targetResource);
            } else if (data.action?.type === "STOP_TIMER") {
                stopTimer();
            } else if (data.action?.type === "ATTACK_DISTRICT") {
                const targetId = data.action.payload?.targetId;
                if (targetId) {
                    const result = attackTerritory(targetId);
                    setMessages(prev => [...prev, { role: "ai", content: `System: ${result.message}` }]);
                }
            } else if (data.action?.type === "CREATE_NOTE") {
                const newNoteId = addNote({
                    title: data.action.payload.title,
                    content: data.action.payload.content,
                    courseId: data.action.payload.courseId
                });
                setActiveView("notes");
                setActiveNoteId(newNoteId);
                setIsEditingNote(true);
            } else if (data.action?.type === "UPDATE_NOTE") {
                if (data.action.payload?.noteId) {
                    const updates: Partial<{ title: string; content: string; courseId: string }> = {};
                    if (data.action.payload.title) updates.title = data.action.payload.title;
                    if (data.action.payload.content) updates.content = data.action.payload.content;
                    if (data.action.payload.courseId) updates.courseId = data.action.payload.courseId;
                    updateNote(data.action.payload.noteId, updates);
                }
            } else if (data.action?.type === "OPEN_NOTE") {
                if (data.action.payload?.noteId) {
                    setActiveView("notes");
                    setActiveNoteId(data.action.payload.noteId);
                }
            }

        } catch {
            setMessages(prev => [...prev, { role: "ai", content: "Sorry, I lost my connection for a moment." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-4">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="w-[380px] h-[500px] bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="h-14 border-b border-border flex items-center px-4 bg-muted/30">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                                <span className="font-medium">Vit Assistant</span>
                            </div>
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                            {messages.map((msg, i) => (
                                <div
                                    key={i}
                                    className={`p-3 rounded-xl text-sm max-w-[85%] ${msg.role === "ai"
                                        ? "bg-secondary rounded-tl-sm self-start"
                                        : "bg-primary text-primary-foreground rounded-tr-sm self-end"
                                        }`}
                                >
                                    {msg.content}
                                </div>
                            ))}
                            {isTyping && (
                                <div className="bg-secondary p-3 rounded-xl rounded-tl-sm self-start max-w-[85%] flex items-center gap-2 text-muted-foreground text-sm">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Vit is thinking...
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Form */}
                        <form onSubmit={handleSubmit} className="p-3 bg-muted/30 border-t border-border">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Ask Vit to add a task..."
                                    className="w-full bg-background border border-border rounded-full pl-4 pr-12 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-shadow"
                                />
                                <button
                                    type="submit"
                                    disabled={!query.trim() || isTyping}
                                    className="absolute right-1.5 p-1.5 rounded-full text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all outline-none"
            >
                <Sparkles className="w-6 h-6" />
            </button>
        </div>
    );
}
