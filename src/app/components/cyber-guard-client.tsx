"use client";

import { useState, useTransition, useCallback, useEffect } from "react";
import { presets, presetOptions } from "@/app/lib/presets";
import { analyzeMessage } from "@/app/lib/actions";
import type { AnalysisResult, Message, Log } from "@/app/lib/definitions";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { useFirestore } from "@/firebase/provider";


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


export default function CyberGuardClient() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult>(initialAnalysis);
  const [isPending, startTransition] = useTransition();
  const [isClient, setIsClient] = useState(false);

  const firestore = useFirestore();

  const detectionsQuery = firestore ? query(
    collection(firestore, "detections"),
    orderBy("timestamp", "desc"),
    limit(10)
  ) : null;

  const { data: logsData, error: logsError } = useCollection<Log>(detectionsQuery);
  
  const logs: Log[] = logsData ? logsData.map(d => ({
    timestamp: d.timestamp?.toDate ? d.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now',
    result: {
      isToxic: d.label === 'toxic',
      label: d.label === 'toxic' ? 'Toxic' : 'Safe',
      type: d.type || 'N/A',
      confidence: d.confidence ? Math.round(d.confidence * 100) : 0,
    }
  })) : [];


  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleAnalyze = useCallback(() => {
    const message = inputValue.trim();
    if (!message) return;

    // Add user message to chat
    setMessages((prev) => [...prev, { id: Date.now(), content: message, type: "user" }]);
    
    startTransition(async () => {
      const result = await analyzeMessage(message);
      setAnalysisResult(result);

      if (result.isToxic) {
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
            content: `⚠️ Warning: This message has been flagged as ${result.label.toLowerCase()} (${result.confidence}% confidence)`,
            type: "system",
          },
        ]);
      } else {
         setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            content: `✅ Message appears safe (${result.confidence}% confidence)`,
            type: "system",
          },
        ]);
      }
    });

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
            toxicKeywords={analysisResult.highlights || []}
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
          <LogsCard logs={logs} error={logsError} />
        </div>
      </div>

      <AppFooter />
    </>
  );
}
