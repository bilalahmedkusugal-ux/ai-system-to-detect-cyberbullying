import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PresetsCardProps = {
  onPresetChange: (value: string) => void;
  presetOptions: { value: string, label: string }[];
};

export default function PresetsCard({ onPresetChange, presetOptions }: PresetsCardProps) {
  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="font-headline">🎭 Quick Presets</CardTitle>
      </CardHeader>
      <CardContent>
        <Select onValueChange={(value) => value !== 'placeholder' && onPresetChange(value)}>
          <SelectTrigger aria-label="Select a preset scenario">
            <SelectValue placeholder="Select a preset..." />
          </SelectTrigger>
          <SelectContent>
            {presetOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} disabled={option.value === 'placeholder'}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );
}
