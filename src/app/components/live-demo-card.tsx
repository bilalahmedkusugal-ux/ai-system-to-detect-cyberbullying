import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message } from "@/app/lib/definitions";
import { Bot, User, Send, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import React from "react";

type LiveDemoCardProps = {
  messages: Message[];
  inputValue: string;
  setInputValue: (value: string) => void;
  onAnalyze: () => void;
  onGenerateSample: () => void;
  onClear: () => void;
  isAnalyzing: boolean;
  toxicKeywords: string[];
};

function highlightToxicWords(message: string, toxicWords: string[]) {
    let highlightedHtml = message;
    const uniqueToxicWords = [...new Set(toxicWords)];
    uniqueToxicWords.forEach(word => {
        const regex = new RegExp(`(${word.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
        highlightedHtml = highlightedHtml.replace(regex, `<span class="toxic-word">$1</span>`);
    });
    return highlightedHtml;
}


export default function LiveDemoCard({
  messages,
  inputValue,
  setInputValue,
  onAnalyze,
  onGenerateSample,
  onClear,
  isAnalyzing,
  toxicKeywords,
}: LiveDemoCardProps) {

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onAnalyze();
    }
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="font-headline">🚀 Live Demo</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 w-full rounded-md border bg-muted/50 p-4 mb-4">
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-3 text-sm max-w-[85%] animate-fade-in",
                  message.type === "user" ? "self-end flex-row-reverse" : "self-start"
                )}
              >
                <div className={cn("p-2 rounded-full", message.type === "user" ? "bg-primary text-primary-foreground" : "bg-card text-foreground")}>
                  {message.type === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div
                  className={cn(
                    "rounded-lg px-4 py-3",
                    message.type === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none"
                      : "bg-card rounded-tl-none",
                    message.isHighlighted && "bg-red-100 dark:bg-red-900/50 border border-destructive/50 text-foreground"
                  )}
                >
                  <p dangerouslySetInnerHTML={{ __html: message.isHighlighted ? highlightToxicWords(message.content, toxicKeywords) : message.content }}></p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="relative mb-4">
          <Input
            type="text"
            id="message-input"
            placeholder="Type a message to analyze..."
            aria-label="Message input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pr-12 h-12"
          />
          <Button type="submit" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8" onClick={onAnalyze} disabled={isAnalyzing || !inputValue}>
            <Send size={16} />
            <span className="sr-only">Analyze</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Button onClick={onAnalyze} disabled={isAnalyzing || !inputValue}>
            <Send /> Analyze
          </Button>
          <Button variant="secondary" className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={onGenerateSample}>
            <Sparkles /> Generate Sample
          </Button>
          <Button variant="outline" onClick={onClear}>
            <Trash2 /> Clear Chat
          </Button>
        </div>
        
        <div className="controls flex flex-col gap-4">
          <div className="slider-group flex flex-col gap-2">
            <div className="slider-label flex justify-between text-sm font-medium text-muted-foreground">
              <span>Sensitivity</span> <span>Auto</span>
            </div>
            <div className="p-3 bg-primary/10 rounded-md text-sm text-primary/80 text-center">
              🤖 AI automatically adjusts based on context
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="backend-checkbox" defaultChecked disabled />
            <label
              htmlFor="backend-checkbox"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Use Backend API
            </label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
