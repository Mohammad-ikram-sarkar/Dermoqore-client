"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  network:
    "Network error — speech recognition needs a secure context. Open the app via http://localhost or HTTPS (not a LAN IP), use a Chromium-based browser, and ensure you have internet access.",
  "not-allowed": "Microphone access was blocked. Allow microphone permission and retry.",
  "service-not-allowed": "Speech recognition is blocked by your browser settings.",
  "no-speech": "No speech was detected. Please try again.",
  aborted: "Voice recognition was stopped.",
  "audio-capture": "No microphone was found. Please connect a microphone and retry.",
};

export default function VoiceAssistant() {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const startListening = () => {
    if (listening) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Your browser does not support speech recognition. Use a Chromium-based browser (Chrome/Edge)."
      );
      return;
    }

    if (!window.isSecureContext) {
      setError(
        "Speech recognition is blocked: the page must be served over http://localhost or HTTPS (not a LAN IP)."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setError(null);
      setListening(true);
    };

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      console.log("User said:", text);
    };

    recognition.onerror = (event) => {
      const message =
        ERROR_MESSAGES[event.error] ??
        `Speech recognition failed: ${event.error}`;
      setError(message);
      console.error("Speech recognition error:", event.error);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("Could not start voice recognition. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      {error && (
        <span className="max-w-[220px] rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 shadow-sm">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={startListening}
        aria-pressed={listening}
        className="inline-flex items-center gap-2 rounded-full border border-[#332a21]/15 bg-[#f3eee7] px-5 py-2.5 text-sm font-medium text-[#2a2118] shadow-sm transition hover:bg-[#ece4da] active:scale-[0.98] disabled:opacity-60"
      >
        {listening ? (
          <>
            <Square className="h-4 w-4 animate-pulse fill-current" />
            Listening...
          </>
        ) : (
          <>
            <Mic className="h-4 w-4" />
            Talk to AI
          </>
        )}
      </button>
    </div>
  );
}
