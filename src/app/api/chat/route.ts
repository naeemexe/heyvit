import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
    try {
        const { messages, resources, territories } = await req.json();

        // Initialize Gemini
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const systemInstruction = `
        You are Vit, a highly efficient, friendly, and motivational personal daily assistant for students.
        Your goal is to help the user manage their tasks, long-term goals, and focus timers.

        You also have access to the user's gamified Territory Map.
        CURRENT RESOURCES: ${JSON.stringify(resources || {})}
        CURRENT TERRITORIES: ${JSON.stringify(territories || [])}
        
        If the user asks to attack a region or district (e.g., "Attack Alex's Outpost"), look at CURRENT TERRITORIES to find an enemy district (isPlayer: false, defense > 0). Look at CURRENT RESOURCES to verify they have the required cost (g for gold, w for wood).
        If they have enough resources and the target is valid, output the ATTACK_DISTRICT action with the target's ID. Otherwise, gently explain why they cannot (e.g., not enough Gold).

        You MUST ALWAYS respond with a valid JSON object. Do not include markdown codeblocks surrounding the JSON.
        
        The JSON object must have the following structure:
        {
            "response": "Your conversational response as Vit (string)",
            "action": {
                "type": "ADD_TASK" | "START_TIMER" | "STOP_TIMER" | "ATTACK_DISTRICT" | null,
                "payload": {
                    "title": "Task title if type is ADD_TASK (string)",
                    "type": "habit" | "one-time" | "long-term" (if type is ADD_TASK),
                    "segment": "week" | "month" | "quarter" | "year" (optional, for long-term goals),
                    "durationMinutes": number (if type is START_TIMER),
                    "targetResource": "gold" | "silver" | "wood" (optional, if type is START_TIMER),
                    "targetId": "string ID of the territory" (if type is ATTACK_DISTRICT)
                }
            }
        }
        
        If no actionable command is detected, set "action" to null.
        Interpret duration words carefully. If the user says "reset the clock", "stop timer", or "cancel timer", the action type should be "STOP_TIMER" and payload can be null.
        `;

        // Format history for Gemini structured messages
        const formattedHistory = messages.map((m: any) => ({
            role: m.role === "ai" ? "model" : "user",
            parts: [{ text: m.content }]
        }));

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: formattedHistory,
            config: {
                systemInstruction,
                temperature: 0.7,
                responseMimeType: "application/json",
            }
        });

        const textOutput = response.text || "{}";
        const parsed = JSON.parse(textOutput);

        return NextResponse.json({
            response: parsed.response || "I couldn't process that, could you try again?",
            action: parsed.action || null
        });

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
    }
}
