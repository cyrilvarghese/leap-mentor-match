"use client";

import { useState } from "react";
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
import { Loader2, Send, Edit2 } from "lucide-react";
import { Mentor } from "@/lib/data/mentors";
import { Student } from "@/lib/data/students";
import { generatePersonalizedEmail } from "@/lib/llm/emailGenerator";

interface EmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mentor: Mentor;
  student: Student;
}

export function EmailModal({ open, onOpenChange, mentor, student }: EmailModalProps) {
  const [emailContent, setEmailContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Generate email when modal opens
  const handleOpenChange = async (isOpen: boolean) => {
    console.log("🔄 EmailModal state change:", isOpen);
    console.log("  Current email content:", emailContent ? "exists" : "empty");

    onOpenChange(isOpen);

    if (isOpen && !emailContent) {
      console.log("🚀 Triggering email generation...");
      setIsGenerating(true);
      try {
        console.log("📨 Calling generatePersonalizedEmail with:");
        console.log("  Student:", student.name);
        console.log("  Mentor:", mentor.name);
        console.log("  Match Score:", mentor.matchScore);

        const generated = await generatePersonalizedEmail(
          student,
          mentor,
          mentor.matchScore,
          mentor.matchBreakdown
        );

        console.log("✅ Email generation complete!");
        console.log("  Generated email:", generated);

        setEmailContent(generated);
      } catch (error) {
        console.error("❌ Failed to generate email:", error);
        console.error("  Error details:", error);
      } finally {
        setIsGenerating(false);
        console.log("✅ Generation state reset");
      }
    }
  };

  const handleSend = async () => {
    setIsSending(true);

    // Simulate sending (in MVP, this would call an API endpoint)
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log("📤 Sending email to:", mentor.email);
    console.log("Email content:", emailContent);

    alert(`Email sent to ${mentor.name} at ${mentor.email}!`);

    setIsSending(false);
    onOpenChange(false);

    // Reset state
    setEmailContent("");
    setIsEditing(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Connect with {mentor.name}</DialogTitle>
          <DialogDescription>
            Send a personalized message to {mentor.name} ({mentor.currentRole} at {mentor.currentCompany})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Mentor Info Card */}
          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{mentor.name}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {mentor.currentRole} at {mentor.currentCompany}
                </p>
              </div>
              {mentor.matchScore !== undefined && (
                <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {mentor.matchScore}% Match
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Studied {mentor.postgradCourse.degree} in {mentor.postgradCourse.specialization} at {mentor.postgradCourse.university}, {mentor.postgradCourse.country}
            </p>
          </div>

          {/* Email Content */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Your Message</label>
              {!isGenerating && !isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="text-xs"
                >
                  <Edit2 className="w-3 h-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>

            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-slate-600" />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Crafting your personalized message...
                </p>
              </div>
            ) : isEditing ? (
              <Textarea
                value={emailContent}
                onChange={(e) => setEmailContent(e.target.value)}
                rows={12}
                className="font-mono text-sm"
                placeholder="Your personalized email will appear here..."
              />
            ) : (
              <div className="bg-white dark:bg-slate-900 border rounded-lg p-4 min-h-[200px] whitespace-pre-wrap text-sm">
                {emailContent}
              </div>
            )}
          </div>

          {isEditing && (
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(false)}
              >
                Done Editing
              </Button>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={!emailContent || isGenerating || isSending}
          >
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
      </DialogContent>
    </Dialog>
  );
}
