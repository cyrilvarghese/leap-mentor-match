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
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { GoogleGenAI } from "@google/genai";
import { Mentor } from "@/lib/data/mentors";
import { Student } from "@/lib/data/students";
import { toast } from "sonner";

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

  const dummyEmail = `Generating personalized email...`;

  const [emailContent, setEmailContent] = useState(dummyEmail);
  const [isEditing, setIsEditing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSent, setIsSent] = useState(false);

  // Call LLM when modal opens OR when mentor changes
  useEffect(() => {
    if (open) {
      console.log("🚀 Modal opened or mentor changed, calling Gemini API...");
      console.log("  Mentor:", mentor.name);
      console.log("  Student:", student.name);
      setEmailContent(dummyEmail); // Reset to dummy first
      setIsEditing(false);
      setIsSent(false); // Reset sent state
      generateEmailWithLLM();
    }
  }, [open, mentor.id]); // Re-run when mentor changes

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

      // Build context from student and mentor profiles
      const cityConnection = mentor.preStudyBackground.city.toLowerCase() === student.currentCity.toLowerCase()
        ? `both from ${student.currentCity}` : '';

      const skillsOverlap = student.background.skills.filter(skill =>
        mentor.preStudyBackground.skills.some(ms => ms.toLowerCase().includes(skill.toLowerCase()))
      ).slice(0, 2);

      const promptText = `Write a warm, personalized cold outreach email from a student to a mentor who studied abroad.

# Student Profile:
- Name: ${student.name}
- Current Role: ${student.background.currentRole || 'Aspiring student'}
- Current City: ${student.currentCity}
- Industry: ${student.background.industry || 'Technology'}
- Years of Experience: ${student.background.yearsOfExperience || 0}
- Skills: ${student.background.skills.join(", ") || 'N/A'}
- Target: ${student.targetCourse.degree} in ${student.targetCourse.specialization}
- Target Countries: ${student.targetCourse.targetCountries.join(", ")}

# Mentor Profile:
- Name: ${mentor.name}
- Current Role: ${mentor.currentRole} at ${mentor.currentCompany}
- Studied: ${mentor.postgradCourse.degree} in ${mentor.postgradCourse.specialization}
- University: ${mentor.postgradCourse.university}, ${mentor.postgradCourse.country}
- Before Studying: ${mentor.preStudyBackground.role} in ${mentor.preStudyBackground.industry} from ${mentor.preStudyBackground.city}
- Pre-study Skills: ${mentor.preStudyBackground.skills.join(", ")}
- Languages: ${mentor.languages.join(", ")}

# Connection Points:
${cityConnection ? `- Both from ${student.currentCity}` : '- Different cities'}
${skillsOverlap.length > 0 ? `- Shared skills: ${skillsOverlap.join(", ")}` : '- Complementary skills'}
${student.background.industry === mentor.preStudyBackground.industry ? `- Both from ${student.background.industry} industry` : '- Different industries'}
- Match Score: ${matchScore}%

Write a personalized email that:
1. References a SPECIFIC shared connection (same city, similar role, or shared skills)
2. Mentions the mentor's specific journey (their university and country)
3. Uses the ACTUAL student information (their current role, experience, goals)
4. Asks for a 20-30 minute call
5. Is warm, genuine, and human - NOT a template
6. Under 150 words

DO NOT use placeholders like [mention X] or [your year]. Use the actual data provided above.

Return ONLY the email body starting with "Hi ${firstName},"`;

      console.log("📝 Calling Gemini API with prompt...");
      console.log("Prompt length:", promptText.length);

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

    console.log("📤 Sending email...");
    console.log("To:", mentor.name);
    console.log("Email:", mentor.email);
    console.log("Content:", emailContent);

    // Simulate sending
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsSending(false);
    setIsSent(true);

    // Show success toast
    toast.success("Message Sent!", {
      description: `Your message has been sent to ${mentor.name} at ${mentor.email}`,
      duration: 4000,
    });

    console.log("✅ Email sent successfully!");

    // Close modal after 2 seconds
    setTimeout(() => {
      onOpenChange(false);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Connect with {mentor.name}</DialogTitle>
          <DialogDescription>
            Send a personalized message to {mentor.name} ({mentor.currentRole} at {mentor.currentCompany})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Your Message</label>
              {!isGenerating && !isSent && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-xs"
                >
                  {isEditing ? "Preview" : "Edit"}
                </Button>
              )}
            </div>

            {isSent ? (
              <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4 min-h-[300px] flex flex-col items-center justify-center">
                <div className="animate-bounce">
                  <CheckCircle2 className="h-16 w-16 text-green-600 mb-4" />
                </div>
                <h3 className="text-xl font-semibold text-green-900 dark:text-green-100 mb-2">
                  Message Sent Successfully!
                </h3>
                <p className="text-sm text-green-700 dark:text-green-300 text-center">
                  Your message has been sent to {mentor.name}
                </p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  {mentor.email}
                </p>
              </div>
            ) : isGenerating ? (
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

        {!isSent && (
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isGenerating || isSending}>
              Cancel
            </Button>
            <Button onClick={handleSend} disabled={isSending || isGenerating}>
              {isSending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Email
                </>
              )}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
