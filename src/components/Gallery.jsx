/* eslint-disable no-unused-vars */

import { useState, useRef, useCallback } from "react";
import {
  ChevronLeft,
  Download,
  Trash2,
  RefreshCw,
  Sun,
  Moon,
  Image,
  Layers,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Shuffle,
  Film,
  Share2,
  Palette,
} from "lucide-react";
import {
  downloadFile,
  buildGifDataUrl,
  loadImage,
  buildStripCanvas,
} from "@utils/canvas";
import { FRAMES, BG_COLORS } from "@utils/function";

const Gallery = ({
  strips,
  setStrips,
  activeStrip,
  setActiveStrip,
  dark,
  setDark,
  onBack,
  onNewPhoto,
}) => {
  const [showCollage, setShowCollage] = useState(false);
  const [showBgRemove, setShowBgRemove] = useState(false);
  const [bgRemovePhoto, setBgRemovePhoto] = useState(null);
  const [gifLoading, setGifLoading] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [slideshow, setSlideshow] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  // Slideshow
  const startSlideshow = () => {
    setSlideIdx(0);
    setSlideshow(true);
    const iv = setInterval(() => {
      setSlideIdx((i) => {
        if (i >= strips.length - 1) {
          clearInterval(iv);
          setSlideshow(false);
          return 0;
        }
        return i + 1;
      });
    }, 2500);
  };

  const handleGifExport = async (strip) => {
    setGifLoading(true);
    try {
      const url = await buildGifDataUrl(strip.photos);
      downloadFile(url, "kawaii-booth-gif");
    } catch {}
    setGifLoading(false);
  };

  const handleBgSave = (newUrl) => {
    setStrips((prev) =>
      prev.map((s) => (s.id === activeStrip?.id ? { ...s, url: newUrl } : s)),
    );
    setActiveStrip((prev) => (prev ? { ...prev, url: newUrl } : prev));
    setShowBgRemove(false);
  };

  const handleCollageSave = (newUrl) => {
    const newStrip = {
      id: Date.now(),
      url: newUrl,
      photos: editTarget?.photos || [],
      layout: "Collage",
    };
    setStrips((prev) => [newStrip, ...prev]);
    setActiveStrip(newStrip);
    setShowCollage(false);
  };

  return (
    <div
      className={`min-h-screen ${dark ? "bg-gray-950 text-white" : "bg-pink-50 text-gray-800"}`}
      style={{ fontFamily: "sans-serif" }}
    >
      {/* BG Remover Modal */}
      {showBgRemove && bgRemovePhoto && (
        <BgRemover
          photoUrl={bgRemovePhoto}
          onSave={handleBgSave}
          onCancel={() => setShowBgRemove(false)}
          dark={dark}
        />
      )}

      {/* Collage Editor Modal */}
      {showCollage && editTarget && (
        <CollageEditor
          strip={editTarget}
          onSave={handleCollageSave}
          onCancel={() => setShowCollage(false)}
          dark={dark}
        />
      )}

      {/* Slideshow overlay */}
      {slideshow && strips[slideIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          onClick={() => setSlideshow(false)}
        >
          <img
            src={strips[slideIdx].url}
            alt="slide"
            className="max-w-full max-h-full object-contain"
            style={{ animation: "fadeInSlide 0.5s ease" }}
          />
          <div className="absolute bottom-6 text-white opacity-70 text-sm">
            {slideIdx + 1} / {strips.length} · Klik untuk stop
          </div>
          <style>{`@keyframes fadeInSlide { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }`}</style>
        </div>
      )}

      {/* Header */}
      <div
        className="flex items-center justify-between p-4 border-b sticky top-0 z-20"
        style={{
          borderColor: dark ? "#312e81" : "#fce7f3",
          background: dark ? "#0f0728" : "#fff0f8",
        }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-pink-500 font-semibold hover:text-pink-700"
        >
          <ChevronLeft size={20} /> Kembali
        </button>
        <h1
          className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent"
          style={{ fontFamily: "Pacifico, cursive" }}
        >
          Galeri ✨
        </h1>
        <div className="flex items-center gap-2">
          {strips.length > 1 && (
            <button
              onClick={startSlideshow}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              <Film size={14} /> Slideshow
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

      <div className="max-w-5xl mx-auto p-4">
        {/* Active strip hero */}
        {activeStrip && (
          <div className="mb-8 text-center">
            <p className="text-pink-500 font-bold mb-3 text-lg">
              🎉 Strip Terbaru!
            </p>
            <div className="inline-block rounded-2xl overflow-hidden shadow-2xl border-4 border-pink-300 mb-4">
              <img
                src={activeStrip.url}
                alt="strip"
                className="max-w-full max-h-96 object-contain"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 justify-center mt-2 flex-wrap">
              <button
                onClick={() => downloadFile(activeStrip.url)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white font-bold shadow-lg hover:scale-105 transition-all text-sm"
                style={{
                  background: "linear-gradient(135deg, #ec4899, #8b5cf6)",
                }}
              >
                <Download size={16} /> Download Strip
              </button>
              <button
                onClick={() => {
                  setEditTarget(activeStrip);
                  setShowCollage(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold shadow-lg hover:scale-105 transition-all text-sm"
                style={{
                  background: dark ? "#312e81" : "#ede9fe",
                  color: dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                <Layers size={16} /> Collage Editor
              </button>
              <button
                onClick={() => {
                  setBgRemovePhoto(activeStrip.photos?.[0] || activeStrip.url);
                  setShowBgRemove(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold shadow-lg hover:scale-105 transition-all text-sm"
                style={{
                  background: dark ? "#312e81" : "#d1fae5",
                  color: dark ? "#6ee7b7" : "#065f46",
                }}
              >
                <Image size={16} /> Remove BG
              </button>
              <button
                onClick={() => handleGifExport(activeStrip)}
                disabled={gifLoading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold shadow-lg hover:scale-105 transition-all text-sm disabled:opacity-50"
                style={{
                  background: dark ? "#312e81" : "#fef3c7",
                  color: dark ? "#fbbf24" : "#92400e",
                }}
              >
                <Film size={16} />{" "}
                {gifLoading ? "Membuat GIF..." : "Export GIF"}
              </button>
              <button
                onClick={onNewPhoto}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold shadow-lg hover:scale-105 transition-all text-sm"
                style={{
                  background: dark ? "#1e1b4b" : "#fce7f3",
                  color: dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                <RefreshCw size={16} /> Foto Lagi
              </button>
            </div>
          </div>
        )}

        {/* Strip grid */}
        {strips.length > 0 ? (
          <>
            <h2 className="text-xl font-bold mb-4 text-pink-500">
              📚 Semua Strip ({strips.length})
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {strips.map((s) => (
                <div
                  key={s.id}
                  className="relative group rounded-xl overflow-hidden shadow-lg border-2 cursor-pointer"
                  style={{ borderColor: dark ? "#4c1d95" : "#fbcfe8" }}
                  onClick={() => setActiveStrip(s)}
                >
                  <img
                    src={s.url}
                    alt="strip"
                    className="w-full h-48 object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadFile(s.url);
                      }}
                      className="p-2 rounded-full bg-white shadow-md hover:scale-110"
                    >
                      <Download size={16} color="#ec4899" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditTarget(s);
                        setShowCollage(true);
                      }}
                      className="p-2 rounded-full bg-white shadow-md hover:scale-110"
                    >
                      <Layers size={16} color="#8b5cf6" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGifExport(s);
                      }}
                      className="p-2 rounded-full bg-white shadow-md hover:scale-110"
                    >
                      <Film size={16} color="#f59e0b" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setStrips((prev) => prev.filter((x) => x.id !== s.id));
                      }}
                      className="p-2 rounded-full bg-white shadow-md hover:scale-110"
                    >
                      <Trash2 size={16} color="#ef4444" />
                    </button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                    <span className="text-white text-xs">{s.layout}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-20 opacity-40">
            <div className="text-6xl mb-4">📷</div>
            <p>Belum ada foto. Yuk mulai sesi foto!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;

// ── CollageEditor ────────────────────────────────────────────────────────────
function CollageEditor({ strip, onSave, onCancel, dark }) {
  const [items, setItems] = useState(
    (strip.photos || []).map((url, i) => ({
      id: i,
      url,
      x: 20 + (i % 3) * 160,
      y: 20 + Math.floor(i / 3) * 130,
      w: 140,
      h: 110,
      rotate: 0,
    })),
  );
  const [selected, setSelected] = useState(null);
  const [bgColor, setBgColor] = useState("#fdf2f8");
  const canvasRef = useRef(null);
  const dragInfo = useRef(null);

  const onMouseDown = (e, id) => {
    e.stopPropagation();
    setSelected(id);
    const item = items.find((x) => x.id === id);
    dragInfo.current = {
      id,
      startX: e.clientX - item.x,
      startY: e.clientY - item.y,
    };
  };

  const onMouseMove = (e) => {
    if (!dragInfo.current) return;
    const { id, startX, startY } = dragInfo.current;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, x: e.clientX - startX, y: e.clientY - startY }
          : item,
      ),
    );
  };

  const onMouseUp = () => {
    dragInfo.current = null;
  };

  const updateSelected = (key, value) => {
    setItems((prev) =>
      prev.map((i) => (i.id === selected ? { ...i, [key]: value } : i)),
    );
  };

  const exportCollage = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 500;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 600, 500);

    for (const item of items) {
      const img = await loadImage(item.url);
      ctx.save();
      ctx.translate(item.x + item.w / 2, item.y + item.h / 2);
      ctx.rotate((item.rotate * Math.PI) / 180);
      ctx.drawImage(img, -item.w / 2, -item.h / 2, item.w, item.h);
      ctx.restore();
    }
    ctx.fillStyle = "#ec4899";
    ctx.font = "bold 14px cursive";
    ctx.textAlign = "center";
    ctx.fillText(
      "✨ Kawaii Booth ✨ " + new Date().toLocaleDateString("id-ID"),
      300,
      490,
    );

    const url = canvas.toDataURL("image/png");
    onSave(url);
  };

  const sel = items.find((i) => i.id === selected);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.8)" }}
    >
      <div
        className="w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: dark ? "#0f0728" : "#fff8fc" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-4 border-b"
          style={{ borderColor: dark ? "#312e81" : "#fce7f3" }}
        >
          <button
            onClick={onCancel}
            className="text-pink-500 font-bold flex items-center gap-1"
          >
            <ChevronLeft size={18} /> Batal
          </button>
          <h2
            className="font-bold text-lg"
            style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
          >
            🎨 Collage Editor
          </h2>
          <button
            onClick={exportCollage}
            className="px-4 py-2 rounded-full text-white text-sm font-bold"
            style={{ background: "linear-gradient(135deg,#ec4899,#8b5cf6)" }}
          >
            <Download size={14} className="inline mr-1" /> Simpan
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-0">
          {/* Canvas area */}
          <div className="flex-1 p-4 overflow-auto">
            <div
              className="relative border-2 rounded-2xl overflow-hidden"
              style={{
                width: "100%",
                maxWidth: 520,
                height: 420,
                margin: "0 auto",
                background: bgColor,
                borderColor: dark ? "#4c1d95" : "#f9a8d4",
                cursor: "default",
              }}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onClick={() => setSelected(null)}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  className="absolute overflow-hidden rounded-lg shadow-lg"
                  style={{
                    left: item.x,
                    top: item.y,
                    width: item.w,
                    height: item.h,
                    transform: `rotate(${item.rotate}deg)`,
                    cursor: "grab",
                    outline:
                      selected === item.id ? "3px solid #ec4899" : "none",
                    zIndex: selected === item.id ? 10 : 1,
                  }}
                  onMouseDown={(e) => onMouseDown(e, item.id)}
                >
                  <img
                    src={item.url}
                    alt=""
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div
            className="w-full md:w-56 p-4 border-t md:border-t-0 md:border-l space-y-4"
            style={{ borderColor: dark ? "#312e81" : "#fce7f3" }}
          >
            {/* BG Color */}
            <div>
              <p
                className="text-xs font-bold mb-2"
                style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
              >
                🎨 Background
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BG_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setBgColor(c)}
                    className="w-7 h-7 rounded-full transition-all hover:scale-110"
                    style={{
                      background: c,
                      border:
                        bgColor === c
                          ? "3px solid #ec4899"
                          : "2px solid rgba(0,0,0,0.1)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Selected item controls */}
            {sel && (
              <div className="space-y-3">
                <p
                  className="text-xs font-bold"
                  style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
                >
                  📷 Foto Dipilih
                </p>
                <div>
                  <label className="text-xs opacity-60 block mb-1">
                    ↔ Lebar: {sel.w}px
                  </label>
                  <input
                    type="range"
                    min={60}
                    max={300}
                    value={sel.w}
                    onChange={(e) => updateSelected("w", +e.target.value)}
                    className="w-full accent-pink-500"
                  />
                </div>
                <div>
                  <label className="text-xs opacity-60 block mb-1">
                    ↕ Tinggi: {sel.h}px
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={250}
                    value={sel.h}
                    onChange={(e) => updateSelected("h", +e.target.value)}
                    className="w-full accent-pink-500"
                  />
                </div>
                <div>
                  <label className="text-xs opacity-60 block mb-1">
                    🔄 Rotasi: {sel.rotate}°
                  </label>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    value={sel.rotate}
                    onChange={(e) => updateSelected("rotate", +e.target.value)}
                    className="w-full accent-pink-500"
                  />
                </div>
                <button
                  onClick={() => updateSelected("rotate", 0)}
                  className="w-full py-1.5 rounded-lg text-xs font-bold"
                  style={{
                    background: dark ? "#1e1b4b" : "#fce7f3",
                    color: dark ? "#c4b5fd" : "#7c3aed",
                  }}
                >
                  <RotateCcw size={12} className="inline mr-1" /> Reset Rotasi
                </button>
              </div>
            )}

            {!sel && (
              <p className="text-xs opacity-50 text-center pt-4">
                Klik foto untuk edit posisi & ukuran
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── BgRemover ─────────────────────────────────────────────────────────────────
function BgRemover({ photoUrl, onSave, onCancel, dark }) {
  const [bgColor, setBgColor] = useState("#fce7f3");
  const [bgImage, setBgImage] = useState(null);
  const [threshold, setThreshold] = useState(30);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  const removeBackground = useCallback(async () => {
    setProcessing(true);
    try {
      const img = await loadImage(photoUrl);
      const W = img.width;
      const H = img.height;

      const src = document.createElement("canvas");
      src.width = W;
      src.height = H;
      const srcCtx = src.getContext("2d");
      srcCtx.drawImage(img, 0, 0, W, H);
      const imgData = srcCtx.getImageData(0, 0, W, H);
      const data = imgData.data;

      // Sample corner pixels as "background" color
      const cornerR =
        (data[0] +
          data[4 * (W - 1)] +
          data[4 * W * (H - 1)] +
          data[4 * (W * H - 1)]) /
        4;
      const cornerG =
        (data[1] +
          data[4 * (W - 1) + 1] +
          data[4 * W * (H - 1) + 1] +
          data[4 * (W * H - 1) + 1]) /
        4;
      const cornerB =
        (data[2] +
          data[4 * (W - 1) + 2] +
          data[4 * W * (H - 1) + 2] +
          data[4 * (W * H - 1) + 2]) /
        4;

      // Remove pixels similar to corner color
      for (let i = 0; i < data.length; i += 4) {
        const dr = Math.abs(data[i] - cornerR);
        const dg = Math.abs(data[i + 1] - cornerG);
        const db = Math.abs(data[i + 2] - cornerB);
        if ((dr + dg + db) / 3 < threshold) {
          data[i + 3] = 0; // transparent
        }
      }

      // Composite on top of background
      const out = document.createElement("canvas");
      out.width = W;
      out.height = H;
      const outCtx = out.getContext("2d");

      if (bgImage) {
        const bgImg = await loadImage(bgImage);
        outCtx.drawImage(bgImg, 0, 0, W, H);
      } else {
        outCtx.fillStyle = bgColor;
        outCtx.fillRect(0, 0, W, H);
      }

      outCtx.putImageData(imgData, 0, 0);
      setResult(out.toDataURL("image/png"));
    } catch (e) {
      console.error(e);
    }
    setProcessing(false);
  }, [photoUrl, bgColor, bgImage, threshold]);

  const handleBgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setBgImage(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)" }}
    >
      <div
        className="w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: dark ? "#0f0728" : "#fff8fc" }}
      >
        <div
          className="flex items-center justify-between p-4 border-b"
          style={{ borderColor: dark ? "#312e81" : "#fce7f3" }}
        >
          <button
            onClick={onCancel}
            className="text-pink-500 font-bold flex items-center gap-1"
          >
            <ChevronLeft size={18} /> Batal
          </button>
          <h2
            className="font-bold text-lg"
            style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
          >
            🤖 AI Background Remover
          </h2>
          {result && (
            <button
              onClick={() => onSave(result)}
              className="px-4 py-2 rounded-full text-white text-sm font-bold"
              style={{ background: "linear-gradient(135deg,#ec4899,#8b5cf6)" }}
            >
              <Download size={14} className="inline mr-1" /> Simpan
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-0 p-4">
          {/* Preview */}
          <div className="flex-1 flex gap-3">
            <div className="flex-1">
              <p className="text-xs opacity-60 mb-1 text-center">Asli</p>
              <img
                src={photoUrl}
                alt="original"
                className="w-full rounded-xl object-cover"
              />
            </div>
            <div className="flex-1">
              <p className="text-xs opacity-60 mb-1 text-center">Hasil</p>
              <div
                className="w-full rounded-xl overflow-hidden relative min-h-24"
                style={{
                  background: bgImage ? undefined : bgColor,
                  backgroundImage: bgImage ? `url(${bgImage})` : undefined,
                  backgroundSize: "cover",
                }}
              >
                {result ? (
                  <img
                    src={result}
                    alt="result"
                    className="w-full rounded-xl"
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 opacity-30">
                    <p className="text-xs">
                      Tekan "Proses" untuk melihat hasil
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="w-full md:w-52 md:ml-4 mt-4 md:mt-0 space-y-4">
            {/* Threshold */}
            <div>
              <label
                className="text-xs font-bold mb-1 block"
                style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
              >
                🎯 Sensitivitas: {threshold}
              </label>
              <input
                type="range"
                min={5}
                max={80}
                value={threshold}
                onChange={(e) => setThreshold(+e.target.value)}
                className="w-full accent-pink-500"
              />
              <p className="text-xs opacity-50 mt-1">
                Tinggi = hapus lebih banyak warna serupa
              </p>
            </div>

            {/* BG Color */}
            <div>
              <p
                className="text-xs font-bold mb-2"
                style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
              >
                🎨 Warna BG Baru
              </p>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {BG_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setBgColor(c);
                      setBgImage(null);
                    }}
                    className="w-7 h-7 rounded-full transition-all hover:scale-110"
                    style={{
                      background: c,
                      border:
                        bgColor === c && !bgImage
                          ? "3px solid #ec4899"
                          : "2px solid rgba(0,0,0,0.1)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* BG Image */}
            <div>
              <p
                className="text-xs font-bold mb-1"
                style={{ color: dark ? "#f0abfc" : "#7c3aed" }}
              >
                🖼 Atau Upload BG
              </p>
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full py-2 rounded-xl text-xs font-bold"
                style={{
                  background: dark ? "#1e1b4b" : "#fce7f3",
                  color: dark ? "#c4b5fd" : "#7c3aed",
                }}
              >
                📂 Pilih Gambar BG
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleBgUpload}
                className="hidden"
              />
              {bgImage && (
                <button
                  onClick={() => setBgImage(null)}
                  className="mt-1 w-full py-1 rounded-lg text-xs"
                  style={{ color: "#ef4444" }}
                >
                  ✕ Hapus BG gambar
                </button>
              )}
            </div>

            <button
              onClick={removeBackground}
              disabled={processing}
              className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#ec4899,#8b5cf6)" }}
            >
              {processing ? "⏳ Memproses..." : "✨ Proses AI!"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
