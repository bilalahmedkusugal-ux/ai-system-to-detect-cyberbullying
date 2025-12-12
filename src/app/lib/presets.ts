export const presets: Record<string, string> = {
  friendly: "Hey! How was your day? Would love to catch up sometime!",
  heated: "You're completely wrong about this and you never listen to anyone!",
  insult: "You're such an idiot, can't believe you don't understand this.",
  threat: "Watch your back, I know where you live and I'm coming for you.",
  gaming: "Uninstall the game noob, you're trash and ruining it for everyone.",
  school: "Nobody likes you, everyone thinks you're weird and you should just leave."
};

export const presetOptions = [
  { value: "placeholder", label: "Select a preset..." },
  { value: "friendly", label: "Friendly Chat" },
  { value: "heated", label: "Heated Argument" },
  { value: "insult", label: "Insult / Name Calling" },
  { value: "threat", label: "Threatening Message" },
  { value: "gaming", label: "Online Gaming" },
  { value: "school", label: "School Bullying" },
];
