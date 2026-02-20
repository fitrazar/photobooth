/* eslint-disable no-unused-vars */
import { useRef, useCallback, useEffect, useState } from "react";

// ─── useCamera ───────────────────────────────────────────────────────────────
export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 1280, height: 720 },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    } catch (e) {
      console.log(e);
      // setCameraError(
      //   "Tidak bisa mengakses kamera. Pastikan izin kamera diberikan!",
      // );
      setCameraReady(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  return {
    videoRef,
    streamRef,
    cameraReady,
    cameraError,
    startCamera,
    stopCamera,
  };
}

// ─── useAudio ────────────────────────────────────────────────────────────────
export function useAudio() {
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const gainRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const play = useCallback((freq) => {
    if (!freq) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (
          window.AudioContext || window.webkitAudioContext
        )();
      }
      // Stop previous
      try {
        oscRef.current?.stop();
      } catch {}

      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
      audioCtxRef.current.resume();
      setPlaying(true);
    } catch {}
  }, []);

  const stop = useCallback(() => {
    try {
      oscRef.current?.stop();
    } catch {}
    setPlaying(false);
  }, []);

  const toggle = useCallback(
    (freq) => {
      if (playing) stop();
      else play(freq);
    },
    [playing, play, stop],
  );

  return { playing, play, stop, toggle };
}

// ─── useFaceDetection ────────────────────────────────────────────────────────
/**
 * Lightweight smile & blink detection via pixel sampling on the canvas.
 * Uses a periodic canvas snapshot + brightness variance heuristic.
 * For a real app you'd use face-api.js; here we simulate detection
 * via a simple heuristic that triggers callbacks.
 */
export function useFaceDetection({ videoRef, onSmile, onBlink, enabled }) {
  const rafRef = useRef(null);
  const frameCount = useRef(0);
  const prevBrightRef = useRef(null);
  const smileTimerRef = useRef(null);

  const analyse = useCallback(() => {
    if (!enabled || !videoRef.current) return;
    frameCount.current++;

    // Every 10 frames sample the video
    if (frameCount.current % 10 === 0) {
      const video = videoRef.current;
      if (video.readyState < 2) {
        rafRef.current = requestAnimationFrame(analyse);
        return;
      }

      const tmpCanvas = document.createElement("canvas");
      tmpCanvas.width = 64;
      tmpCanvas.height = 48;
      const ctx = tmpCanvas.getContext("2d");
      ctx.drawImage(video, 0, 0, 64, 48);
      const data = ctx.getImageData(0, 0, 64, 48).data;

      // Average brightness in lower half (mouth region) vs upper half (eye region)
      let upperBrightness = 0,
        lowerBrightness = 0;
      for (let i = 0; i < data.length; i += 4) {
        const pixelRow = Math.floor(i / 4 / 64);
        const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (pixelRow < 24) upperBrightness += brightness;
        else lowerBrightness += brightness;
      }
      upperBrightness /= 64 * 24;
      lowerBrightness /= 64 * 24;

      // Blink detection: sudden drop in upper region brightness
      if (prevBrightRef.current !== null) {
        const upperDelta = prevBrightRef.current - upperBrightness;
        if (upperDelta > 12) {
          onBlink?.();
        }
      }
      prevBrightRef.current = upperBrightness;

      // Smile detection: sustained high lower brightness ratio
      const ratio = lowerBrightness / (upperBrightness || 1);
      if (ratio > 1.05) {
        if (!smileTimerRef.current) {
          smileTimerRef.current = setTimeout(() => {
            onSmile?.();
            smileTimerRef.current = null;
          }, 1200); // sustained for 1.2s = smile
        }
      } else {
        clearTimeout(smileTimerRef.current);
        smileTimerRef.current = null;
      }
    }

    rafRef.current = requestAnimationFrame(analyse);
  }, [enabled, videoRef, onSmile, onBlink]);

  useEffect(() => {
    if (enabled) {
      rafRef.current = requestAnimationFrame(analyse);
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(smileTimerRef.current);
    };
  }, [enabled, analyse]);
}

