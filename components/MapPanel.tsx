"use client";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import type { DestinationProfile } from "@/lib/data";

const icon = (emoji: string, color = "#8e1016") =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};color:white;border:2px solid white;border-radius:50% 50% 50% 5px;transform:rotate(-45deg);width:30px;height:30px;display:grid;place-items:center;box-shadow:0 3px 10px #24151166"><span style="transform:rotate(45deg);font-size: 16px">${emoji}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
  });
const placeIcon = icon("✦");
const userIcon = icon("●", "#2462c7");

function Recenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, Math.max(map.getZoom(), 13), {
      animate: true,
      duration: 0.8,
    });
  }, [center, map]);
  return null;
}

export default function MapPanel({
  places,
  userPosition,
  centerOverride,
  onPlace,
  label,
  categoryLabel,
}: {
  places: DestinationProfile[];
  userPosition: [number, number] | null;
  centerOverride?: [number, number] | null;
  onPlace: (id: string) => void;
  label: string;
  categoryLabel: (type: string) => string;
}) {
  const center: [number, number] =
    userPosition ?? centerOverride ?? [16.466, 107.59];
  const verifiedPins = places.filter(
    (p) =>
      p.coordinates_status === "verified" &&
      p.latitude !== null &&
      p.longitude !== null,
  );

  return (
    <div className="map-box">
      <MapContainer center={center} zoom={13} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={center} />
        {verifiedPins.map((p) => (
          <Marker
            key={p.id}
            position={[p.latitude!, p.longitude!]}
            icon={placeIcon}
          >
            <Popup>
              <b>{p.name}</b>
              <br />
              {p.province_name} · {categoryLabel(p.type)}
              <br />
              <button
                onClick={() => onPlace(p.id)}
                style={{
                  marginTop: 6,
                  border: 0,
                  borderRadius: 8,
                  padding: "6px 9px",
                  background: "#85131a",
                  color: "white",
                }}
              >
                {label}
              </button>
            </Popup>
          </Marker>
        ))}
        {userPosition && (
          <Marker position={userPosition} icon={userIcon}>
            <Popup>📍</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
