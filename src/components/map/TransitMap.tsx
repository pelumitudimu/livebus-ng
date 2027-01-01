'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Stop, TransitRoute, VehiclePosition } from '@/lib/types';

interface TransitMapProps {
  center: [number, number];
  zoom?: number;
  routes: TransitRoute[];
  stops: Stop[];
  positions: VehiclePosition[];
  selectedRouteId?: string | null;
  onSelectRoute?: (routeId: string) => void;
  heightClass?: string;
}

export default function TransitMap({
  center,
  zoom = 12,
  routes,
  stops,
  positions,
  selectedRouteId,
  onSelectRoute,
  heightClass = 'h-[480px]',
}: TransitMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const tileUrl =
      process.env.NEXT_PUBLIC_MAP_TILE_URL ||
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
      '&copy; OpenStreetMap contributors';

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const boundsPoints: L.LatLngExpression[] = [];

    // Draw route polylines
    for (const route of routes) {
      if (!route.polyline || route.polyline.length < 2) continue;
      const isSelected = !selectedRouteId || selectedRouteId === route.id;
      const polyline = L.polyline(route.polyline, {
        color: route.colorHex,
        weight: selectedRouteId === route.id ? 6 : isSelected ? 4.5 : 2.5,
        opacity: isSelected ? 0.92 : 0.3,
        dashArray: route.modeCategory === 'water' ? '8 6' : undefined,
      }).addTo(group);

      polyline.bindPopup(
        `<div style="min-width:190px">
          <div style="font-size:11px;font-weight:700;color:${route.colorHex};letter-spacing:0.04em">${route.code} · ${route.dataSource.toUpperCase()}</div>
          <div style="font-size:14px;font-weight:700;color:#0B1F3A;margin:2px 0">${route.name}</div>
          <div style="font-size:12px;color:#475569">${route.directionLabel}</div>
          <div style="font-size:11px;color:#64748b;margin-top:6px">Typical duration: ${route.typicalDurationMin ?? 'N/A'} min</div>
        </div>`
      );

      if (onSelectRoute) {
        polyline.on('click', () => onSelectRoute(route.id));
      }

      if (isSelected) {
        for (const pt of route.polyline) boundsPoints.push(pt);
      }
    }

    // Draw stops
    const visibleStopIds = new Set<string>();
    for (const route of routes) {
      if (selectedRouteId && route.id !== selectedRouteId) continue;
      for (const rs of route.stops) visibleStopIds.add(rs.stopId);
    }

    for (const stop of stops) {
      if (visibleStopIds.size > 0 && !visibleStopIds.has(stop.id)) continue;
      const marker = L.circleMarker([stop.lat, stop.lng], {
        radius: stop.isInterchange ? 7 : 5,
        color: '#0B1F3A',
        weight: 2,
        fillColor: stop.isInterchange ? '#EA580C' : '#FFFFFF',
        fillOpacity: 1,
      }).addTo(group);

      marker.bindPopup(
        `<div style="min-width:170px">
          <div style="font-size:11px;font-weight:700;color:#EA580C">${stop.code} · ${stop.stopType.replace('_', ' ').toUpperCase()}</div>
          <div style="font-size:13px;font-weight:700;color:#0B1F3A;margin:2px 0">${stop.name}</div>
          <div style="font-size:12px;color:#475569">${stop.area}</div>
          ${stop.isInterchange ? '<div style="font-size:11px;font-weight:600;color:#0B1F3A;margin-top:4px">Interchange Hub</div>' : ''}
        </div>`
      );
      boundsPoints.push([stop.lat, stop.lng]);
    }

    // Draw ONLY genuine live GPS positions received via telemetry API
    for (const pos of positions) {
      const icon = L.divIcon({
        className: 'livebus-gps-marker',
        html: `<div style="background:#059669;color:#fff;font-size:10px;font-weight:800;padding:3px 6px;border-radius:999px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.28);white-space:nowrap;">${pos.routeCode}</div>`,
        iconSize: [52, 24],
        iconAnchor: [26, 12],
      });
      L.marker([pos.lat, pos.lng], { icon })
        .bindPopup(
          `<div>
            <div style="font-size:11px;font-weight:700;color:#059669">LIVE GPS · ${pos.fleetNumber}</div>
            <div style="font-size:13px;font-weight:700;color:#0B1F3A">${pos.routeCode}</div>
            <div style="font-size:12px;color:#475569">${pos.direction}</div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">Recorded: ${new Date(pos.recordedAt).toLocaleTimeString()}</div>
          </div>`
        )
        .addTo(group);
      boundsPoints.push([pos.lat, pos.lng]);
    }

    if (boundsPoints.length >= 2) {
      try {
        map.fitBounds(L.latLngBounds(boundsPoints), { padding: [36, 36], maxZoom: 14 });
      } catch {
        map.setView(center, zoom);
      }
    } else {
      map.setView(center, zoom);
    }
  }, [routes, stops, positions, selectedRouteId, onSelectRoute, center, zoom]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}
      aria-label="Interactive OpenStreetMap transit corridor map"
    />
  );
}
