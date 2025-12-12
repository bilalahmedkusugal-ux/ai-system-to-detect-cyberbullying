"use client"

import { useEffect, useState } from "react";

export default function AppFooter() {
  const [builtDate, setBuiltDate] = useState("");

  useEffect(() => {
    setBuiltDate(new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
  }, []);

  return (
    <footer className="text-center py-8 text-muted-foreground text-sm">
      <div className="font-headline font-semibold text-foreground text-base mb-2">
        Team CyberGuard
      </div>
      <div className="text-xs mb-1">
        Colors: #F0F8FF • #4682B4 • #6495ED • #1F2A44 • #4A5568
      </div>
      {builtDate && <div className="text-xs">{`Built: ${builtDate}`}</div>}
    </footer>
  );
}
