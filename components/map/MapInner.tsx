'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapZone } from '@/types';

interface RecenterProps {
  center: [number, number];
  zoom: number;
}

function Recenter({ center, zoom }: RecenterProps) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [center, zoom, map]);
  return null;
}

interface FlyToZoneProps {
  zoneId: string | null | undefined;
  zones: MapZone[];
}

function FlyToZone({ zoneId, zones }: FlyToZoneProps) {
  const map = useMap();
  useEffect(() => {
    if (!zoneId) return;
    const zone = zones.find((z) => z.id === zoneId);
    if (!zone) return;
    const allPoints = zone.coordinates.flat();
    if (!allPoints.length) return;
    const lat = allPoints.reduce((s, p) => s + p[0], 0) / allPoints.length;
    const lng = allPoints.reduce((s, p) => s + p[1], 0) / allPoints.length;
    map.flyTo([lat, lng], 14, { duration: 0.9 });
  }, [zoneId, zones, map]);
  return null;
}

interface Props {
  center: [number, number];
  zoom: number;
  zones: MapZone[];
  selectedZoneId?: string;
  flyToZoneId?: string | null;
  onZoneClick: (zone: MapZone) => void;
}

export default function MapInner({ center, zoom, zones, selectedZoneId, flyToZoneId, onZoneClick }: Props) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className="h-full w-full"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      <Recenter center={center} zoom={zoom} />
      <FlyToZone zoneId={flyToZoneId} zones={zones} />
      {zones.map((zone) => {
        const isSelected = zone.id === selectedZoneId;
        const fillColor = zone.fillColor ?? '#ECE81A';
        const fillOpacity = isSelected ? 0.55 : 0.28;
        const weight = isSelected ? 2.5 : 1.5;
        const color = isSelected ? '#1D1D1F' : fillColor;

        const d1  = zone.stats.d1Deliveries  ?? zone.stats.deliveriesToday ?? 0;
        const ytd = zone.stats.ytdDeliveries ?? 0;

        return (
          <Polygon
            key={zone.id}
            positions={zone.coordinates as [number, number][][]}
            pathOptions={{
              fillColor,
              fillOpacity,
              weight,
              color,
              opacity: 1,
            }}
            eventHandlers={{
              click: () => onZoneClick(zone),
              mouseover: (e) => {
                e.target.setStyle({ fillOpacity: 0.55, weight: 2 });
              },
              mouseout: (e) => {
                e.target.setStyle({ fillOpacity, weight });
              },
            }}
          >
            <Tooltip sticky>
              <div className="text-xs font-semibold text-ink-primary">{zone.name}</div>
              <div className="text-xs text-ink-secondary">D-1: {d1} deliveries · YTD: {ytd.toLocaleString()}</div>
            </Tooltip>
          </Polygon>
        );
      })}
    </MapContainer>
  );
}
