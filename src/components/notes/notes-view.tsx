"use client";

import { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { Plus, Search, Trash2, Edit2, BookText } from "lucide-react";

export function NotesView() {
    const { notes, addNote, updateNote, removeNote, activeNoteId, setActiveNoteId, isEditingNote, setIsEditingNote } = useAppStore();

    // If there is no active note selected globally but there are notes, default to the first
    const selectedId = activeNoteId || (notes.length > 0 ? notes[0].id : null);

    const [searchQuery, setSearchQuery] = useState("");

    const activeNote = notes.find((n) => n.id === selectedId);

    // For editing
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");
    const [editCourse, setEditCourse] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isEditingNote && activeNote) {
            setEditTitle(activeNote.title);
            setEditContent(activeNote.content);
            setEditCourse(activeNote.courseId || "");

            // Focus textarea after a short tick to allow render
            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
                }
            }, 50);
        }
    }, [isEditingNote, activeNote]);

    const filteredNotes = notes.filter(n =>
        (n.title ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.content ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.courseId ?? "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreateNew = () => {
        const newNoteId = addNote({
            title: "New Note",
            content: "Write something brilliant...",
            courseId: ""
        });
        setActiveNoteId(newNoteId);
        setIsEditingNote(true);
    };

    const startEditing = () => {
        if (!activeNote) return;
        setIsEditingNote(true);
    };

    const saveEdit = () => {
        if (!activeNote) return;
        updateNote(activeNote.id, {
            title: editTitle,
            content: editContent,
            courseId: editCourse
        });
        setIsEditingNote(false);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this note?")) {
            removeNote(id);
            if (selectedId === id) {
                setActiveNoteId(null);
            }
        }
    };

    return (
        <div className="flex h-full gap-6">
            {/* Left Pane - Note List */}
            <div className="w-80 flex flex-col bg-card border border-border rounded-2xl shadow-sm overflow-hidden shrink-0">
                <div className="p-4 border-b border-border bg-muted/20">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold flex items-center gap-2">
                            <BookText className="w-5 h-5 text-primary" />
                            My Notes
                        </h2>
                        <button
                            onClick={handleCreateNew}
                            className="p-1.5 rounded-md hover:bg-secondary text-primary transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {filteredNotes.length === 0 ? (
                        <p className="text-center text-sm text-muted-foreground mt-10">No notes found.</p>
                    ) : (
                        filteredNotes.map(note => (
                            <button
                                key={note.id}
                                onClick={() => { setActiveNoteId(note.id); setIsEditingNote(false); }}
                                className={`w-full text-left p-3 rounded-xl transition-all ${selectedId === note.id ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/40 border border-transparent"}`}
                            >
                                <h4 className="font-medium text-sm text-foreground truncate">{note.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                    {note.courseId && (
                                        <span className="text-[10px] font-bold tracking-wide uppercase px-1.5 py-0.5 rounded-sm bg-secondary text-secondary-foreground">
                                            {note.courseId}
                                        </span>
                                    )}
                                    <p className="text-xs text-muted-foreground truncate flex-1">
                                        {note.content}
                                    </p>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Right Pane - Active Note Content */}
            <div className="flex-1 bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col relative">
                {activeNote ? (
                    isEditingNote ? (
                        <div className="flex flex-col h-full p-6">
                            <div className="flex items-center gap-4 mb-4">
                                <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    className="text-2xl font-bold bg-transparent border-none focus:outline-none focus:ring-0 flex-1 placeholder:text-muted-foreground"
                                    placeholder="Note Title"
                                />
                                <input
                                    type="text"
                                    value={editCourse}
                                    onChange={(e) => setEditCourse(e.target.value)}
                                    className="text-xs font-bold uppercase tracking-wide px-2 py-1 bg-secondary rounded-md border-none focus:outline-none focus:ring-1 focus:ring-primary w-24 placeholder:text-muted-foreground"
                                    placeholder="Course ID"
                                />
                                <button
                                    onClick={saveEdit}
                                    className="px-4 py-1.5 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => setIsEditingNote(false)}
                                    className="px-4 py-1.5 bg-secondary text-secondary-foreground text-sm font-semibold rounded-lg hover:bg-secondary/80 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                            <textarea
                                ref={textareaRef}
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="flex-1 w-full bg-background border border-border rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground/50"
                                placeholder="Start typing your notes here..."
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col h-full p-8 overflow-y-auto">
                            <div className="flex items-start justify-between mb-8 group">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h1 className="text-3xl font-bold text-foreground">{activeNote.title}</h1>
                                        {activeNote.courseId && (
                                            <span className="text-xs font-bold uppercase tracking-wide px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
                                                {activeNote.courseId}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground font-medium">
                                        Last updated: {activeNote.updatedAt ? new Date(activeNote.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown'}
                                    </p>
                                </div>
                                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                                    <button
                                        onClick={startEditing}
                                        className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                    >
                                        <Edit2 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(activeNote.id)}
                                        className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="prose prose-invert max-w-none text-foreground/90 whitespace-pre-wrap leading-relaxed">
                                {activeNote.content}
                            </div>
                        </div>
                    )
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-60">
                        <BookText className="w-16 h-16 mb-4" />
                        <p className="text-lg font-medium">Select a note to view</p>
                        <p className="text-sm">Or create a new one to get started</p>
                    </div>
                )}
            </div>
        </div>
    );
}
