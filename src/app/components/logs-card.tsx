import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { type Log } from "@/app/lib/definitions";
import { cn } from "@/lib/utils";

type LogsCardProps = {
  logs: Log[];
};

export default function LogsCard({ logs }: LogsCardProps) {
  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="font-headline">📜 Detection Logs</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="log-list flex flex-col gap-3">
            {logs.map((log, index) => (
              <div
                key={index}
                className="log-item p-3 bg-muted/50 rounded-lg border-l-4 animate-slide-in-from-left"
                style={{
                  borderLeftColor: log.result.isToxic
                    ? "hsl(var(--destructive))"
                    : "hsl(var(--primary))",
                  animationDelay: `${index * 50}ms`
                }}
              >
                <div className="log-header flex justify-between items-center mb-1">
                  <Badge variant={log.result.isToxic ? "destructive" : "secondary"} className={cn(!log.result.isToxic && "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100")}>
                    {log.result.label}
                  </Badge>
                  <span className="log-meta text-xs text-muted-foreground">
                    {log.timestamp}
                  </span>
                </div>
                <div className="log-meta text-xs text-muted-foreground truncate">
                  {log.result.type} • {log.result.confidence}% confidence
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
