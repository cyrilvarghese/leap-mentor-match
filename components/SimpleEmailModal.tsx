"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2 } from "lucide-react";
import { GoogleGenAI } from "@google/genai";
import { Mentor } from "@/lib/data/mentors";
import { Student } from "@/lib/data/students";

interface SimpleEmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mentor: Mentor;
  student: Student;
  matchScore?: number;
}

export function SimpleEmailModal({
  open,
  onOpenChange,
  mentor,
  student,
  matchScore,
}: SimpleEmailModalProps) {
  const firstName = mentor.name.split(" ")[0];
  const studentFirstName = student.name.split(" ")[0];

  const dummyEmail = `Hi ${firstName},

I came across your profile and was really inspired by your journey to becoming a ${mentorRole} at ${mentorCompany}.

I'm currently planning to pursue my Master's abroad and would love to learn from your experience. Your transition story particularly resonates with my own career goals.

Would you be open to a brief 20-30 minute call? I'd love to hear about your application process, life abroad, and any advice you might have.

I'm flexible with timing and happy to work around your schedule!

Looking forward to connecting.

Best regards,
${studentFirstName}`;

  const [emailContent, setEmailContent] = useState(dummyEmail);
  const [isEditing, setIsEditing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Call LLM when modal opens OR when mentor changes
  useEffect(() => {
    if (open) {
      console.log("🚀 Modal opened or mentor changed, calling Gemini API...");
      setEmailContent(dummyEmail); // Reset to dummy first
      setIsEditing(false);
      generateEmailWithLLM();
    }
  }, [open, mentorName]); // Re-run when mentor changes

  const generateEmailWithLLM = async () => {
    setIsGenerating(true);
    console.log("📧 Starting LLM email generation...");

    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      console.log("🔑 API Key:", apiKey ? `Present (${apiKey.substring(0, 10)}...)` : "Missing");

      if (!apiKey) {
        console.error("❌ No API key found!");
        setIsGenerating(false);
        return;
      }

      // Use correct API from @google/genai
      const ai = new GoogleGenAI({ apiKey });

      console.log("✅ GoogleGenAI initialized");

      const promptText = `Write a warm, personalized cold outreach email from a student to a mentor.

Student: ${studentName}
Mentor: ${mentorName} - ${mentorRole} at ${mentorCompany}

The email should:
- Be warm and genuine
- Reference the mentor's current role
- Ask for a brief call to learn about their experience
- Keep it under 150 words

Return only the email body, starting with "Hi ${firstName},"`;

      console.log("📝 Calling Gemini API with prompt...");
      console.log("Prompt:", promptText);

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: promptText,
      });

      console.log("✅ LLM Response received!");
      console.log("Response object:", response);

      const text = response.text || "";

      if (!text) {
        throw new Error("Empty response from API");
      }

      console.log("Generated email:", text);

      setEmailContent(text);
    } catch (error) {
      console.error("❌ LLM call failed:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));
    } finally {
      setIsGenerating(false);
      console.log("✅ Generation complete");
    }
  };

  const handleSend = async () => {
    setIsSending(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log("📤 Email sent!");
    console.log("To:", mentorName);
    console.log("Content:", emailContent);

    alert(`Email sent to ${mentorName}!`);
    setIsSending(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Connect with {mentorName}</DialogTitle>
          <DialogDescription>
            Send a personalized message to {mentorName} ({mentorRole} at {mentorCompany})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Your Message</label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs"
              >
                {isEditing ? "Preview" : "Edit"}
              </Button>
            </div>

            {isGenerating ? (
              <div className="bg-slate-50 dark:bg-slate-900 border rounded-lg p-4 min-h-[300px] flex flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-slate-600 mb-4" />
                <p className="text-sm text-slate-600">Crafting personalized message...</p>
              </div>
            ) : isEditing ? (
              <Textarea
                value={emailContent}
                onChange={(e) => setEmailContent(e.target.value)}
                rows={14}
                className="font-mono text-sm"
              />
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900 border rounded-lg p-4 whitespace-pre-wrap text-sm min-h-[300px]">
                {emailContent}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isGenerating}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={isSending || isGenerating}>
            {isSending ? (
              "Sending..."
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send Email
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
