"use client";

import { Card } from "@/components/Card";
import { CLIMATE_MAP_CONFIG, MAP_MARKER, RASTER_SELECTION_PATH_OPTIONS } from "@/constants";
import { ECardPadding } from "@/enums";
import type { Map as LMap, Marker as LMarker, Rectangle as LRectangle } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useCellSizeLabel } from "@/hooks/ui/useCellSizeLabel";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import type { TLeafletMapProps } from "./LeafletMap.type";

const MARKER_ICON = L.divIcon({
  className: "",
  html: `<div style="width:16px;height:16px;border-radius:50%;background:${MAP_MARKER.FILL};border:2px solid ${MAP_MARKER.OUTLINE};box-shadow:0 1px 4px ${MAP_MARKER.SHADOW}"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  popupAnchor: [0, -10],
});

export function LeafletMap({
  lat,
  lng,
  label,
  onMapClick,
  className = "",
  cellBounds,
  gridSize,
}: TLeafletMapProps) {
  const t = useTranslations();
  const cellSizeLabelOf = useCellSizeLabel();
  const cellSizeLabel = gridSize ? cellSizeLabelOf(gridSize) : "";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LMap | null>(null);
  const markerRef = useRef<LMarker | null>(null);
  const rectRef = useRef<LRectangle | null>(null);
  const onMapClickRef = useRef(onMapClick);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  // init once: guards against Strict Mode's double invoke
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, { center: [lat, lng], zoom: CLIMATE_MAP_CONFIG.zoom });

    L.tileLayer(CLIMATE_MAP_CONFIG.url, {
      attribution: CLIMATE_MAP_CONFIG.attribution,
      referrerPolicy: CLIMATE_MAP_CONFIG.referrerPolicy,
    }).addTo(map);

    const marker = L.marker([lat, lng], { icon: MARKER_ICON });
    if (label) marker.bindPopup(label);
    marker.addTo(map);
    markerRef.current = marker;

    map.on("click", (e) => {
      onMapClickRef.current(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      rectRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo([lat, lng], CLIMATE_MAP_CONFIG.zoom, { duration: 1.5 });
    markerRef.current?.setLatLng([lat, lng]);
  }, [lat, lng]);

  useEffect(() => {
    if (!markerRef.current) return;
    if (label) {
      markerRef.current.bindPopup(label);
    } else {
      markerRef.current.unbindPopup();
    }
  }, [label]);

  useEffect(() => {
    rectRef.current?.remove();
    rectRef.current = null;

    if (!mapRef.current || !cellBounds) return;

    const bounds: [[number, number], [number, number]] = [
      [cellBounds.south, cellBounds.west],
      [cellBounds.north, cellBounds.east],
    ];
    const rect = L.rectangle(bounds, RASTER_SELECTION_PATH_OPTIONS);
    rect.bindTooltip(t("map.gridCell", { size: cellSizeLabel }), { sticky: true });
    rect.addTo(mapRef.current);
    rectRef.current = rect;
  }, [cellBounds, cellSizeLabel, t]);

  return (
    <Card padding={ECardPadding.NONE} shouldClip className={`relative z-0 ${className}`}>
      <div ref={containerRef} className="w-full h-[400px]" />
    </Card>
  );
}
