import {
  Palette,
  Grid,
  Trash2,
  FlipHorizontal,
  Sparkles,
  Play,
  Pause,
  Type,
  Layers,
} from "lucide-react";
import {
  FILTERS,
  FRAMES,
  LAYOUTS,
  COUNTDOWN_OPTIONS,
  BGMUSIC,
  STICKERS,
  BG_COLORS,
  POSE_GUIDES,
  DRAW_COLORS,
  DRAW_SIZES,
} from "@utils/function";

const LeftPanel = ({ dark, tab, setTab, state, actions }) => {
  const TABS = [
    { key: "filter", label: "Filter", icon: "🎨" },
    { key: "frame", label: "Frame", icon: "🖼" },
    { key: "layout", label: "Layout", icon: "📐" },
    { key: "sticker", label: "Stiker", icon: "🌸" },
    { key: "text", label: "Teks", icon: "🔤" },
    { key: "draw", label: "Gambar", icon: "🖌️" },
    { key: "pose", label: "Pose", icon: "🧍" },
    { key: "cam", label: "Kamera", icon: "📷" },
  ];

  const {
    filterIdx,
    frameIdx,
    layoutIdx,
    countdownOpt,
    stickers,
    textOverlay,
    drawColor,
    drawSize,
    drawMode,
    activePose,
    mirrored,
    selfieMode,
    smileDetect,
    blinkWarn,
    musicIdx,
    musicPlaying,
  } = state;
  const {
    setFilterIdx,
    setFrameIdx,
    setLayoutIdx,
    setCountdownOpt,
    setStickers,
    setTextOverlay,
    setDrawColor,
    setDrawSize,
    setDrawMode,
    setActivePose,
    setMirrored,
    setSelfieMode,
    setSmileDetect,
    setBlinkWarn,
    setMusicIdx,
    toggleMusic,
    clearDrawing,
  } = actions;

  return (
    <div
      className="w-full lg:w-72 flex-shrink-0 border-r flex flex-col"
      style={{
        borderColor: dark ? "#312e81" : "#fce7f3",
        background: dark ? "#0a0520" : "#fff8fc",
      }}
    >
      {/* Tab scroll */}
      <div
        className="flex gap-1 p-2 overflow-x-auto flex-shrink-0 border-b"
        style={{ borderColor: dark ? "#1e1b4b" : "#fce7f3" }}
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all"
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

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === "filter" && (
          <FilterPanel
            filterIdx={filterIdx}
            setFilterIdx={setFilterIdx}
            dark={dark}
          />
        )}
        {tab === "frame" && (
          <FramePanel
            frameIdx={frameIdx}
            setFrameIdx={setFrameIdx}
            dark={dark}
          />
        )}
        {tab === "layout" && (
          <LayoutPanel
            layoutIdx={layoutIdx}
            setLayoutIdx={setLayoutIdx}
            countdownOpt={countdownOpt}
            setCountdownOpt={setCountdownOpt}
            dark={dark}
          />
        )}
        {tab === "sticker" && (
          <StickerPanel
            stickers={stickers}
            setStickers={setStickers}
            dark={dark}
          />
        )}
        {tab === "text" && (
          <TextPanel
            textOverlay={textOverlay}
            setTextOverlay={setTextOverlay}
            dark={dark}
          />
        )}
        {tab === "draw" && (
          <DrawPanel
            drawColor={drawColor}
            setDrawColor={setDrawColor}
            drawSize={drawSize}
            setDrawSize={setDrawSize}
            drawMode={drawMode}
            setDrawMode={setDrawMode}
            onClear={clearDrawing}
            dark={dark}
          />
        )}
        {tab === "pose" && (
          <PosePanel
            activePose={activePose}
            setActivePose={setActivePose}
            dark={dark}
          />
        )}
        {tab === "cam" && (
          <CameraPanel
            mirrored={mirrored}
            setMirrored={setMirrored}
            selfieMode={selfieMode}
            setSelfieMode={setSelfieMode}
            smileDetect={smileDetect}
            setSmileDetect={setSmileDetect}
            blinkWarn={blinkWarn}
            setBlinkWarn={setBlinkWarn}
            musicIdx={musicIdx}
            setMusicIdx={setMusicIdx}
            musicPlaying={musicPlaying}
            toggleMusic={toggleMusic}
            dark={dark}
          />
        )}
      </div>
    </div>
  );
};

export default LeftPanel;

