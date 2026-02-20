import { useEffect, useState } from "react";
import "./App.css";
import { hideSplashScreen } from "vite-plugin-splash-screen/runtime";

import StartScreen from "@components/StartScreen";
import BoothScreen from "@components/BoothScreen";
import Gallery from "@components/Gallery";

function App() {
  useEffect(() => {
    hideSplashScreen();
  }, []);

  const [phase, setPhase] = useState("start"); // start | booth | gallery
  const [dark, setDark] = useState(false);
  const [strips, setStrips] = useState([]);
  const [activeStrip, setActiveStrip] = useState(null);

  const goGallery = (strip) => {
    if (strip) setActiveStrip(strip);
    setPhase("gallery");
  };

  const goBooth = () => setPhase("booth");
  const goHome = () => setPhase("start");

  return (
    <>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap"
        rel="stylesheet"
      />

      {phase === "start" && (
        <StartScreen dark={dark} setDark={setDark} onStart={goBooth} />
      )}

      {phase === "booth" && (
        <BoothScreen
          dark={dark}
          setDark={setDark}
          strips={strips}
          setStrips={setStrips}
          onGoGallery={goGallery}
          onGoHome={goHome}
        />
      )}

      {phase === "gallery" && (
        <Gallery
          strips={strips}
          setStrips={setStrips}
          activeStrip={activeStrip}
          setActiveStrip={setActiveStrip}
          dark={dark}
          setDark={setDark}
          onBack={goBooth}
          onNewPhoto={goBooth}
        />
      )}
    </>
  );
}

export default App;
