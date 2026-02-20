/* eslint-disable no-unused-vars */
import { useRef, useEffect, useCallback, useState } from "react";
import {
  Camera,
  Zap,
  Wand2,
  RotateCcw,
  Users,
  X,
  Copy,
  Check,
} from "lucide-react";
import { FILTERS, FRAMES, LAYOUTS, POSE_GUIDES } from "@utils/function";
import { useDrawing } from "@hooks/useCamera";

const CameraView = ({
  videoRef,
  dark,
  filterIdx,
  frameIdx,
  layoutIdx,
  mirrored,
  selfieMode,
  activePose,
  stickers,
  setStickers,
  textOverlay,
  drawColor,
  drawSize,
  drawMode,
  drawCanvasRef,
  shooting,
  countdown,
  flashAnim,
  onShoot,
  onBurst,
  onInstant,
  onReset,
  countdownOpt,
  smileDetect,
  blinkWarn,
  blinkAlert,
  smileAlert,
  duetMode,
  duetActions,
}) => {
  const overlayRef = useRef(null);
  const dragRef = useRef(null);

  const layout = LAYOUTS[layoutIdx];
  const frame = FRAMES[frameIdx];
  const filter = FILTERS[filterIdx];

  // Sync draw canvas size to video size
  useEffect(() => {
    const syncSize = () => {
      if (!overlayRef.current || !drawCanvasRef.current) return;
      const rect = overlayRef.current.getBoundingClientRect();
      drawCanvasRef.current.width = rect.width;
      drawCanvasRef.current.height = rect.height;
    };
    syncSize();
    window.addEventListener("resize", syncSize);
    return () => window.removeEventListener("resize", syncSize);
  }, [drawCanvasRef]);

  // Drawing events
  const { startDraw, draw, endDraw } = useDrawing({
    canvasRef: drawCanvasRef,
    color: drawMode === "eraser" ? "rgba(0,0,0,0)" : drawColor,
    size: drawMode === "eraser" ? drawSize * 3 : drawSize,
    enabled: drawMode !== null,
  });

  // Sticker drag
  const onStickerMouseDown = (e, id) => {
    dragRef.current = { id };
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
                Math.min(rect.width - 44, e.clientX - rect.left - 22),
              ),
              y: Math.max(
                0,
                Math.min(rect.height - 44, e.clientY - rect.top - 22),
              ),
            }
          : s,
      ),
    );
  };
  const onOverlayMouseUp = () => {
    dragRef.current = null;
  };

  const borderStyle =
    frame.border !== "none"
      ? frame.border
      : dark
        ? "4px solid #4c1d95"
        : "4px solid #f9a8d4";

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
      {/* Flash */}
      {flashAnim && (
        <div
          className="fixed inset-0 bg-white z-50 opacity-80 pointer-events-none"
          style={{ animation: "flashAnim 0.3s ease-out" }}
        />
      )}

      {/* Blink alert */}
      {blinkAlert && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-red-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2 animate-bounce">
          👁️ Ada yang kedip! Coba lagi~
        </div>
      )}

      {/* Smile alert */}
      {smileAlert && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2">
          😊 Senyum terdeteksi! 📸
        </div>
      )}

      {/* Countdown overlay */}
      {countdown !== null && (
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
          <div
            key={countdown}
            className="text-9xl font-black text-white drop-shadow-2xl"
            style={{
              animation: "countdownPop 0.8s ease-out",
              WebkitTextStroke: "4px #ec4899",
              fontFamily: "sans-serif",
            }}
          >
            {countdown === 0 ? "📸" : countdown}
          </div>
        </div>
      )}

      {/* Duet Mode Layout */}
      {duetMode ? (
        <DuetView
          videoRef={videoRef}
          dark={dark}
          filterStyle={filter.css}
          mirrored={mirrored}
          duetActions={duetActions}
          borderStyle={borderStyle}
          overlayRef={overlayRef}
        />
      ) : (
        /* Normal Camera View */
        <div
          className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
          style={{ border: borderStyle }}
          ref={overlayRef}
          onMouseMove={onOverlayMouseMove}
          onMouseUp={onOverlayMouseUp}
          onMouseLeave={onOverlayMouseUp}
        >
          {/* Video */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full aspect-video object-cover block"
            style={{
              filter: filter.css,
              transform: mirrored ? "scaleX(-1)" : "none",
            }}
          />

          {/* Drawing canvas */}
          <canvas
            ref={drawCanvasRef}
            className="absolute inset-0 w-full h-full"
            style={{
              zIndex: 15,
              cursor:
                drawMode === "brush"
                  ? "crosshair"
                  : drawMode === "eraser"
                    ? "cell"
                    : "default",
              mixBlendMode:
                drawMode === "eraser" ? "destination-out" : "normal",
            }}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />

          {/* Sticker overlay */}
          {stickers.map((s) => (
            <div
              key={s.id}
              className="absolute text-4xl cursor-grab select-none"
              style={{
                left: s.x,
                top: s.y,
                zIndex: 20,
                transform: `scale(${s.scale || 1})`,
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                onStickerMouseDown(e, s.id);
              }}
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
              style={{ zIndex: 21 }}
            >
              <span
                className="text-2xl font-bold text-white drop-shadow-lg"
                style={{
                  WebkitTextStroke: "1.5px #e91e8c",
                  fontFamily: "cursive",
                }}
              >
                {textOverlay}
              </span>
            </div>
          )}

          {/* Pose guide overlay */}
          {activePose && (
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ zIndex: 10 }}
            >
              <div className="text-center opacity-30">
                <div style={{ fontSize: "120px", lineHeight: 1 }}>
                  {activePose.emoji}
                </div>
              </div>
              <div className="absolute bottom-3 right-3 bg-black bg-opacity-60 text-white px-3 py-1.5 rounded-full text-xs font-bold">
                🧍 {activePose.hint}
              </div>
            </div>
          )}

          {/* Selfie mode badge */}
          {selfieMode && (
            <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 z-22">
              ✨ Beauty
            </div>
          )}

          {/* Info badge */}
          <div className="absolute top-3 left-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs font-bold z-22">
            {layout.name} · {FILTERS[filterIdx].name}
          </div>

          {/* Smile detector badge */}
          {smileDetect && (
            <div className="absolute bottom-3 left-3 bg-green-500 bg-opacity-80 text-white px-2 py-1 rounded-full text-xs font-bold z-22">
              😊 Smile Auto ON
            </div>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
        {/* Main shoot */}
        <button
          onClick={onShoot}
          disabled={shooting}
          className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transform hover:scale-105 transition-all disabled:opacity-40"
          style={{
            background: "linear-gradient(135deg, #ec4899, #8b5cf6, #06b6d4)",
          }}
        >
          <Camera size={32} color="white" />
          <span
            className="absolute -bottom-7 text-xs font-bold"
            style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
          >
            {countdownOpt}s
          </span>
        </button>

        {[
          {
            label: "Burst",
            icon: <Zap size={18} />,
            onClick: onBurst,
            tip: "5 foto cepat",
          },
          {
            label: "Langsung",
            icon: <Wand2 size={18} />,
            onClick: onInstant,
            tip: "Tanpa delay",
          },
          {
            label: "Reset",
            icon: <RotateCcw size={18} />,
            onClick: onReset,
            tip: "Reset semua",
          },
        ].map((btn) => (
          <button
            key={btn.label}
            onClick={btn.onClick}
            disabled={shooting && btn.label !== "Reset"}
            className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl text-sm font-bold disabled:opacity-40 transition-all hover:scale-105"
            style={{
              background: dark ? "#312e81" : "#fce7f3",
              color: dark ? "#c4b5fd" : "#7c3aed",
            }}
            title={btn.tip}
          >
            {btn.icon}
            <span className="text-xs">{btn.label}</span>
          </button>
        ))}
      </div>

      <p className="mt-5 text-xs opacity-40 text-center max-w-sm">
        💡 Double-klik stiker untuk hapus · Aktifkan "Draw" di panel kiri untuk
        coret-coret
      </p>

      {/* Keyframe styles */}
      <style>{`
        @keyframes flashAnim { 0%{opacity:0.9} 100%{opacity:0} }
        @keyframes countdownPop {
          0%  { transform: scale(1.8); opacity:0 }
          40% { transform: scale(1);   opacity:1 }
          80% { transform: scale(0.9); opacity:1 }
          100%{ transform: scale(1);   opacity:0 }
        }
      `}</style>
    </div>
  );
};

// ── Duet View ─────────────────────────────────────────────────────────────────
function DuetView({
  videoRef,
  dark,
  filterStyle,
  mirrored,
  duetActions,
  borderStyle,
  overlayRef,
}) {
  const {
    duetStream,
    duetStatus,
    localSDP,
    remoteSDP,
    setRemoteSDP,
    startHost,
    joinGuest,
    applyRemoteSDP,
    disconnect,
    cameraStream,
  } = duetActions;

  const remoteVideoRef = useRef(null);
  const [mode, setMode] = useState(null); // null | host | guest
  const [inputSDP, setInputSDP] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (remoteVideoRef.current && duetStream) {
      remoteVideoRef.current.srcObject = duetStream;
      remoteVideoRef.current.play().catch(() => {});
    }
  }, [duetStream]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(localSDP).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="w-full max-w-3xl" ref={overlayRef}>
      {/* Split screen */}
      <div
        className="flex gap-2 rounded-3xl overflow-hidden shadow-2xl"
        style={{ border: borderStyle }}
      >
        {/* Local */}
        <div className="flex-1 relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full aspect-video object-cover block"
            style={{
              filter: filterStyle,
              transform: mirrored ? "scaleX(-1)" : "none",
            }}
          />
          <div className="absolute bottom-2 left-2 bg-pink-500 text-white text-xs px-2 py-1 rounded-full font-bold">
            📱 Kamu
          </div>
        </div>
        {/* Remote */}
        <div
          className="flex-1 relative"
          style={{ background: dark ? "#1e1b4b" : "#fce7f3" }}
        >
          {duetStatus === "connected" ? (
            <>
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full aspect-video object-cover block"
              />
              <div className="absolute bottom-2 left-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                👫 Partner
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full aspect-video gap-3 p-4">
              <Users size={40} className="opacity-30" />
              <p className="text-xs opacity-50 text-center font-medium">
                {duetStatus === "waiting"
                  ? "Menunggu partner..."
                  : "Partner belum terhubung"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Connection panel */}
      <div
        className="mt-4 rounded-2xl p-4 space-y-3"
        style={{ background: dark ? "#1e1b4b" : "#fce7f3" }}
      >
        <p
          className="text-sm font-bold text-center"
          style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
        >
          🤝 Duet Mode — Sambungkan 2 Perangkat
        </p>

        {!mode && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                setMode("host");
                startHost(cameraStream);
              }}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: "linear-gradient(135deg,#ec4899,#8b5cf6)" }}
            >
              🏠 Buat Room (Host)
            </button>
            <button
              onClick={() => setMode("guest")}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold"
              style={{
                background: dark ? "#312e81" : "#ddd6fe",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              🚪 Gabung (Guest)
            </button>
          </div>
        )}

        {mode === "host" && (
          <div className="space-y-2">
            <p className="text-xs opacity-70">
              1. Salin kode ini, kirim ke partner:
            </p>
            <div className="flex gap-2">
              <input
                readOnly
                value={localSDP || "Generating..."}
                className="flex-1 rounded-lg px-3 py-2 text-xs outline-none"
                style={{
                  background: dark ? "#0f0728" : "#fff",
                  color: dark ? "#f0abfc" : "#7c3aed",
                }}
              />
              <button
                onClick={copyToClipboard}
                className="px-3 py-2 rounded-lg text-white text-xs font-bold"
                style={{ background: "#10b981" }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <p className="text-xs opacity-70">
              2. Minta partner kirim kode balasan, paste di sini:
            </p>
            <div className="flex gap-2">
              <input
                value={inputSDP}
                onChange={(e) => setInputSDP(e.target.value)}
                placeholder="Paste kode partner..."
                className="flex-1 rounded-lg px-3 py-2 text-xs outline-none"
                style={{
                  background: dark ? "#0f0728" : "#fff",
                  color: dark ? "#f0abfc" : "#7c3aed",
                  border: "2px solid #f9a8d4",
                }}
              />
              <button
                onClick={() => applyRemoteSDP(inputSDP)}
                className="px-3 py-2 rounded-lg text-white text-xs font-bold"
                style={{ background: "#ec4899" }}
              >
                Connect
              </button>
            </div>
          </div>
        )}

        {mode === "guest" && (
          <div className="space-y-2">
            <p className="text-xs opacity-70">1. Paste kode dari Host:</p>
            <div className="flex gap-2">
              <input
                value={inputSDP}
                onChange={(e) => setInputSDP(e.target.value)}
                placeholder="Paste kode Host di sini..."
                className="flex-1 rounded-lg px-3 py-2 text-xs outline-none"
                style={{
                  background: dark ? "#0f0728" : "#fff",
                  color: dark ? "#f0abfc" : "#7c3aed",
                  border: "2px solid #f9a8d4",
                }}
              />
              <button
                onClick={() => joinGuest(cameraStream, inputSDP)}
                className="px-3 py-2 rounded-lg text-white text-xs font-bold"
                style={{ background: "#ec4899" }}
              >
                Join
              </button>
            </div>
            {localSDP && (
              <>
                <p className="text-xs opacity-70">2. Kirim kode ini ke Host:</p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={localSDP}
                    className="flex-1 rounded-lg px-3 py-2 text-xs outline-none"
                    style={{
                      background: dark ? "#0f0728" : "#fff",
                      color: dark ? "#f0abfc" : "#7c3aed",
                    }}
                  />
                  <button
                    onClick={copyToClipboard}
                    className="px-3 py-2 rounded-lg text-white text-xs font-bold"
                    style={{ background: "#10b981" }}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {mode && (
          <button
            onClick={() => {
              disconnect();
              setMode(null);
              setInputSDP("");
            }}
            className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
            style={{
              background: dark ? "#450a0a" : "#fee2e2",
              color: "#ef4444",
            }}
          >
            <X size={12} /> Putus Koneksi
          </button>
        )}
      </div>
    </div>
  );
}

export default CameraView;