const TabBtn = ({ active, onClick, icon, label, dark }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all"
    style={{
      background: active
        ? "linear-gradient(135deg, #ec4899, #8b5cf6)"
        : dark
          ? "#1e1b4b"
          : "#fce7f3",
      color: active ? "white" : dark ? "#c4b5fd" : "#7c3aed",
    }}
  >
    {icon} {label}
  </button>
);

const SectionTitle = ({ dark, children }) => (
  <p
    className="text-xs font-bold opacity-60 uppercase tracking-wider mb-2"
    style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
  >
    {children}
  </p>
);

// ── Sub-panels ────────────────────────────────────────────────────────────────
function FilterPanel({ filterIdx, setFilterIdx, dark }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FILTERS.map((f, i) => (
        <button
          key={f.name}
          onClick={() => setFilterIdx(i)}
          className="rounded-xl text-xs font-bold transition-all hover:scale-105 overflow-hidden"
          style={{
            border:
              filterIdx === i ? "3px solid #ec4899" : "3px solid transparent",
            padding: "6px 4px",
            textAlign: "center",
            background: dark ? "#1e1b4b" : "#fce7f3",
            color: dark ? "#f0abfc" : "#7c3aed",
          }}
        >
          <div
            className="w-full h-10 rounded-lg mb-1"
            style={{
              filter: f.css,
              background: "linear-gradient(135deg,#f9a8d4,#c4b5fd,#6ee7b7)",
            }}
          />
          {f.name}
        </button>
      ))}
    </div>
  );
}

function FramePanel({ frameIdx, setFrameIdx, dark }) {
  return (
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
              f.bg !== "transparent" ? f.bg : dark ? "#1e1b4b" : "#f9fafb",
            color: dark ? "#e879f9" : "#7c3aed",
          }}
        >
          {f.name}
        </button>
      ))}
    </div>
  );
}

function LayoutPanel({
  layoutIdx,
  setLayoutIdx,
  countdownOpt,
  setCountdownOpt,
  dark,
}) {
  return (
    <div className="space-y-2">
      {LAYOUTS.map((l, i) => (
        <button
          key={l.name}
          onClick={() => setLayoutIdx(i)}
          className="w-full py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 px-4 transition-all"
          style={{
            background:
              layoutIdx === i
                ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                : dark
                  ? "#1e1b4b"
                  : "#fce7f3",
            color: layoutIdx === i ? "white" : dark ? "#c4b5fd" : "#7c3aed",
          }}
        >
          <Grid size={15} /> {l.name}
          {layoutIdx === i && <span className="ml-auto">✓</span>}
        </button>
      ))}
      <div className="mt-3">
        <SectionTitle dark={dark}>⏱ Countdown</SectionTitle>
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
                  countdownOpt === c ? "white" : dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              {c}s
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function StickerPanel({ setStickers, stickers, dark }) {
  return (
    <div>
      <p className="text-xs mb-2 opacity-60">
        Klik untuk tambah, drag untuk pindah, double-klik untuk hapus
      </p>
      <div className="grid grid-cols-5 gap-1.5">
        {STICKERS.map((e) => (
          <button
            key={e}
            onClick={() =>
              setStickers((prev) => [
                ...prev,
                {
                  id: Date.now() + Math.random(),
                  emoji: e,
                  x: 60,
                  y: 60,
                  scale: 1,
                },
              ])
            }
            className="text-xl p-1.5 rounded-lg hover:scale-125 transition-all"
            style={{ background: dark ? "#1e1b4b" : "#fce7f3" }}
          >
            {e}
          </button>
        ))}
      </div>
      {stickers.length > 0 && (
        <button
          onClick={() => setStickers([])}
          className="mt-2 w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
          style={{ background: dark ? "#450a0a" : "#fee2e2", color: "#ef4444" }}
        >
          <Trash2 size={12} /> Hapus Semua Stiker
        </button>
      )}
    </div>
  );
}

function TextPanel({ textOverlay, setTextOverlay, dark }) {
  return (
    <div className="space-y-2">
      <p className="text-xs opacity-60">
        Teks muncul di bawah foto dan tercetak saat capture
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
          className="w-full py-2 rounded-xl text-xs font-bold"
          style={{ background: dark ? "#450a0a" : "#fee2e2", color: "#ef4444" }}
        >
          Hapus Teks
        </button>
      )}
    </div>
  );
}

