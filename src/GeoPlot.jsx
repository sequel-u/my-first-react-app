import { useState, useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./GeoPlot.css";

// Helper math function: calculates geodesic area in square meters
function calculateSqMeters(points) {
  const radius = 6378137; // Earth radius in meters
  let area = 0;
  if (points.length > 2) {
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];
      area +=
        (((p2[1] - p1[1]) * Math.PI) / 180) *
        (2 +
          Math.sin((p1[0] * Math.PI) / 180) +
          Math.sin((p2[0] * Math.PI) / 180));
    }
    area = (area * radius * radius) / 2;
  }
  return Math.abs(area);
}

// Your StatsCard Component
function StatsCard({ location, pinCount, area, unit }) {
  return (
    <div className="stats-card">
      <div>
        <span className="stats-label">Location</span>
        <p className="stats-value">{location}</p>
      </div>
      <div>
        <span className="stats-label">Pins Placed</span>
        <p className="stats-value">{pinCount}</p>
      </div>
      <div>
        <span className="stats-label">Estimated Area</span>
        <p className="stats-value highlight">
          {area} {unit}
        </p>
      </div>
    </div>
  );
}

// YOUR MAIN COMPONENT
function GeoPlot() {
  // 1. useState HOOKS
  const [points, setPoints] = useState([]);
  const [unit, setUnit] = useState("acres");
  const [searchText, setSearchText] = useState("");
  const [statusMsg, setStatusMsg] = useState("Click on the map to drop boundary pins.");
  const [locationName, setLocationName] = useState("Nairobi, Kenya");

  // 2. useRef & useEffect MAP HOOKS
  const mapBoxRef = useRef(null);
  const mapInstance = useRef(null);
  const drawLayer = useRef(null);

  // Startup: runs ONCE to build the satellite map and listen for clicks
  useEffect(() => {
    if (!mapBoxRef.current) return;

    const map = L.map(mapBoxRef.current).setView([-1.2921, 36.8219], 15);
    mapInstance.current = map;

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles © Esri" }
    ).addTo(map);

    drawLayer.current = L.layerGroup().addTo(map);

    map.on("click", (e) => {
      setPoints((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
    });

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  // Redraws pins & polygon EVERY time 'points' changes
  useEffect(() => {
    if (!drawLayer.current) return;
    drawLayer.current.clearLayers();

    points.forEach((pt) => {
      L.circleMarker(pt, {
        radius: 6,
        color: "#10B981",
        fillColor: "#ffffff",
        fillOpacity: 1,
      }).addTo(drawLayer.current);
    });

    if (points.length >= 2 && points.length < 3) {
      L.polyline(points, { color: "#10B981", weight: 2 }).addTo(drawLayer.current);
    }

    if (points.length >= 3) {
      L.polygon(points, {
        color: "#10B981",
        fillColor: "#10B981",
        fillOpacity: 0.35,
      }).addTo(drawLayer.current);
    }
  }, [points]);

  // 3. FUNCTIONS
  async function handleSearch() {
    const query = searchText.trim();
    if (!query) return;

    setStatusMsg("Searching location...");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
      );
      const data = await res.json();

      if (data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const parsedLat = parseFloat(lat);
        const parsedLon = parseFloat(lon);

        if (mapInstance.current) {
          mapInstance.current.setView([parsedLat, parsedLon], 16);
        }
        setLocationName(display_name.split(",").slice(0, 2).join(", "));
        setStatusMsg("Moved to location. Click to place pins.");
      } else {
        setStatusMsg("Location not found. Try a different search term.");
      }
    } catch {
      setStatusMsg("Search failed. Check your internet connection.");
    }
  }

  function convertArea(sqMeters, targetUnit) {
    if (targetUnit === "acres") {
      return (sqMeters / 4046.8564224).toFixed(2);
    }
    if (targetUnit === "hectares") {
      return (sqMeters / 10000).toFixed(2);
    }
    if (targetUnit === "sqkm") {
      return (sqMeters / 1000000).toFixed(4);
    }
    return sqMeters.toFixed(0);
  }

  function handleUndo() {
    setPoints((prev) => prev.slice(0, -1));
  }

  function handleClear() {
    setPoints([]);
    setStatusMsg("Cleared all pins. Click the map to start again.");
  }

  const sqMeters = calculateSqMeters(points);
  const formattedArea = convertArea(sqMeters, unit);

  // 4. RETURN JSX
  return (
    <div className="geoplot-container">
      <h2 className="geoplot-title">GeoPlot Land Area Estimator</h2>

      <div className="controls-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search place (e.g., Nakuru, Kenya)"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <button type="button" className="btn btn-primary" onClick={handleSearch}>
          Search
        </button>

        <select
          className="unit-select"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
        >
          <option value="sqm">Square Meters (m²)</option>
          <option value="acres">Acres</option>
          <option value="hectares">Hectares</option>
          <option value="sqkm">Square Kilometers (km²)</option>
        </select>

        <button
          type="button"
          className="btn"
          onClick={handleUndo}
          disabled={points.length === 0}
        >
          Undo
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleClear}
          disabled={points.length === 0}
        >
          Clear
        </button>
      </div>

      <p className="status-msg">{statusMsg}</p>

      <StatsCard
        location={locationName}
        pinCount={points.length}
        area={formattedArea}
        unit={unit}
      />

      {/* Explicit height & width in GeoPlot.css keeps this from rendering blank */}
      <div ref={mapBoxRef} className="map-box"></div>
    </div>
  );
}

export default GeoPlot;