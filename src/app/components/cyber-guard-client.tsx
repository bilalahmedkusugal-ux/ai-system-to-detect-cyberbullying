"use client";

import { useState, useTransition, useCallback, useEffect } from "react";
import { presets, presetOptions } from "@/app/lib/presets";
import { getSuggestedReplies } from "@/app/lib/actions";
import type { AnalysisResult, Message, Log } from "@/app/lib/definitions";

import AppHeader from "./app-header";
import AppFooter from "./app-footer";
import LiveDemoCard from "./live-demo-card";
import HowItWorksCard from "./how-it-works-card";
import DetectionDetailsCard from "./detection-details-card";
import PresetsCard from "./presets-card";
import LogsCard from "./logs-card";

const initialMessages: Message[] = [
  {
    id: 1,
    content: "Welcome! Type a message to analyze for cyberbullying.",
    type: "system",
  },
];

const initialAnalysis: AnalysisResult = {
  isToxic: false,
  label: "Safe",
  type: "—",
  confidence: 0,
  highlights: [],
  suggestedReplies: [],
};

const initialLogs: Log[] = [
  {
    timestamp: "Just now",
    result: {
      isToxic: false,
      label: "Safe",
      type: "Awaiting first analysis...",
      confidence: 0,
    },
  },
];

const toxicKeywords = {
  insult: ["idiot", "stupid", "dumb", "loser", "trash", "noob", "weird"],
  threat: ["watch your back", "coming for you", "you'll regret", "gonna get you"],
  profanity: ["hate", "kill", "die"],
  bullying: ["nobody likes you", "everyone thinks", "you should leave", "uninstall"]
};

function detectToxicity(message: string): Omit<AnalysisResult, 'suggestedReplies'> {
  const lowerMessage = message.toLowerCase();
  const highlights: string[] = [];
  let toxicType = "None";
  let isToxic = false;

  for (const [type, keywords] of Object.entries(toxicKeywords)) {
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        highlights.push(keyword);
        toxicType = type.charAt(0).toUpperCase() + type.slice(1);
        isToxic = true;
      }
    }
  }

  let confidence;
  if (isToxic) {
    const baseConfidence = 60;
    const wordBonus = highlights.length * 12;
    const lengthFactor = message.length > 50 ? 5 : 10;
    confidence = Math.min(baseConfidence + wordBonus + lengthFactor, 97);
  } else {
    const baseConfidence = 80;
    const lengthBonus = Math.min(message.length / 20, 15);
    confidence = Math.min(baseConfidence + lengthBonus, 95);
  }

  return {
    isToxic,
    label: isToxic ? "Toxic" : "Safe",
    type: toxicType,
    confidence: Math.round(confidence),
    highlights: [...new Set(highlights)],
  };
}

export default function CyberGuardClient() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult>(initialAnalysis);
  const [logs, setLogs] = useState<Log[]>(initialLogs);
  const [isPending, startTransition] = useTransition();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleAnalyze = useCallback(() => {
    const message = inputValue.trim();
    if (!message) return;

    // Add user message to chat
    setMessages((prev) => [...prev, { id: Date.now(), content: message, type: "user" }]);
    
    // Perform local toxicity detection
    const detection = detectToxicity(message);
    const newAnalysisResult: AnalysisResult = { ...detection, suggestedReplies: detection.isToxic ? [] : ["Thanks for sharing!", "Great to hear from you", "Keep the conversation positive"] };
    setAnalysisResult(newAnalysisResult);

    // Add system response message
    if (detection.isToxic) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          content: message,
          type: "system",
          isHighlighted: true,
        },
        {
          id: Date.now() + 2,
          content: `⚠️ Warning: This message has been flagged as ${detection.label.toLowerCase()} (${detection.confidence}% confidence)`,
          type: "system",
        },
      ]);
    } else {
       setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          content: `✅ Message appears safe (${detection.confidence}% confidence)`,
          type: "system",
        },
      ]);
    }

    // Update logs
    const newLog: Log = {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      result: {
        isToxic: detection.isToxic,
        label: detection.label,
        type: detection.type,
        confidence: detection.confidence
      }
    };
    setLogs(prev => [newLog, ...prev].slice(0, 10));

    // If toxic, fetch AI-suggested replies
    if (detection.isToxic) {
      startTransition(async () => {
        const replies = await getSuggestedReplies(message);
        setAnalysisResult(prev => ({...prev, suggestedReplies: replies}));
      });
    }

    setInputValue("");
  }, [inputValue]);

  const handleGenerateSample = useCallback(() => {
    const samples = Object.values(presets);
    const randomSample = samples[Math.floor(Math.random() * samples.length)];
    setInputValue(randomSample);
  }, []);

  const handleClear = useCallback(() => {
    setMessages([
      {
        id: 1,
        content: "Chat cleared. Ready for new analysis.",
        type: "system",
      },
    ]);
  }, []);

  const handlePresetChange = useCallback((value: string) => {
    if (value && presets[value]) {
      setInputValue(presets[value]);
    }
  }, []);
  
  const handleReplyClick = useCallback((reply: string) => {
    setInputValue(reply);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <>
      <AppHeader />

      <div className="main-grid grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        {/* Left Column */}
        <div className="left-column lg:col-span-3 flex flex-col gap-6">
          <LiveDemoCard
            messages={messages}
            inputValue={inputValue}
            setInputValue={setInputValue}
            onAnalyze={handleAnalyze}
            onGenerateSample={handleGenerateSample}
            onClear={handleClear}
            isAnalyzing={isPending}
            toxicKeywords={Object.values(toxicKeywords).flat()}
          />
          <HowItWorksCard />
        </div>

        {/* Right Column */}
        <div className="right-column lg:col-span-2 flex flex-col gap-6">
          <DetectionDetailsCard 
            analysisResult={analysisResult}
            isLoading={isPending}
            onReplyClick={handleReplyClick}
          />
          <PresetsCard 
            onPresetChange={handlePresetChange}
            presetOptions={presetOptions}
          />
          <LogsCard logs={logs} />
        </div>
      </div>

      <AppFooter />
    </>
  );
}
