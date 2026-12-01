// 1. Initialize map centered on the United States
const map = L.map("map", {
  center: [39.5, -98.35],
  zoom: 4,
  zoomControl: true
});

// 2. Add a basemap layer (OpenStreetMap)
const osmBasemap = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

// 3. Add a scale bar (zoom controls are enabled above; add top-left if needed)
L.control.scale({
  position: "bottomleft",
  imperial: true,
  metric: true
}).addTo(map);

// 7. Create layer groups for each geometry type
const countriesGroup = L.layerGroup().addTo(map);
const railroadsGroup = L.layerGroup().addTo(map);
const airportsGroup = L.layerGroup().addTo(map);

const overlayMaps = {
  "Countries (Polygons)": countriesGroup,
  "US Railroads (Lines)": railroadsGroup,
  "Airports (Points)": airportsGroup
};

L.control.layers({ "OpenStreetMap": osmBasemap }, overlayMaps, {
  collapsed: false
}).addTo(map);

// Helper to safely read common attribute names
function getLabel(props, candidates, fallback) {
  if (!props) return fallback;
  for (const key of candidates) {
    if (props[key] !== undefined && props[key] !== null && String(props[key]).trim() !== "") {
      return props[key];
    }
  }
  return fallback;
}

// 4, 5 & 6. Load GeoJSON datasets, style each geometry type, and bind popups
fetch("data/countries.geojson")
  .then((response) => {
    if (!response.ok) throw new Error("Failed to load data/countries.geojson");
    return response.json();
  })
  .then((data) => {
    const layer = L.geoJSON(data, {
      style: {
        color: "#2c5282",
        weight: 1.2,
        fillColor: "#63b3ed",
        fillOpacity: 0.25
      },
      onEachFeature: (feature, fLayer) => {
        const props = feature.properties || {};
        const name = getLabel(props, ["NAME", "name", "ADMIN", "admin"], "Unnamed Country");
        const continent = getLabel(props, ["CONTINENT", "continent"], "N/A");
        fLayer.bindPopup(`<strong>Country:</strong> ${name}<br><strong>Continent:</strong> ${continent}`);
      }
    });
    countriesGroup.addLayer(layer);
  })
  .catch((err) => console.error(err));

fetch("data/railroads.geojson")
  .then((response) => {
    if (!response.ok) throw new Error("Failed to load data/railroads.geojson");
    return response.json();
  })
  .then((data) => {
    const layer = L.geoJSON(data, {
      style: {
        color: "#c53030",
        weight: 2.2,
        opacity: 0.85
      },
      onEachFeature: (feature, fLayer) => {
        const props = feature.properties || {};
        const name = getLabel(props, ["name", "NAME", "label"], "Railroad Segment");
        const gauge = getLabel(props, ["gauge", "GAUGE", "type"], "N/A");
        fLayer.bindPopup(`<strong>Railroad:</strong> ${name}<br><strong>Info:</strong> ${gauge}`);
      }
    });
    railroadsGroup.addLayer(layer);
  })
  .catch((err) => console.error(err));

fetch("data/airports.geojson")
  .then((response) => {
    if (!response.ok) throw new Error("Failed to load data/airports.geojson");
    return response.json();
  })
  .then((data) => {
    const layer = L.geoJSON(data, {
      pointToLayer: (feature, latlng) =>
        L.circleMarker(latlng, {
          radius: 6,
          fillColor: "#dd6b20",
          color: "#7b341e",
          weight: 1.5,
          opacity: 1,
          fillOpacity: 0.85
        }),
      onEachFeature: (feature, fLayer) => {
        const props = feature.properties || {};
        const name = getLabel(props, ["name", "NAME", "iata_code", "IATA_CODE"], "Airport");
        const iata = getLabel(props, ["iata_code", "IATA_CODE", "abbrev", "ABBREV"], "N/A");
        fLayer.bindPopup(`<strong>Airport:</strong> ${name}<br><strong>Code:</strong> ${iata}`);
      }
    });
    airportsGroup.addLayer(layer);
  })
  .catch((err) => console.error(err));