import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, BrainCircuit, Target, ShieldCheck } from "lucide-react";

const steps = [
  {
    icon: <MessageCircle className="mx-auto h-8 w-8 text-primary" />,
    title: "Input",
    desc: "User message",
  },
  {
    icon: <BrainCircuit className="mx-auto h-8 w-8 text-primary" />,
    title: "NLP",
    desc: "Text analysis",
  },
  {
    icon: <Target className="mx-auto h-8 w-8 text-primary" />,
    title: "Classification",
    desc: "Detect toxicity",
  },
  {
    icon: <ShieldCheck className="mx-auto h-8 w-8 text-primary" />,
    title: "Alert",
    desc: "Suggest response",
  },
];

export default function HowItWorksCard() {
  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="font-headline">⚙️ How It Works</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className="step text-center p-4 bg-background rounded-lg transition-transform hover:-translate-y-1"
            >
              <div className="step-icon mb-2">{step.icon}</div>
              <div className="step-title font-semibold text-foreground text-sm mb-1">
                {step.title}
              </div>
              <div className="step-desc text-xs text-muted-foreground">
                {step.desc}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
