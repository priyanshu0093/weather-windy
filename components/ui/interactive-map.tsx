"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polygon,
  Polyline,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

// Fix for default markers in React-Leaflet
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdn.21st.dev/assets/mirror/00/00179c4c1ee830d3a108412ae0d294f55776cfeb085c60129a39aa6fc4ae2528.png",
  iconUrl:
    "https://cdn.21st.dev/assets/mirror/57/574c3a5cca85f4114085b6841596d62f00d7c892c7b03f28cbfa301deb1dc437.png",
  shadowUrl:
    "https://cdn.21st.dev/assets/mirror/26/264f5c640339f042dd729062cfc04c17f8ea0f29882b538e3848ed8f10edb4da.png",
});

export type MarkerColor = "blue" | "red" | "green" | "orange" | "gold" | "violet" | "grey" | "black";
export type MarkerSize = "small" | "medium" | "large";

export interface MapMarkerItem {
  id?: string | number;
  position: [number, number];
  color?: MarkerColor;
  size?: MarkerSize;
  icon?: L.Icon | L.DivIcon;
  popup?: {
    title: string;
    content: string;
    image?: string;
  };
}

export interface MapPolygonItem {
  id?: string | number;
  positions: [number, number][];
  style?: L.PathOptions;
  popup?: string;
}

export interface MapCircleItem {
  id?: string | number;
  center: [number, number];
  radius: number;
  style?: L.PathOptions;
  popup?: string;
}

export interface MapPolylineItem {
  id?: string | number;
  positions: [number, number][];
  style?: L.PathOptions;
  popup?: string;
}

export interface MapSearchResult {
  latLng: [number, number];
  name: string;
  region?: string;
  country?: string;
  district?: string;
}

export interface AdvancedMapProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarkerItem[];
  polygons?: MapPolygonItem[];
  circles?: MapCircleItem[];
  polylines?: MapPolylineItem[];
  onMarkerClick?: (marker: MapMarkerItem) => void;
  onMapClick?: (latlng: L.LatLng) => void;
  onLocationSelect?: (result: MapSearchResult) => void;
  enableClustering?: boolean;
  enableSearch?: boolean;
  enableControls?: boolean;
  mapLayers?: {
    openstreetmap: boolean;
    satellite: boolean;
  };
  className?: string;
  style?: React.CSSProperties;
}

const createCustomIcon = (color: MarkerColor = "blue", size: MarkerSize = "medium") => {
  const sizes: Record<MarkerSize, [number, number]> = {
    small: [20, 32],
    medium: [25, 41],
    large: [30, 50],
  };

  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl:
      "https://cdn.21st.dev/assets/mirror/26/264f5c640339f042dd729062cfc04c17f8ea0f29882b538e3848ed8f10edb4da.png",
    iconSize: sizes[size],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
};

