import { useState, useRef, useEffect, useCallback } from "react";
import {
  Camera,
  Download,
  Trash2,
  RefreshCw,
  Sparkles,
  Heart,
  Star,
  Smile,
  Zap,
  Music,
  Sun,
  Moon,
  Palette,
  Timer,
  Grid,
  Film,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  Wand2,
  FlipHorizontal,
  Image,
  Layers,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Repeat,
  RotateCcw,
  Clock,
  FrameIcon,
  Sticker,
  Type,
  Rainbow,
} from "lucide-react";

const Photo = () => {
  // ── Sticker data ──────────────────────────────────────────────────────────────
  const STICKERS = [
    "🌸",
    "🌈",
    "⭐",
    "💫",
    "🦋",
    "🌙",
    "☁️",
    "🍭",
    "🎀",
    "💖",
    "✨",
    "🌺",
    "🦄",
    "🎵",
    "🍒",
    "🌻",
    "🐱",
    "🐰",
    "🌟",
    "💎",
    "🎭",
    "🍓",
    "🌊",
    "🦊",
    "🎪",
  ];

  const FILTERS = [
    { name: "Normal", css: "none" },
    { name: "Dreamy", css: "brightness(1.1) saturate(1.3) hue-rotate(10deg)" },
    { name: "Vintage", css: "sepia(0.6) contrast(1.1) brightness(0.9)" },
    { name: "Pastel", css: "saturate(0.7) brightness(1.15) contrast(0.9)" },
    { name: "Noir", css: "grayscale(1) contrast(1.2)" },
    {
      name: "Sunset",
      css: "hue-rotate(-20deg) saturate(1.6) brightness(1.05)",
    },
    { name: "Aurora", css: "hue-rotate(120deg) saturate(1.4) brightness(1.1)" },
    { name: "Candy", css: "saturate(2) brightness(1.1) contrast(0.85)" },
    { name: "Glam", css: "contrast(1.2) brightness(1.1) saturate(1.5)" },
    { name: "Cool", css: "hue-rotate(200deg) saturate(0.8) brightness(1.05)" },
  ];

  const FRAMES = [
    { name: "None", border: "none", bg: "transparent" },
    { name: "Pink", border: "8px solid #f9a8d4", bg: "#fce7f3" },
    { name: "Gold", border: "8px solid #fbbf24", bg: "#fef3c7" },
    { name: "Mint", border: "8px solid #6ee7b7", bg: "#d1fae5" },
    { name: "Lavender", border: "8px solid #c4b5fd", bg: "#ede9fe" },
    { name: "Sky", border: "8px solid #93c5fd", bg: "#dbeafe" },
    { name: "Coral", border: "8px solid #fca5a5", bg: "#fee2e2" },
    { name: "Dashed", border: "5px dashed #f472b6", bg: "transparent" },
  ];

  const LAYOUTS = [
    { name: "1 Photo", count: 1, cols: 1 },
    { name: "2 Strip", count: 2, cols: 1 },
    { name: "3 Strip", count: 3, cols: 1 },
    { name: "4 Grid", count: 4, cols: 2 },
    { name: "6 Grid", count: 6, cols: 3 },
  ];

  const COUNTDOWN_OPTIONS = [3, 5, 10];

  const BGMUSIC = [
    { name: "No Music", freq: null },
    { name: "✨ Dreamy", freq: 432 },
    { name: "🎹 Lofi", freq: 528 },
    { name: "🎵 Pop", freq: 396 },
  ];

  // ── Utilities ─────────────────────────────────────────────────────────────────
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const audioCtxRef = useRef(null);

  const [phase, setPhase] = useState("start"); // start | booth | gallery
  const [photos, setPhotos] = useState([]);
  const [strips, setStrips] = useState([]);
  const [activeStrip, setActiveStrip] = useState(null);

  // Camera settings
  const [filterIdx, setFilterIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(0);
  const [layoutIdx, setLayoutIdx] = useState(2); // default 3-strip
  const [mirrored, setMirrored] = useState(true);
  const [countdown, setCountdown] = useState(3);
  const [countdownOpt, setCountdownOpt] = useState(3);

  // Burst & timer
  const [shooting, setShooting] = useState(false);
  const [burst, setBurst] = useState(false);

  // Overlays
  const [stickers, setStickers] = useState([]); // {id,emoji,x,y}
  const [textOverlay, setTextOverlay] = useState("");
  const [showStickers, setShowStickers] = useState(false);
  const [showText, setShowText] = useState(false);

  // UI
  const [tab, setTab] = useState("filter"); // filter|frame|layout|sticker|text
  const [dark, setDark] = useState(false);
  const [musicIdx, setMusicIdx] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [flashAnim, setFlashAnim] = useState(false);
  const [selfieMode, setSelfieMode] = useState(false); // beauty mode

  // Drag sticker
  const dragRef = useRef(null);

  // ── Camera init ─────────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 1280, height: 720 },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (e) {
      alert("Tidak bisa mengakses kamera. Pastikan izin kamera diberikan!");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase === "booth") startCamera();
    else stopCamera();
    return stopCamera;
  }, [phase]);

  // Apply CSS filter to video
  const filterStyle = FILTERS[filterIdx].css;
  const mirrorStyle = mirrored ? "scaleX(-1)" : "none";

  // ── Capture photo ────────────────────────────────────────────────────────────
  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    const W = video.videoWidth || 640;
    const H = video.videoHeight || 480;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.filter = filterStyle;
    if (mirrored) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, W, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = "none";
    // Beauty mode: very slight gaussian (simulate with brightness)
    if (selfieMode) {
      ctx.globalAlpha = 0.08;
      ctx.filter = "blur(4px)";
      ctx.drawImage(canvas, 0, 0);
      ctx.globalAlpha = 1;
      ctx.filter = "none";
    }
    // Draw stickers on photo
    stickers.forEach((s) => {
      ctx.font = "40px serif";
      ctx.fillText(
        s.emoji,
        (s.x / overlayRef.current?.offsetWidth) * W,
        (s.y / overlayRef.current?.offsetHeight) * H,
      );
    });
    // Draw text
    if (textOverlay) {
      ctx.font = "bold 32px cursive";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#e91e8c";
      ctx.lineWidth = 3;
      ctx.textAlign = "center";
      ctx.strokeText(textOverlay, W / 2, H - 30);
      ctx.fillText(textOverlay, W / 2, H - 30);
    }
    return canvas.toDataURL("image/png");
  }, [filterStyle, mirrored, stickers, textOverlay, selfieMode]);

  // ── Countdown & shoot ────────────────────────────────────────────────────────
  const shoot = useCallback(
    (count = countdownOpt) => {
      if (shooting) return;
      setShooting(true);
      const layout = LAYOUTS[layoutIdx];
      let taken = [];
      let remaining = layout.count;
      let current = count;

      const tick = (photoIdx) => {
        if (current > 0) {
          setCountdown(current);
          current--;
          timerRef.current = setTimeout(() => tick(photoIdx), 1000);
        } else {
          setFlashAnim(true);
          setTimeout(() => setFlashAnim(false), 300);
          setCountdown(null);
          const dataUrl = capturePhoto();
          taken.push(dataUrl);
          remaining--;
          if (remaining > 0) {
            current = count;
            timerRef.current = setTimeout(() => tick(photoIdx + 1), 500);
          } else {
            // Build strip
            buildStrip(taken, layout).then((stripUrl) => {
              setStrips((prev) => [
                {
                  id: Date.now(),
                  url: stripUrl,
                  photos: taken,
                  layout: layout.name,
                },
                ...prev,
              ]);
              setActiveStrip({ id: Date.now(), url: stripUrl, photos: taken });
              setPhase("gallery");
            });
            setShooting(false);
          }
        }
      };
      tick(0);
    },
    [shooting, countdownOpt, layoutIdx, capturePhoto],
  );

  // ── Build strip canvas ───────────────────────────────────────────────────────
  const buildStrip = async (photoUrls, layout) => {
    const frame = FRAMES[frameIdx];
    const PAD = 20;
    const GAP = 10;
    const PHOTO_W = 400;
    const PHOTO_H = 300;
    const cols = layout.cols;
    const rows = Math.ceil(layout.count / cols);
    const W = cols * PHOTO_W + (cols + 1) * GAP + PAD * 2;
    const H = rows * PHOTO_H + (rows + 1) * GAP + PAD * 2 + 50;

    const offscreen = document.createElement("canvas");
    offscreen.width = W;
    offscreen.height = H;
    const ctx = offscreen.getContext("2d");

    // Background
    const bg =
      frame.bg !== "transparent" ? frame.bg : dark ? "#1a1a2e" : "#fdf2f8";
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Load images
    const imgs = await Promise.all(
      photoUrls.map(
        (url) =>
          new Promise((res, rej) => {
            const img = new window.Image();
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = url;
          }),
      ),
    );

    imgs.forEach((img, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = PAD + col * (PHOTO_W + GAP) + GAP;
      const y = PAD + row * (PHOTO_H + GAP) + GAP;
      ctx.save();
      drawRoundedRect(ctx, x, y, PHOTO_W, PHOTO_H, 12);
      ctx.clip();
      ctx.drawImage(img, x, y, PHOTO_W, PHOTO_H);
      ctx.restore();

      // Frame border on each photo
      if (frame.border !== "none") {
        const [thick, , color] = frame.border.split(" ");
        const t = parseInt(thick);
        ctx.strokeStyle = color;
        ctx.lineWidth = t;
        drawRoundedRect(
          ctx,
          x + t / 2,
          y + t / 2,
          PHOTO_W - t,
          PHOTO_H - t,
          12,
        );
        ctx.stroke();
      }
    });

    // Footer branding
    ctx.fillStyle = "#ec4899";
    ctx.font = "bold 18px cursive";
    ctx.textAlign = "center";
    ctx.fillText(
      "✨ Photobooth ✨  " + new Date().toLocaleDateString("id-ID"),
      W / 2,
      H - 15,
    );

    return offscreen.toDataURL("image/png");
  };

  // ── Burst mode ───────────────────────────────────────────────────────────────
  const shootBurst = useCallback(() => {
    const COUNT = 5;
    let taken = [];
    let i = 0;
    const iv = setInterval(() => {
      setFlashAnim(true);
      setTimeout(() => setFlashAnim(false), 150);
      const d = capturePhoto();
      taken.push(d);
      i++;
      if (i >= COUNT) {
        clearInterval(iv);
        buildStrip(taken, { count: 5, cols: 5, name: "Burst" }).then((u) => {
          setStrips((prev) => [
            { id: Date.now(), url: u, photos: taken, layout: "Burst" },
            ...prev,
          ]);
          setActiveStrip({ id: Date.now(), url: u, photos: taken });
          setPhase("gallery");
        });
      }
    }, 300);
  }, [capturePhoto, frameIdx, dark]);

  // ── Sticker drag ─────────────────────────────────────────────────────────────
  const onStickerMouseDown = (e, id) => {
    dragRef.current = { id, startX: e.clientX, startY: e.clientY };
  };
  const onOverlayMouseMove = (e) => {
    if (!dragRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    setStickers((prev) =>
      prev.map((s) =>
        s.id === dragRef.current.id
          ? {
              ...s,
              x: Math.max(
                0,
                Math.min(rect.width - 40, e.clientX - rect.left - 20),
              ),
              y: Math.max(
                0,
                Math.min(rect.height - 40, e.clientY - rect.top - 20),
              ),
            }
          : s,
      ),
    );
  };
  const onOverlayMouseUp = () => {
    dragRef.current = null;
  };

  // ── Download ──────────────────────────────────────────────────────────────────
  const downloadStrip = (url, name = "photobooth") => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}-${Date.now()}.png`;
    a.click();
  };

  // ── Simple tone music ─────────────────────────────────────────────────────────
  const toggleMusic = () => {
    if (BGMUSIC[musicIdx].freq === null) return;
    if (!audioCtxRef.current)
      audioCtxRef.current = new (
        window.AudioContext || window.webkitAudioContext
      )();
    if (musicPlaying) {
      audioCtxRef.current.suspend();
      setMusicPlaying(false);
    } else {
      audioCtxRef.current.resume();
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = "sine";
      osc.frequency.value = BGMUSIC[musicIdx].freq;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      setMusicPlaying(true);
    }
  };

  // ── START SCREEN ─────────────────────────────────────────────────────────────
  if (phase === "start")
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center relative overflow-hidden ${dark ? "bg-gray-950" : "bg-pink-50"}`}
        style={{ fontFamily: "'Pacifico', cursive" }}
      >
        {/* Animated BG blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {["#fda4af", "#f9a8d4", "#c4b5fd", "#93c5fd", "#6ee7b7"].map(
            (c, i) => (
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
            ),
          )}
        </div>

        <div className="relative z-10 text-center px-6">
          <div className="text-7xl mb-4 animate-bounce">📸</div>
          <h1 className="text-5xl md:text-7xl font-bold mb-3 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent drop-shadow-lg">
            Kawaii Booth
          </h1>
          <p
            className={`text-lg md:text-xl mb-10 ${dark ? "text-pink-300" : "text-pink-600"}`}
            style={{ fontFamily: "sans-serif" }}
          >
            ✨ Photobooth estetik & penuh keajaiban ✨
          </p>

          <div className="flex flex-wrap gap-4 justify-center mb-10">
            {[
              "🎨 10 Filter Keren",
              "🖼️ 8 Frame Lucu",
              "📐 5 Layout",
              "🌸 Stiker Drag & Drop",
              "⚡ Burst Mode",
              "🔤 Text Custom",
            ].map((f) => (
              <span
                key={f}
                className="px-4 py-2 rounded-full text-sm font-semibold shadow-md"
                style={{
                  fontFamily: "sans-serif",
                  background: dark ? "#312e81" : "#fce7f3",
                  color: dark ? "#c4b5fd" : "#9333ea",
                }}
              >
                {f}
              </span>
            ))}
          </div>

          <button
            onClick={() => setPhase("booth")}
            className="px-10 py-4 rounded-full text-white text-xl font-bold shadow-2xl transform hover:scale-105 transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, #ec4899, #8b5cf6, #06b6d4)",
            }}
          >
            🌸 Mulai Sesi Foto!
          </button>

          <button
            onClick={() => setDark((d) => !d)}
            className="absolute top-6 right-6 p-3 rounded-full shadow-lg transition-all"
            style={{ background: dark ? "#312e81" : "#fce7f3" }}
          >
            {dark ? (
              <Sun size={20} color="#fbbf24" />
            ) : (
              <Moon size={20} color="#6d28d9" />
            )}
          </button>
        </div>

        {/* Load Google font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap"
          rel="stylesheet"
        />
      </div>
    );

  // ── GALLERY ───────────────────────────────────────────────────────────────────
  if (phase === "gallery")
    return (
      <div
        className={`min-h-screen ${dark ? "bg-gray-950 text-white" : "bg-pink-50 text-gray-800"}`}
        style={{ fontFamily: "sans-serif" }}
      >
        <link
          href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap"
          rel="stylesheet"
        />

        {/* Header */}
        <div
          className="flex items-center justify-between p-4 border-b"
          style={{ borderColor: dark ? "#312e81" : "#fce7f3" }}
        >
          <button
            onClick={() => setPhase("booth")}
            className="flex items-center gap-2 text-pink-500 font-semibold hover:text-pink-700"
          >
            <ChevronLeft size={20} /> Kembali Foto
          </button>
          <h1
            className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent"
            style={{ fontFamily: "Pacifico, cursive" }}
          >
            Galeri ✨
          </h1>
          <button
            onClick={() => setDark((d) => !d)}
            className="p-2 rounded-full"
            style={{ background: dark ? "#1e1b4b" : "#fce7f3" }}
          >
            {dark ? (
              <Sun size={18} color="#fbbf24" />
            ) : (
              <Moon size={18} color="#6d28d9" />
            )}
          </button>
        </div>

        <div className="max-w-5xl mx-auto p-4">
          {/* Active strip preview */}
          {activeStrip && (
            <div className="mb-8 text-center">
              <p className="text-pink-500 font-bold mb-3 text-lg">
                🎉 Strip Terbaru Kamu!
              </p>
              <div className="inline-block rounded-2xl overflow-hidden shadow-2xl border-4 border-pink-300">
                <img
                  src={activeStrip.url}
                  alt="strip"
                  className="max-w-full max-h-96 object-contain"
                />
              </div>
              <div className="flex gap-3 justify-center mt-4 flex-wrap">
                <button
                  onClick={() => downloadStrip(activeStrip.url)}
                  className="flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold shadow-lg hover:scale-105 transition-all"
                  style={{
                    background: "linear-gradient(135deg, #ec4899, #8b5cf6)",
                  }}
                >
                  <Download size={18} /> Download Strip
                </button>
                <button
                  onClick={() => setPhase("booth")}
                  className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-all"
                  style={{
                    background: dark ? "#312e81" : "#fce7f3",
                    color: dark ? "#c4b5fd" : "#7c3aed",
                  }}
                >
                  <RefreshCw size={18} /> Foto Lagi
                </button>
              </div>
            </div>
          )}

          {/* Strip history */}
          {strips.length > 0 && (
            <>
              <h2 className="text-xl font-bold mb-4 text-pink-500">
                📚 Semua Strip
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {strips.map((s) => (
                  <div
                    key={s.id}
                    className="relative group rounded-xl overflow-hidden shadow-lg border-2"
                    style={{ borderColor: dark ? "#4c1d95" : "#fbcfe8" }}
                  >
                    <img
                      src={s.url}
                      alt="strip"
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                      <button
                        onClick={() => downloadStrip(s.url)}
                        className="p-2 rounded-full bg-white shadow-md hover:scale-110 transition-all"
                      >
                        <Download size={18} color="#ec4899" />
                      </button>
                      <button
                        onClick={() =>
                          setStrips((prev) => prev.filter((x) => x.id !== s.id))
                        }
                        className="p-2 rounded-full bg-white shadow-md hover:scale-110 transition-all"
                      >
                        <Trash2 size={18} color="#ef4444" />
                      </button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                      <span className="text-white text-xs">{s.layout}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {strips.length === 0 && (
            <div className="text-center py-20 opacity-50">
              <div className="text-6xl mb-4">📷</div>
              <p>Belum ada foto. Yuk mulai sesi foto!</p>
            </div>
          )}
        </div>
      </div>
    );

  // ── BOOTH ─────────────────────────────────────────────────────────────────────
  const layout = LAYOUTS[layoutIdx];
  return (
    <div
      className={`min-h-screen flex flex-col ${dark ? "bg-gray-950 text-white" : "bg-pink-50 text-gray-800"}`}
      style={{ fontFamily: "sans-serif" }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap"
        rel="stylesheet"
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Flash effect */}
      {flashAnim && (
        <div
          className="fixed inset-0 bg-white z-50 opacity-80 pointer-events-none animate-ping"
          style={{ animationIterationCount: 1 }}
        />
      )}

      {/* ── TOP BAR ── */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{
          borderColor: dark ? "#312e81" : "#fce7f3",
          background: dark ? "#0f0728" : "#fff0f8",
        }}
      >
        <button
          onClick={() => setPhase("start")}
          className="flex items-center gap-1 text-pink-500 hover:text-pink-700 font-semibold"
        >
          <ChevronLeft size={20} /> Home
        </button>
        <h1
          className="text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent"
          style={{ fontFamily: "Pacifico, cursive" }}
        >
          Kawaii Booth 📸
        </h1>
        <div className="flex gap-2 items-center">
          {strips.length > 0 && (
            <button
              onClick={() => setPhase("gallery")}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              <Image size={15} /> Galeri ({strips.length})
            </button>
          )}
          <button
            onClick={() => setDark((d) => !d)}
            className="p-2 rounded-full"
            style={{ background: dark ? "#1e1b4b" : "#fce7f3" }}
          >
            {dark ? (
              <Sun size={17} color="#fbbf24" />
            ) : (
              <Moon size={17} color="#6d28d9" />
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 gap-0">
        {/* ── LEFT PANEL ── */}
        <div
          className="w-full lg:w-72 flex-shrink-0 border-r p-3 overflow-y-auto"
          style={{
            borderColor: dark ? "#312e81" : "#fce7f3",
            background: dark ? "#0a0520" : "#fff8fc",
          }}
        >
          {/* Tab nav */}
          <div className="flex flex-wrap gap-1 mb-4">
            {[
              { key: "filter", icon: <Palette size={14} />, label: "Filter" },
              { key: "frame", icon: <FrameIcon size={14} />, label: "Frame" },
              { key: "layout", icon: <Grid size={14} />, label: "Layout" },
              { key: "sticker", icon: <Sticker size={14} />, label: "Stiker" },
              { key: "text", icon: <Type size={14} />, label: "Teks" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={{
                  background:
                    tab === t.key
                      ? "linear-gradient(135deg, #ec4899, #8b5cf6)"
                      : dark
                        ? "#1e1b4b"
                        : "#fce7f3",
                  color: tab === t.key ? "white" : dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Filter tab */}
          {tab === "filter" && (
            <div className="grid grid-cols-2 gap-2">
              {FILTERS.map((f, i) => (
                <button
                  key={f.name}
                  onClick={() => setFilterIdx(i)}
                  className="relative overflow-hidden rounded-xl text-xs font-bold transition-all hover:scale-105"
                  style={{
                    border:
                      filterIdx === i
                        ? "3px solid #ec4899"
                        : "3px solid transparent",
                    padding: "6px 4px",
                    textAlign: "center",
                    background: dark ? "#1e1b4b" : "#fce7f3",
                    color: dark ? "#f0abfc" : "#7c3aed",
                  }}
                >
                  <div
                    className="w-full h-12 rounded-lg mb-1 overflow-hidden"
                    style={{
                      filter: f.css,
                      background:
                        "linear-gradient(135deg,#f9a8d4,#c4b5fd,#6ee7b7)",
                    }}
                  />
                  {f.name}
                </button>
              ))}
            </div>
          )}

          {/* Frame tab */}
          {tab === "frame" && (
            <div className="grid grid-cols-2 gap-2">
              {FRAMES.map((f, i) => (
                <button
                  key={f.name}
                  onClick={() => setFrameIdx(i)}
                  className="rounded-xl p-3 text-xs font-bold transition-all hover:scale-105"
                  style={{
                    border:
                      frameIdx === i
                        ? "3px solid #ec4899"
                        : f.border !== "none"
                          ? f.border
                          : dark
                            ? "3px solid #312e81"
                            : "3px solid #fce7f3",
                    background:
                      f.bg !== "transparent"
                        ? f.bg
                        : dark
                          ? "#1e1b4b"
                          : "#f9fafb",
                    color: dark ? "#e879f9" : "#7c3aed",
                  }}
                >
                  {f.name}
                </button>
              ))}
            </div>
          )}

          {/* Layout tab */}
          {tab === "layout" && (
            <div className="space-y-2">
              {LAYOUTS.map((l, i) => (
                <button
                  key={l.name}
                  onClick={() => setLayoutIdx(i)}
                  className="w-full py-3 rounded-xl text-sm font-bold flex items-center gap-3 px-4 transition-all hover:scale-102"
                  style={{
                    background:
                      layoutIdx === i
                        ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                        : dark
                          ? "#1e1b4b"
                          : "#fce7f3",
                    color:
                      layoutIdx === i ? "white" : dark ? "#c4b5fd" : "#7c3aed",
                  }}
                >
                  <Grid size={16} />
                  {l.name}
                  {layoutIdx === i && <span className="ml-auto">✓</span>}
                </button>
              ))}

              {/* Countdown */}
              <div className="mt-4">
                <p
                  className="text-xs font-bold mb-2"
                  style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
                >
                  ⏱ Countdown
                </p>
                <div className="flex gap-2">
                  {COUNTDOWN_OPTIONS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCountdownOpt(c)}
                      className="flex-1 py-2 rounded-xl text-sm font-bold transition-all"
                      style={{
                        background:
                          countdownOpt === c
                            ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                            : dark
                              ? "#1e1b4b"
                              : "#fce7f3",
                        color:
                          countdownOpt === c
                            ? "white"
                            : dark
                              ? "#c4b5fd"
                              : "#7c3aed",
                      }}
                    >
                      {c}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sticker tab */}
          {tab === "sticker" && (
            <div>
              <p className="text-xs mb-2 opacity-60">
                Klik untuk tambah stiker, drag untuk pindah!
              </p>
              <div className="grid grid-cols-5 gap-2">
                {STICKERS.map((e) => (
                  <button
                    key={e}
                    onClick={() =>
                      setStickers((prev) => [
                        ...prev,
                        {
                          id: Date.now() + Math.random(),
                          emoji: e,
                          x: 80,
                          y: 80,
                        },
                      ])
                    }
                    className="text-2xl p-1 rounded-lg hover:scale-125 transition-all"
                    style={{ background: dark ? "#1e1b4b" : "#fce7f3" }}
                  >
                    {e}
                  </button>
                ))}
              </div>
              {stickers.length > 0 && (
                <button
                  onClick={() => setStickers([])}
                  className="mt-3 w-full py-2 rounded-xl text-xs font-bold"
                  style={{
                    background: dark ? "#450a0a" : "#fee2e2",
                    color: "#ef4444",
                  }}
                >
                  <Trash2 size={12} className="inline mr-1" /> Hapus Semua
                  Stiker
                </button>
              )}
            </div>
          )}

          {/* Text tab */}
          {tab === "text" && (
            <div>
              <p className="text-xs mb-2 opacity-60">
                Teks akan muncul di bagian bawah foto
              </p>
              <textarea
                value={textOverlay}
                onChange={(e) => setTextOverlay(e.target.value)}
                placeholder="Tulis sesuatu... 💖"
                className="w-full rounded-xl p-3 text-sm resize-none outline-none"
                rows={3}
                style={{
                  background: dark ? "#1e1b4b" : "#fce7f3",
                  color: dark ? "#f0abfc" : "#7c3aed",
                  border: "2px solid",
                  borderColor: dark ? "#4c1d95" : "#f9a8d4",
                }}
              />
              {textOverlay && (
                <button
                  onClick={() => setTextOverlay("")}
                  className="mt-2 w-full py-2 rounded-xl text-xs font-bold"
                  style={{
                    background: dark ? "#450a0a" : "#fee2e2",
                    color: "#ef4444",
                  }}
                >
                  Hapus Teks
                </button>
              )}
            </div>
          )}

          {/* Camera settings */}
          <div
            className="mt-4 pt-4 border-t space-y-2"
            style={{ borderColor: dark ? "#312e81" : "#fce7f3" }}
          >
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">
              Kamera
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setMirrored((m) => !m)}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: mirrored
                    ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                    : dark
                      ? "#1e1b4b"
                      : "#fce7f3",
                  color: mirrored ? "white" : dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                <FlipHorizontal size={14} /> Mirror
              </button>
              <button
                onClick={() => setSelfieMode((m) => !m)}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: selfieMode
                    ? "linear-gradient(135deg,#f59e0b,#ec4899)"
                    : dark
                      ? "#1e1b4b"
                      : "#fce7f3",
                  color: selfieMode ? "white" : dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                <Sparkles size={14} /> Beauty
              </button>
            </div>
          </div>

          {/* Music */}
          <div
            className="mt-3 pt-3 border-t space-y-2"
            style={{ borderColor: dark ? "#312e81" : "#fce7f3" }}
          >
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">
              Musik
            </p>
            <div className="flex flex-wrap gap-1">
              {BGMUSIC.map((m, i) => (
                <button
                  key={m.name}
                  onClick={() => setMusicIdx(i)}
                  className="px-2 py-1 rounded-full text-xs font-bold transition-all"
                  style={{
                    background:
                      musicIdx === i
                        ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                        : dark
                          ? "#1e1b4b"
                          : "#fce7f3",
                    color:
                      musicIdx === i ? "white" : dark ? "#c4b5fd" : "#7c3aed",
                  }}
                >
                  {m.name}
                </button>
              ))}
            </div>
            {BGMUSIC[musicIdx].freq && (
              <button
                onClick={toggleMusic}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: musicPlaying
                    ? "linear-gradient(135deg,#10b981,#06b6d4)"
                    : dark
                      ? "#1e1b4b"
                      : "#fce7f3",
                  color: musicPlaying ? "white" : dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                {musicPlaying ? (
                  <>
                    <Pause size={14} /> Stop Musik
                  </>
                ) : (
                  <>
                    <Play size={14} /> Play Musik
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* ── CENTER: CAMERA ── */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
          {/* Countdown display */}
          {countdown !== null && (
            <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
              <div
                className="text-9xl font-bold text-white drop-shadow-2xl animate-ping"
                style={{ animationIterationCount: 1 }}
              >
                {countdown}
              </div>
            </div>
          )}

          {/* Camera view */}
          <div
            className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
            style={{
              border:
                FRAMES[frameIdx].border !== "none"
                  ? FRAMES[frameIdx].border
                  : dark
                    ? "4px solid #4c1d95"
                    : "4px solid #f9a8d4",
              background: dark ? "#1e1b4b" : "#fce7f3",
            }}
            ref={overlayRef}
            onMouseMove={onOverlayMouseMove}
            onMouseUp={onOverlayMouseUp}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full aspect-video object-cover"
              style={{
                filter: filterStyle,
                transform: mirrorStyle,
                display: "block",
              }}
            />

            {/* Sticker overlay */}
            {stickers.map((s) => (
              <div
                key={s.id}
                className="absolute text-4xl cursor-grab select-none"
                style={{ left: s.x, top: s.y, zIndex: 20 }}
                onMouseDown={(e) => onStickerMouseDown(e, s.id)}
                onDoubleClick={() =>
                  setStickers((prev) => prev.filter((x) => x.id !== s.id))
                }
              >
                {s.emoji}
              </div>
            ))}

            {/* Text preview */}
            {textOverlay && (
              <div
                className="absolute bottom-4 left-0 right-0 text-center pointer-events-none"
                style={{ zIndex: 20 }}
              >
                <span
                  className="text-2xl font-bold text-white drop-shadow-lg"
                  style={{
                    WebkitTextStroke: "1px #e91e8c",
                    fontFamily: "cursive",
                  }}
                >
                  {textOverlay}
                </span>
              </div>
            )}

            {/* Beauty mode indicator */}
            {selfieMode && (
              <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 z-20">
                <Sparkles size={12} /> Beauty
              </div>
            )}

            {/* Layout indicator */}
            <div className="absolute top-3 left-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs font-bold z-20">
              {layout.name} · {FILTERS[filterIdx].name}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            {/* Main shoot button */}
            <button
              onClick={() => shoot(countdownOpt)}
              disabled={shooting}
              className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transform hover:scale-105 transition-all disabled:opacity-50"
              style={{
                background:
                  "linear-gradient(135deg, #ec4899, #8b5cf6, #06b6d4)",
              }}
            >
              <Camera size={32} color="white" />
              <div
                className="absolute -bottom-6 text-xs font-bold"
                style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
              >
                {countdownOpt}s
              </div>
            </button>

            {/* Burst mode */}
            <button
              onClick={shootBurst}
              disabled={shooting}
              className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl font-bold text-sm disabled:opacity-50 transition-all hover:scale-105"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              <Zap size={20} />
              <span className="text-xs">Burst</span>
            </button>

            {/* Immediate shot */}
            <button
              onClick={() => shoot(0)}
              disabled={shooting}
              className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl font-bold text-sm disabled:opacity-50 transition-all hover:scale-105"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              <Wand2 size={20} />
              <span className="text-xs">Langsung</span>
            </button>

            {/* Reset stickers */}
            <button
              onClick={() => {
                setStickers([]);
                setTextOverlay("");
                setFilterIdx(0);
                setFrameIdx(0);
              }}
              className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl font-bold text-sm transition-all hover:scale-105"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              <RotateCcw size={20} />
              <span className="text-xs">Reset</span>
            </button>
          </div>

          {/* Tips */}
          <p className="mt-6 text-xs opacity-50 text-center max-w-sm">
            💡 Double-klik stiker untuk hapus · Drag stiker untuk pindah ·
            Beauty mode memperhalus kulit
          </p>
        </div>

        {/* ── RIGHT: RECENT STRIPS ── */}
        <div
          className="w-full lg:w-48 border-l p-3 overflow-y-auto hidden lg:block"
          style={{
            borderColor: dark ? "#312e81" : "#fce7f3",
            background: dark ? "#0a0520" : "#fff8fc",
          }}
        >
          <p className="text-xs font-bold uppercase tracking-wider mb-3 opacity-60">
            Strip Terbaru
          </p>
          {strips.slice(0, 8).map((s) => (
            <div
              key={s.id}
              className="mb-3 group relative rounded-xl overflow-hidden shadow cursor-pointer hover:scale-105 transition-all"
              onClick={() => {
                setActiveStrip(s);
                setPhase("gallery");
              }}
            >
              <img
                src={s.url}
                alt="strip"
                className="w-full h-24 object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <Download size={16} color="white" />
              </div>
            </div>
          ))}
          {strips.length === 0 && (
            <div className="text-center opacity-30 mt-10">
              <Film size={32} className="mx-auto mb-2" />
              <p className="text-xs">Strip akan muncul di sini</p>
            </div>
          )}
          {strips.length > 0 && (
            <button
              onClick={() => setPhase("gallery")}
              className="w-full py-2 rounded-xl text-xs font-bold mt-2"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              Lihat Semua →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Photo;
