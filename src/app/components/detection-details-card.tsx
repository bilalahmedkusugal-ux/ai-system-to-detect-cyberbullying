import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { AnalysisResult } from "@/app/lib/definitions";
import { cn } from "@/lib/utils";

type DetectionDetailsCardProps = {
  analysisResult: AnalysisResult;
  isLoading: boolean;
  onReplyClick: (reply: string) => void;
};

export default function DetectionDetailsCard({
  analysisResult,
  isLoading,
  onReplyClick,
}: DetectionDetailsCardProps) {
  const { isToxic, label, type, confidence, highlights, suggestedReplies } = analysisResult;

  const DetailRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="detail-row flex flex-col sm:flex-row sm:justify-between gap-2 py-3 border-b border-border/80 last:border-b-0">
      <span className="detail-label font-semibold text-foreground text-sm">{label}:</span>
      {children}
    </div>
  );

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="font-headline">📊 Detection Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div id="details-content">
          <DetailRow label="Label">
            {confidence > 0 ? (
                <Badge variant={isToxic ? "destructive" : "secondary"} className={cn(!isToxic && "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100")}>
                  {label}
                </Badge>
            ) : (
                <span className="text-sm text-muted-foreground text-right">—</span>
            )}
          </DetailRow>

          <DetailRow label="Type">
            <span className="text-sm text-muted-foreground text-right">{type}</span>
          </DetailRow>

          <DetailRow label="Confidence">
            <span className="text-sm text-muted-foreground text-right">{confidence > 0 ? `${confidence}%` : '—'}</span>
          </DetailRow>

          <DetailRow label="Highlights">
            <div className="highlights-container flex flex-wrap gap-2 justify-end">
              {highlights && highlights.length > 0 ? (
                highlights.map((word, index) => (
                  <Badge key={index} variant="destructive" className="bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100 font-normal">
                    {word}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              )}
            </div>
          </DetailRow>

          <DetailRow label="Suggested Replies">
            <div className="replies-container flex flex-wrap gap-2 justify-end max-w-full">
              {isLoading ? (
                <>
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-7 w-32 rounded-full" />
                  <Skeleton className="h-7 w-28 rounded-full" />
                </>
              ) : suggestedReplies && suggestedReplies.length > 0 ? (
                suggestedReplies.map((reply, index) => (
                  <button
                    key={index}
                    onClick={() => onReplyClick(reply)}
                    className="reply-chip bg-primary/10 text-primary rounded-full px-3 py-1 text-sm transition-all hover:bg-primary hover:text-primary-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                  >
                    {reply}
                  </button>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              )}
            </div>
          </DetailRow>
        </div>
      </CardContent>
    </Card>
  );
}