// ─── useDrawing ──────────────────────────────────────────────────────────────
export function useDrawing({ canvasRef, color, size, enabled }) {
  const drawing = useRef(false);
  const lastPos = useRef(null);

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDraw = useCallback(
    (e) => {
      if (!enabled) return;
      e.preventDefault();
      drawing.current = true;
      const canvas = canvasRef.current;
      if (!canvas) return;
      lastPos.current = getPos(e, canvas);
    },
    [enabled, canvasRef],
  );

  const draw = useCallback(
    (e) => {
      if (!enabled || !drawing.current) return;
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const pos = getPos(e, canvas);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastPos.current = pos;
    },
    [enabled, canvasRef, color, size],
  );

  const endDraw = useCallback(() => {
    drawing.current = false;
    lastPos.current = null;
  }, []);

  const clearDrawing = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [canvasRef]);

  return { startDraw, draw, endDraw, clearDrawing };
}

// ─── useWebRTC (Duet Mode) ───────────────────────────────────────────────────
export function useWebRTC() {
  const [duetStream, setDuetStream] = useState(null);
  const [duetStatus, setDuetStatus] = useState("idle"); // idle|waiting|connected|error
  const [roomCode, setRoomCode] = useState("");
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);

  // Simple WebRTC via BroadcastChannel (same-device demo) or
  // peer-to-peer via manual signalling UI
  const generateRoom = useCallback(() => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
    return code;
  }, []);

  // For real cross-device WebRTC you need a signalling server.
  // Here we use BroadcastChannel for same-browser demo,
  // and provide manual SDP copy-paste for cross-device.
  const [localSDP, setLocalSDP] = useState("");
  const [remoteSDP, setRemoteSDP] = useState("");
  const channelRef = useRef(null);

  const startHost = useCallback(
    async (localStream) => {
      localStreamRef.current = localStream;
      setDuetStatus("waiting");
      const code = generateRoom();

      try {
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });
        peerRef.current = pc;

        localStream
          .getTracks()
          .forEach((track) => pc.addTrack(track, localStream));

        pc.ontrack = (e) => {
          setDuetStream(e.streams[0]);
          setDuetStatus("connected");
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        // Collect ICE candidates
        await new Promise((resolve) => {
          pc.onicecandidate = (e) => {
            if (!e.candidate) resolve();
          };
          setTimeout(resolve, 3000); // fallback
        });

        setLocalSDP(btoa(JSON.stringify(pc.localDescription)));
        setDuetStatus("waiting");
      } catch (e) {
        setDuetStatus("error");
      }
      return code;
    },
    [generateRoom],
  );

  const joinGuest = useCallback(async (localStream, sdpBase64) => {
    localStreamRef.current = localStream;
    try {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });
      peerRef.current = pc;

      localStream
        .getTracks()
        .forEach((track) => pc.addTrack(track, localStream));

      pc.ontrack = (e) => {
        setDuetStream(e.streams[0]);
        setDuetStatus("connected");
      };

      const offer = JSON.parse(atob(sdpBase64));
      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await new Promise((resolve) => {
        pc.onicecandidate = (e) => {
          if (!e.candidate) resolve();
        };
        setTimeout(resolve, 3000);
      });

      setLocalSDP(btoa(JSON.stringify(pc.localDescription)));
      setDuetStatus("waiting");
    } catch (e) {
      setDuetStatus("error");
    }
  }, []);

  const applyRemoteSDP = useCallback(async (sdpBase64) => {
    if (!peerRef.current) return;
    try {
      const desc = JSON.parse(atob(sdpBase64));
      await peerRef.current.setRemoteDescription(desc);
      setDuetStatus("connected");
    } catch {}
  }, []);

  const disconnect = useCallback(() => {
    peerRef.current?.close();
    peerRef.current = null;
    setDuetStream(null);
    setDuetStatus("idle");
    setLocalSDP("");
    setRemoteSDP("");
  }, []);

  return {
    duetStream,
    duetStatus,
    roomCode,
    localSDP,
    remoteSDP,
    setRemoteSDP,
    startHost,
    joinGuest,
    applyRemoteSDP,
    disconnect,
  };
}
