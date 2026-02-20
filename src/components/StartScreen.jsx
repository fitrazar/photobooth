import React from "react";
import {
  Sun,
  Moon,
  Camera,
  Zap,
  Palette,
  Grid,
  Smile,
  Wand2,
  Flower,
  Star,
} from "lucide-react";

const StartScreen = ({ dark, setDark, onStart }) => {
  const FEATURES = [
    { icon: "🎨", label: "10 Filter Keren" },
    { icon: "🖼️", label: "8 Frame Lucu" },
    { icon: "📐", label: "5 Layout" },
    { icon: "🌸", label: "Stiker Drag & Drop" },
    { icon: "⚡", label: "Burst Mode" },
    { icon: "🤖", label: "AI Background Remove" },
    { icon: "🎨", label: "Drawing Tool" },
    { icon: "🎞️", label: "GIF Export" },
    { icon: "🧍", label: "Pose Guide" },
    { icon: "😊", label: "Smile Detector" },
    { icon: "👁️", label: "Blink Warning" },
    { icon: "🤝", label: "Duet Mode WebRTC" },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden ${dark ? "bg-gray-950" : "bg-pink-50"}`}
      style={{ fontFamily: "'Pacifico', cursive" }}
    >
      {/* Animated BG blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {["#fda4af", "#f9a8d4", "#c4b5fd", "#93c5fd", "#6ee7b7"].map((c, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-30 animate-pulse"
            style={{
              background: c,
              width: `${150 + i * 60}px`,
              height: `${150 + i * 60}px`,
              left: `${[10, 70, 20, 60, 40][i]}%`,
              top: `${[15, 25, 55, 65, 35][i]}%`,
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${3 + i}s`,
              filter: "blur(30px)",
            }}
          />
        ))}
      </div>

      {/* Dark mode toggle */}
      <button
        onClick={() => setDark((d) => !d)}
        className="absolute top-6 right-6 p-3 rounded-full shadow-lg z-10 transition-all"
        style={{ background: dark ? "#312e81" : "#fce7f3" }}
      >
        {dark ? (
          <Sun size={20} color="#fbbf24" />
        ) : (
          <Moon size={20} color="#6d28d9" />
        )}
      </button>

      <div className="relative z-10 text-center px-6 max-w-3xl w-full">
        <div className="text-7xl mb-4 animate-bounce">📸</div>
        <h1 className="text-5xl md:text-7xl font-bold mb-3 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent drop-shadow-lg">
          Kawaii Booth
        </h1>
        <p
          className={`text-lg md:text-xl mb-8 ${dark ? "text-pink-300" : "text-pink-600"}`}
          style={{ fontFamily: "sans-serif" }}
        >
          <Star /> Photobooth estetik & penuh keajaiban <Star />
        </p>

        {/* Feature badges */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {FEATURES.map((f) => (
            <span
              key={f.label}
              className="px-3 py-1.5 rounded-full text-xs font-semibold shadow-md"
              style={{
                fontFamily: "sans-serif",
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#9333ea",
              }}
            >
              {f.icon} {f.label}
            </span>
          ))}
        </div>

        <button
          onClick={onStart}
          className="px-10 py-4 rounded-full text-white text-xl font-bold shadow-2xl transform hover:scale-105 transition-all duration-300"
          style={{
            background: "linear-gradient(135deg, #ec4899, #8b5cf6, #06b6d4)",
          }}
        >
          <Flower /> Mulai Sesi Foto!
        </button>
      </div>
    </div>
  );
};

export default StartScreen;