// Automatically flies the map whenever `center` or `zoom` changes
const MapCenterUpdater = ({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) => {
  const map = useMap();
  const prevCenter = useRef<[number, number]>(center);

  useEffect(() => {
    const [lat, lng] = center;
    const [prevLat, prevLng] = prevCenter.current;
    if (Math.abs(lat - prevLat) > 0.0001 || Math.abs(lng - prevLng) > 0.0001) {
      map.flyTo(center, zoom, { duration: 1.2 });
      prevCenter.current = center;
    }
  }, [center, zoom, map]);

  return null;
};

// Map event handler component
const MapEvents = ({
  onMapClick,
  onLocationFound,
}: {
  onMapClick?: (latlng: L.LatLng) => void;
  onLocationFound?: (coords: [number, number]) => void;
}) => {
  const map = useMapEvents({
    click: (e) => {
      onMapClick?.(e.latlng);
    },
    locationfound: (e) => {
      onLocationFound?.([e.latlng.lat, e.latlng.lng]);
      map.flyTo(e.latlng, 13, { duration: 1.2 });
    },
  });

  return null;
};

// Custom control component
const CustomControls = ({
  onLocate,
  onToggleLayer,
}: {
  onLocate: () => void;
  onToggleLayer: (layerType: "satellite") => void;
}) => {
  const map = useMap();

  useEffect(() => {
    const control = new L.Control({ position: "topright" });

    control.onAdd = () => {
      const div = L.DomUtil.create("div", "custom-controls");
      div.innerHTML = `
        <div style="background: rgba(255,255,255,0.94); backdrop-filter: blur(8px); padding: 4px; border-radius: 10px; box-shadow: 0 2px 12px rgba(0,0,0,0.14); display: flex; flex-direction: column; gap: 4px;">
          <button id="locate-btn" type="button" style="padding: 5px 8px; border: none; border-radius: 7px; cursor: pointer; font-size: 11px; font-weight: 600; background: #0284c7; color: white; white-space: nowrap;">Locate Me</button>
          <button id="satellite-btn" type="button" style="padding: 5px 8px; border: 1px solid #e2e8f0; border-radius: 7px; cursor: pointer; font-size: 11px; font-weight: 600; background: white; color: #0f172a; white-space: nowrap;">Satellite</button>
        </div>
      `;

      L.DomEvent.disableClickPropagation(div);

      const locateBtn = div.querySelector("#locate-btn") as HTMLButtonElement | null;
      const satelliteBtn = div.querySelector("#satellite-btn") as HTMLButtonElement | null;

      if (locateBtn) locateBtn.onclick = () => onLocate();
      if (satelliteBtn) satelliteBtn.onclick = () => onToggleLayer("satellite");

      return div;
    };

    control.addTo(map);

    return () => {
      control.remove();
    };
  }, [map, onLocate, onToggleLayer]);

  return null;
};

// Search component integrated with /api/geocode (supports worldwide cities & Indian villages)
const SearchControl = ({
  onSearch,
}: {
  onSearch?: (result: MapSearchResult) => void;
}) => {
  const map = useMap();
  const queryRef = useRef("");
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    const control = new L.Control({ position: "topleft" });

    const runSearch = async () => {
      const q = queryRef.current.trim();
      if (q.length < 2) return;
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        const first = data?.results?.[0];
        if (first) {
          const latLng: [number, number] = [first.lat, first.lon];
          map.flyTo(latLng, 12, { duration: 1.2 });
          onSearchRef.current?.({
            latLng,
            name: first.name,
            district: first.district,
            region: first.region,
            country: first.country,
          });
        }
      } catch (error) {
        console.error("Map search error:", error);
      }
    };

    control.onAdd = () => {
      const div = L.DomUtil.create("div", "search-control");
      div.innerHTML = `
        <div style="background: rgba(255,255,255,0.94); backdrop-filter: blur(8px); padding: 4px; border-radius: 10px; box-shadow: 0 2px 12px rgba(0,0,0,0.14); display: flex; gap: 4px; align-items: center;">
          <input
            id="map-search-input"
            type="text"
            placeholder="Search place..."
            style="padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 7px; width: 132px; font-size: 11px; color: #0f172a; background: white; outline: none;"
          />
          <button
            id="map-search-btn"
            type="button"
            style="padding: 5px 8px; border: none; border-radius: 7px; cursor: pointer; background: #0284c7; color: white; font-size: 11px; font-weight: 600;"
          >
            Go
          </button>
        </div>
      `;

      L.DomEvent.disableClickPropagation(div);

      const input = div.querySelector("#map-search-input") as HTMLInputElement | null;
      const button = div.querySelector("#map-search-btn") as HTMLButtonElement | null;

      input?.addEventListener("input", (e) => {
        queryRef.current = (e.target as HTMLInputElement).value;
      });
      input?.addEventListener("keypress", (e) => {
        if (e.key === "Enter") runSearch();
      });
      button?.addEventListener("click", runSearch);

      return div;
    };

    control.addTo(map);

    return () => {
      control.remove();
    };
  }, [map]);

  return null;
};

