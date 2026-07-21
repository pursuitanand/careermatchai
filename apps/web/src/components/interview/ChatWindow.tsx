import { cn } from "@/lib/utils";
import type { ConversationMessage } from "@careermatchai/shared";

export function ChatWindow({ messages }: { messages: ConversationMessage[] }) {
  return (
    <div className="flex flex-col gap-3">
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn(
            "max-w-[80%] rounded-lg px-4 py-2 text-sm",
            message.role === "user" ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted"
          )}
        >
          {message.content}
        </div>
      ))}
    </div>
  );
}
