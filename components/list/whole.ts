// "AI-agent" is one word: a line never breaks after its hyphen (a word joiner, which is not seen).
export const whole = (text: string) => text.replace(/AI-(?=\p{L})/gu, "AI-\u2060");