export const AdvancedMap: React.FC<AdvancedMapProps> = ({
  center = [51.505, -0.09],
  zoom = 11,
  markers = [],
  polygons = [],
  circles = [],
  polylines = [],
  onMarkerClick,
  onMapClick,
  onLocationSelect,
  enableClustering = true,
  enableSearch = true,
  enableControls = true,
  mapLayers = {
    openstreetmap: true,
    satellite: false,
  },
  className = "",
  style = { height: "500px", width: "100%" },
}) => {
  const [currentLayers, setCurrentLayers] = useState(mapLayers);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [searchResult, setSearchResult] = useState<MapSearchResult | null>(null);
  const [clickedLocation, setClickedLocation] = useState<L.LatLng | null>(null);

  const handleToggleLayer = useCallback((layerType: "satellite") => {
    setCurrentLayers((prev) => ({
      ...prev,
      [layerType]: !prev[layerType],
    }));
  }, []);

  const handleLocate = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [
            position.coords.latitude,
            position.coords.longitude,
          ];
          setUserLocation(coords);
          onLocationSelect?.({
            latLng: coords,
            name: "Current Location",
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
        }
      );
    }
  }, [onLocationSelect]);

  const handleMapClick = useCallback(
    (latlng: L.LatLng) => {
      setClickedLocation(latlng);
      onMapClick?.(latlng);
    },
    [onMapClick]
  );

  const handleSearch = useCallback(
    (result: MapSearchResult) => {
      setSearchResult(result);
      onLocationSelect?.(result);
    },
    [onLocationSelect]
  );

  const mapCenter = userLocation || center;

  return (
    <div
      className={`advanced-map relative overflow-hidden rounded-3xl ${className}`}
      style={style}
    >
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        zoomControl={false}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <MapCenterUpdater center={mapCenter} zoom={zoom} />

        {currentLayers.openstreetmap && !currentLayers.satellite && (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        )}

        {currentLayers.satellite && (
          <TileLayer
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        )}

        <MapEvents onMapClick={handleMapClick} onLocationFound={setUserLocation} />

        {enableSearch && <SearchControl onSearch={handleSearch} />}
        <ZoomControl position="topleft" />

        {enableControls && (
          <CustomControls onLocate={handleLocate} onToggleLayer={handleToggleLayer} />
        )}

        {enableClustering ? (
          <MarkerClusterGroup>
            {markers.map((marker, index) => (
              <Marker
                key={marker.id ?? index}
                position={marker.position}
                icon={marker.icon || createCustomIcon(marker.color, marker.size)}
                eventHandlers={{
                  click: () => onMarkerClick?.(marker),
                }}
              >
                {marker.popup && (
                  <Popup>
                    <div className="text-slate-900">
                      <h3 className="font-semibold text-sm">{marker.popup.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">{marker.popup.content}</p>
                    </div>
                  </Popup>
                )}
              </Marker>
            ))}
          </MarkerClusterGroup>
        ) : (
          markers.map((marker, index) => (
            <Marker
              key={marker.id ?? index}
              position={marker.position}
              icon={marker.icon || createCustomIcon(marker.color, marker.size)}
              eventHandlers={{
                click: () => onMarkerClick?.(marker),
              }}
            >
              {marker.popup && (
                <Popup>
                  <div className="text-slate-900">
                    <h3 className="font-semibold text-sm">{marker.popup.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{marker.popup.content}</p>
                  </div>
                </Popup>
              )}
            </Marker>
          ))
        )}

        {userLocation && (
          <Marker position={userLocation} icon={createCustomIcon("red", "medium")}>
            <Popup>Your current location</Popup>
          </Marker>
        )}

        {searchResult && (
          <Marker position={searchResult.latLng} icon={createCustomIcon("green", "large")}>
            <Popup>{searchResult.name}</Popup>
          </Marker>
        )}

        {clickedLocation && (
          <Marker
            position={[clickedLocation.lat, clickedLocation.lng]}
            icon={createCustomIcon("orange", "small")}
          >
            <Popup>
              Lat: {clickedLocation.lat.toFixed(4)}
              <br />
              Lng: {clickedLocation.lng.toFixed(4)}
            </Popup>
          </Marker>
        )}

        {polygons.map((polygon, index) => (
          <Polygon
            key={polygon.id ?? index}
            positions={polygon.positions}
            pathOptions={polygon.style || { color: "purple", weight: 2, fillOpacity: 0.3 }}
          >
            {polygon.popup && <Popup>{polygon.popup}</Popup>}
          </Polygon>
        ))}

        {circles.map((circle, index) => (
          <Circle
            key={circle.id ?? index}
            center={circle.center}
            radius={circle.radius}
            pathOptions={circle.style || { color: "blue", weight: 2, fillOpacity: 0.2 }}
          >
            {circle.popup && <Popup>{circle.popup}</Popup>}
          </Circle>
        ))}

        {polylines.map((polyline, index) => (
          <Polyline
            key={polyline.id ?? index}
            positions={polyline.positions}
            pathOptions={polyline.style || { color: "red", weight: 3 }}
          >
            {polyline.popup && <Popup>{polyline.popup}</Popup>}
          </Polyline>
        ))}
      </MapContainer>
    </div>
  );
};

export default AdvancedMap;
