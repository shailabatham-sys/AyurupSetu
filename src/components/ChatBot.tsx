import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Leaf, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { clearChat, sendChatMessage } from "@/lib/ayurveda.functions";
import { cn } from "@/lib/utils";

type ChatRow = { id: string; role: string; content: string; created_at: string };

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const send = useServerFn(sendChatMessage);
  const reset = useServerFn(clearChat);

  const { data: messages = [] } = useQuery({
    queryKey: ["chat-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("id, role, content, created_at")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ChatRow[];
    },
  });

  const sendMutation = useMutation({
    mutationFn: (message: string) => send({ data: { message } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["chat-messages"] }),
    onError: (error: Error) => toast.error(error.message || "The assistant is unavailable."),
    onSettled: () => inputRef.current?.focus(),
  });

  const clearMutation = useMutation({
    mutationFn: () => reset({}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["chat-messages"] }),
  });

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sendMutation.isPending]);

  function handleSubmit() {
    const value = input.trim();
    if (!value || sendMutation.isPending) return;
    setInput("");
    sendMutation.mutate(value);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[30rem] w-[min(23rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
          <div className="flex items-center justify-between bg-hero-gradient px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary-foreground/15">
                <Leaf className="size-4 text-primary-foreground" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-primary-foreground">Vaidya Assistant</p>
                <p className="text-[0.7rem] text-primary-foreground/70">Ask anything Ayurvedic</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                onClick={() => clearMutation.mutate()}
                aria-label="Clear conversation"
              >
                <RotateCcw className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4">
            {messages.length === 0 && (
              <div className="rounded-2xl bg-muted/70 p-3 text-sm text-muted-foreground">
                Namaste! I am Vaidya, your Ayurvedic guide. Ask me about doshas, herbs, diet or
                daily routine.
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground",
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {sendMutation.isPending && (
              <p className="animate-pulse text-sm text-muted-foreground">Vaidya is thinking…</p>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-border bg-card p-3">
            <div className="flex items-end gap-2">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSubmit();
                  }
                }}
                rows={2}
                maxLength={1000}
                placeholder="Ask about a herb, symptom or routine…"
                className="min-h-[2.75rem] resize-none"
              />
              <Button
                size="icon"
                onClick={handleSubmit}
                disabled={sendMutation.isPending || !input.trim()}
                aria-label="Send message"
              >
                <Send className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <Button
        size="lg"
        className="h-14 rounded-full px-5 shadow-lift"
        onClick={() => setOpen((value) => !value)}
      >
        <MessageCircle className="size-5" />
        <span className="hidden sm:inline">Ask Vaidya</span>
      </Button>
    </div>
  );
}
