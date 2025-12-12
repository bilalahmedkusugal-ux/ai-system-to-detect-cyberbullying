import { Badge } from "@/components/ui/badge";

export default function AppHeader() {
  return (
    <header className="text-center mb-10 animate-fade-in-down">
      <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground mb-2">
        AI System to Detect Cyberbullying
      </h1>
      <p className="text-lg text-muted-foreground mb-3">
        Making online spaces safer with AI
      </p>
      <Badge variant="secondary" className="bg-accent text-accent-foreground py-1 px-4 text-sm font-medium">
        Hackathon Demo
      </Badge>
    </header>
  );
}
