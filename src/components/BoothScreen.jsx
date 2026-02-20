import { useState, useRef, useCallback, useEffect } from "react";
import { Sun, Moon, Image, Users, ChevronLeft } from "lucide-react";
import LeftPanel from "./LeftPanel";
import CameraView from "./CameraView";
import RightPanel from "./RightPanel";
import {
  useCamera,
  useAudio,
  useFaceDetection,
  useWebRTC,
} from "@hooks/useCamera";
import { FILTERS, FRAMES, LAYOUTS, BGMUSIC } from "@utils/function";
import { buildStripCanvas, downloadFile } from "@utils/canvas";

const BoothScreen = ({
  dark,
  setDark,
  onGoGallery,
  onGoHome,
  strips,
  setStrips,
}) => {
  // ── Panel state ──────────────────────────────────────────────────────────────
  const [tab, setTab] = useState("filter");
  const [filterIdx, setFilterIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(0);
  const [layoutIdx, setLayoutIdx] = useState(2);
  const [mirrored, setMirrored] = useState(true);
  const [selfieMode, setSelfieMode] = useState(false);
  const [countdownOpt, setCountdownOpt] = useState(3);

  // Overlays
  const [stickers, setStickers] = useState([]);
  const [textOverlay, setTextOverlay] = useState("");

  // Drawing
  const [drawColor, setDrawColor] = useState("#ec4899");
  const [drawSize, setDrawSize] = useState(5);
  const [drawMode, setDrawMode] = useState("brush");
  const drawCanvasRef = useRef(null);

  // Pose guide
  const [activePose, setActivePose] = useState(null);

  // AI features
  const [smileDetect, setSmileDetect] = useState(false);
  const [blinkWarn, setBlinkWarn] = useState(false);
  const [blinkAlert, setBlinkAlert] = useState(false);
  const [smileAlert, setSmileAlert] = useState(false);

  // Shoot state
  const [shooting, setShooting] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [flashAnim, setFlashAnim] = useState(false);
  const timerRef = useRef(null);

  // Music
  const [musicIdx, setMusicIdx] = useState(0);
  const { playing: musicPlaying, toggle: toggleMusic } = useAudio();

  // Duet mode
  const [duetMode, setDuetMode] = useState(false);
  const webrtc = useWebRTC();

  // Camera
  const {
    videoRef,
    streamRef,
    cameraReady,
    cameraError,
    startCamera,
    stopCamera,
  } = useCamera();
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    startCamera();
    return stopCamera;
  }, []);

  // Face detection
  const handleSmile = useCallback(() => {
    if (!smileDetect || shooting) return;
    setSmileAlert(true);
    setTimeout(() => setSmileAlert(false), 2000);
    shoot(0); // auto capture on smile
  }, [smileDetect, shooting]);

  const handleBlink = useCallback(() => {
    if (!blinkWarn) return;
    setBlinkAlert(true);
    setTimeout(() => setBlinkAlert(false), 2000);
  }, [blinkWarn]);

  useFaceDetection({
    videoRef,
    onSmile: handleSmile,
    onBlink: handleBlink,
    enabled: smileDetect || blinkWarn,
  });

  // ── Capture ──────────────────────────────────────────────────────────────────
  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    const W = video.videoWidth || 640;
    const H = video.videoHeight || 480;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const filterStyle = FILTERS[filterIdx].css;
    ctx.filter = filterStyle;
    if (mirrored) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, W, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = "none";

    // Beauty mode
    if (selfieMode) {
      ctx.globalAlpha = 0.08;
      ctx.filter = "blur(4px)";
      ctx.drawImage(canvas, 0, 0);
      ctx.globalAlpha = 1;
      ctx.filter = "none";
    }

    // Composite drawing layer
    const drawCanvas = drawCanvasRef.current;
    if (drawCanvas) {
      const drawCtx = drawCanvas.getContext("2d");
      const imgData = drawCtx.getImageData(
        0,
        0,
        drawCanvas.width,
        drawCanvas.height,
      );
      // Scale draw canvas to photo size
      const tmpCanvas = document.createElement("canvas");
      tmpCanvas.width = W;
      tmpCanvas.height = H;
      const tmpCtx = tmpCanvas.getContext("2d");
      tmpCtx.drawImage(drawCanvas, 0, 0, W, H);
      ctx.drawImage(tmpCanvas, 0, 0);
    }

    // Stickers
    const overlayEl = overlayRef.current;
    stickers.forEach((s) => {
      const scaleX = W / (overlayEl?.offsetWidth || W);
      const scaleY = H / (overlayEl?.offsetHeight || H);
      ctx.font = `${Math.round(40 * Math.min(scaleX, scaleY))}px serif`;
      ctx.fillText(s.emoji, s.x * scaleX, s.y * scaleY + 40);
    });

    // Text overlay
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
  }, [filterIdx, mirrored, selfieMode, stickers, textOverlay, drawCanvasRef]);

  const triggerFlash = useCallback(() => {
    setFlashAnim(true);
    setTimeout(() => setFlashAnim(false), 300);
  }, []);

  // ── Shoot (with countdown) ───────────────────────────────────────────────────
  const shoot = useCallback(
    (count = countdownOpt) => {
      if (shooting) return;
      setShooting(true);
      const layout = LAYOUTS[layoutIdx];
      const taken = [];
      let remaining = layout.count;
      let current = count;

      const tick = () => {
        if (current > 0) {
          setCountdown(current);
          current--;
          timerRef.current = setTimeout(tick, 1000);
        } else {
          triggerFlash();
          setCountdown(null);
          const dataUrl = capturePhoto();
          if (dataUrl) taken.push(dataUrl);
          remaining--;

          if (remaining > 0) {
            current = count;
            timerRef.current = setTimeout(tick, 600);
          } else {
            const frame = FRAMES[frameIdx];
            buildStripCanvas(taken, layout, frame, dark).then((stripUrl) => {
              const newStrip = {
                id: Date.now(),
                url: stripUrl,
                photos: taken,
                layout: layout.name,
              };
              setStrips((prev) => [newStrip, ...prev]);
              onGoGallery(newStrip);
            });
            setShooting(false);
          }
        }
      };
      tick();
    },
    [
      shooting,
      countdownOpt,
      layoutIdx,
      frameIdx,
      dark,
      capturePhoto,
      triggerFlash,
    ],
  );

  // ── Burst mode ───────────────────────────────────────────────────────────────
  const shootBurst = useCallback(() => {
    if (shooting) return;
    setShooting(true);
    const taken = [];
    let i = 0;
    const COUNT = 5;
    const iv = setInterval(() => {
      triggerFlash();
      const d = capturePhoto();
      if (d) taken.push(d);
      i++;
      if (i >= COUNT) {
        clearInterval(iv);
        const frame = FRAMES[frameIdx];
        buildStripCanvas(
          taken,
          { count: 5, cols: 5, name: "Burst" },
          frame,
          dark,
        ).then((url) => {
          const newStrip = {
            id: Date.now(),
            url,
            photos: taken,
            layout: "Burst",
          };
          setStrips((prev) => [newStrip, ...prev]);
          onGoGallery(newStrip);
        });
        setShooting(false);
      }
    }, 300);
  }, [shooting, capturePhoto, frameIdx, dark, triggerFlash]);

  const onReset = () => {
    setStickers([]);
    setTextOverlay("");
    setFilterIdx(0);
    setFrameIdx(0);
    setActivePose(null);
    const drawCanvas = drawCanvasRef.current;
    if (drawCanvas)
      drawCanvas
        .getContext("2d")
        .clearRect(0, 0, drawCanvas.width, drawCanvas.height);
  };

  const clearDrawing = useCallback(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  }, [drawCanvasRef]);

  const handleMusicToggle = () => toggleMusic(BGMUSIC[musicIdx].freq);

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div
      className={`min-h-screen flex flex-col ${dark ? "bg-gray-950 text-white" : "bg-pink-50 text-gray-800"}`}
      style={{ fontFamily: "sans-serif" }}
    >
      <canvas ref={canvasRef} className="hidden" />

      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
        style={{
          borderColor: dark ? "#312e81" : "#fce7f3",
          background: dark ? "#0f0728" : "#fff0f8",
        }}
      >
        <button
          onClick={onGoHome}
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
          <button
            onClick={() => setDuetMode((d) => !d)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
            style={{
              background: duetMode
                ? "linear-gradient(135deg,#8b5cf6,#06b6d4)"
                : dark
                  ? "#1e1b4b"
                  : "#fce7f3",
              color: duetMode ? "white" : dark ? "#c4b5fd" : "#7c3aed",
            }}
          >
            <Users size={13} /> {duetMode ? "Duet ON" : "Duet"}
          </button>
          {strips.length > 0 && (
            <button
              onClick={() => onGoGallery(null)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold"
              style={{
                background: dark ? "#312e81" : "#fce7f3",
                color: dark ? "#c4b5fd" : "#7c3aed",
              }}
            >
              <Image size={15} /> {strips.length}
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

      {/* Camera error */}
      {cameraError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 text-sm text-center">
          ⚠️ {cameraError}
        </div>
      )}

      {/* Main layout */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        <LeftPanel
          dark={dark}
          tab={tab}
          setTab={setTab}
          state={{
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
          }}
          actions={{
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
            toggleMusic: handleMusicToggle,
            clearDrawing,
          }}
        />

        <CameraView
          videoRef={videoRef}
          dark={dark}
          filterIdx={filterIdx}
          frameIdx={frameIdx}
          layoutIdx={layoutIdx}
          mirrored={mirrored}
          selfieMode={selfieMode}
          activePose={activePose}
          stickers={stickers}
          setStickers={setStickers}
          textOverlay={textOverlay}
          drawColor={drawColor}
          drawSize={drawSize}
          drawMode={drawMode}
          drawCanvasRef={drawCanvasRef}
          shooting={shooting}
          countdown={countdown}
          flashAnim={flashAnim}
          onShoot={() => shoot(countdownOpt)}
          onBurst={shootBurst}
          onInstant={() => shoot(0)}
          onReset={onReset}
          countdownOpt={countdownOpt}
          smileDetect={smileDetect}
          blinkWarn={blinkWarn}
          blinkAlert={blinkAlert}
          smileAlert={smileAlert}
          duetMode={duetMode}
          duetActions={{ ...webrtc, cameraStream: streamRef.current }}
          overlayRef={overlayRef}
        />

        <RightPanel
          strips={strips}
          dark={dark}
          onViewStrip={(s) => onGoGallery(s)}
        />
      </div>
    </div>
  );
};

export default BoothScreen;
