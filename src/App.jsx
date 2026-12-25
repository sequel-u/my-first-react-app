import { useState } from "react";
import QuoteApp from "./QuoteApp";
import GeoPlot from "./GeoPlot";
import TechNova from "./Technova";

function App() {
  const [activeApp, setActiveApp] = useState("geoplot");

  return (
    <div>
      {/* Top Switcher Bar */}
      <nav style={{ padding: "10px 20px", background: "#0f2537", display: "flex", gap: "10px" }}>
        <button onClick={() => setActiveApp("geoplot")}>🗺️ GeoPlot Map</button>
        <button onClick={() => setActiveApp("quotes")}>💡 Quote App</button>
        <button onClick={() => setActiveApp("technova")}>Technova</button>
      </nav>

      {/* Show whichever app is selected! */}
      {activeApp === "geoplot" && <GeoPlot />}
      {activeApp === "quotes" && <QuoteApp />}
      {activeApp === "technova" &&<TechNova />}
    </div>
  );
}

export default App;