function DrawPanel({
  drawColor,
  setDrawColor,
  drawSize,
  setDrawSize,
  drawMode,
  setDrawMode,
  onClear,
  dark,
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {["brush", "eraser"].map((m) => (
          <button
            key={m}
            onClick={() => setDrawMode(m)}
            className="flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all"
            style={{
              background:
                drawMode === m
                  ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                  : dark
                    ? "#1e1b4b"
                    : "#fce7f3",
              color: drawMode === m ? "white" : dark ? "#c4b5fd" : "#7c3aed",
            }}
          >
            {m === "brush" ? "🖌️ Brush" : "🧹 Eraser"}
          </button>
        ))}
      </div>
      <div>
        <SectionTitle dark={dark}>Warna</SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {DRAW_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setDrawColor(c)}
              className="w-7 h-7 rounded-full transition-all hover:scale-110"
              style={{
                background: c,
                border:
                  drawColor === c
                    ? "3px solid #ec4899"
                    : "2px solid transparent",
                boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
              }}
            />
          ))}
        </div>
      </div>
      <div>
        <SectionTitle dark={dark}>Ukuran</SectionTitle>
        <div className="flex gap-1.5 items-center">
          {DRAW_SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setDrawSize(s)}
              className="rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{
                width: `${Math.min(s * 1.5 + 16, 40)}px`,
                height: `${Math.min(s * 1.5 + 16, 40)}px`,
                background:
                  drawSize === s ? drawColor : dark ? "#1e1b4b" : "#fce7f3",
                border:
                  drawSize === s
                    ? "3px solid #ec4899"
                    : "2px solid transparent",
              }}
            >
              <div
                className="rounded-full bg-gray-400"
                style={{
                  width: `${Math.min(s, 16)}px`,
                  height: `${Math.min(s, 16)}px`,
                }}
              />
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={onClear}
        className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
        style={{ background: dark ? "#450a0a" : "#fee2e2", color: "#ef4444" }}
      >
        <Trash2 size={12} /> Hapus Gambar
      </button>
    </div>
  );
}

function PosePanel({ activePose, setActivePose, dark }) {
  return (
    <div className="space-y-2">
      <p className="text-xs opacity-60 mb-2">
        Pilih pose sebagai panduan sebelum foto!
      </p>
      {POSE_GUIDES.map((p) => (
        <button
          key={p.name}
          onClick={() =>
            setActivePose((prev) => (prev?.name === p.name ? null : p))
          }
          className="w-full flex items-center gap-3 py-2 px-3 rounded-xl text-sm font-bold transition-all"
          style={{
            background:
              activePose?.name === p.name
                ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                : dark
                  ? "#1e1b4b"
                  : "#fce7f3",
            color:
              activePose?.name === p.name
                ? "white"
                : dark
                  ? "#c4b5fd"
                  : "#7c3aed",
          }}
        >
          <span className="text-xl">{p.emoji}</span>
          <div className="text-left">
            <div className="text-xs font-bold">{p.name}</div>
            <div className="text-xs opacity-70">{p.hint}</div>
          </div>
          {activePose?.name === p.name && <span className="ml-auto">✓</span>}
        </button>
      ))}
    </div>
  );
}

function CameraPanel({
  mirrored,
  setMirrored,
  selfieMode,
  setSelfieMode,
  smileDetect,
  setSmileDetect,
  blinkWarn,
  setBlinkWarn,
  musicIdx,
  setMusicIdx,
  musicPlaying,
  toggleMusic,
  dark,
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {[
          {
            label: "Mirror",
            icon: <FlipHorizontal size={13} />,
            active: mirrored,
            toggle: () => setMirrored((m) => !m),
          },
          {
            label: "Beauty",
            icon: <Sparkles size={13} />,
            active: selfieMode,
            toggle: () => setSelfieMode((m) => !m),
          },
          {
            label: "😊 Smile Auto",
            icon: null,
            active: smileDetect,
            toggle: () => setSmileDetect((m) => !m),
          },
          {
            label: "👁 Blink Alert",
            icon: null,
            active: blinkWarn,
            toggle: () => setBlinkWarn((m) => !m),
          },
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.toggle}
            className="flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold transition-all"
            style={{
              background: item.active
                ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                : dark
                  ? "#1e1b4b"
                  : "#fce7f3",
              color: item.active ? "white" : dark ? "#c4b5fd" : "#7c3aed",
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div>
        <SectionTitle dark={dark}>🎵 Musik</SectionTitle>
        <div className="flex flex-wrap gap-1 mb-2">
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
                color: musicIdx === i ? "white" : dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
        {BGMUSIC[musicIdx].freq && (
          <button
            onClick={toggleMusic}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold"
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
                <Pause size={13} /> Stop
              </>
            ) : (
              <>
                <Play size={13} /> Play
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
