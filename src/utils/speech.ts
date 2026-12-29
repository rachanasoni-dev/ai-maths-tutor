let lastText = "";
let lastAt = 0;

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function speak(text: string) {
  if (!speechSupported()) return;
  const now = Date.now();
  if (text === lastText && now - lastAt < 600) return; // StrictMode double-invoke guard
  lastText = text;
  lastAt = now;
  const clean = text
    .replace(/\*\*/g, "")
    .replace(/\^2/g, " squared")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/−/g, " minus ");
  const u = new SpeechSynthesisUtterance(clean);
  u.rate = 1;
  u.pitch = 1.08;
  window.speechSynthesis.speak(u);
}

export function stopSpeech() {
  if (speechSupported()) window.speechSynthesis.cancel();
}
