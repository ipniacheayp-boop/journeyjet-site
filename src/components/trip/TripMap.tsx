import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { TripDay, TripDestination } from "@/lib/tripPlanner";

const DAY_COLORS = ["#0b69ff", "#e11d48", "#059669", "#d97706", "#7c3aed", "#0891b2", "#db2777"];
export const dayColor = (day: number) => DAY_COLORS[(day - 1) % DAY_COLORS.length];

interface Props { destination: TripDestination; days: TripDay[]; selectedId: string | null; onSelect: (activityId: string) => void }

/** Numbered markers in visit order with a straight-line route per day (OpenStreetMap tiles). */
export default function TripMap({ destination, days, selectedId, onSelect }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef(new Map<string, L.Marker>());

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { center: [destination.lat, destination.lng], zoom: 12, scrollWheelZoom: false });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 19 }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => { map.current?.remove(); map.current = null; };
  }, [destination.lat, destination.lng]);

  useEffect(() => {
    const m = map.current, g = layer.current;
    if (!m || !g) return;
    g.clearLayers(); markers.current.clear();
    const bounds: L.LatLngExpression[] = [];
    for (const d of days) {
      const color = dayColor(d.day);
      const pts: L.LatLngExpression[] = [];
      d.activities.forEach((a, i) => {
        if (!a.place) return;
        const ll: L.LatLngExpression = [a.place.lat, a.place.lng];
        pts.push(ll); bounds.push(ll);
        const icon = L.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, 14],
          html: `<div style="background:${color};color:#fff;width:28px;height:28px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font:600 12px Inter,sans-serif;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);${a.completed ? "opacity:.55" : ""}">${d.day}.${i + 1}</div>` });
        const mk = L.marker(ll, { icon, title: a.place.name, keyboard: true }).addTo(g);
        mk.bindPopup(`<strong>${escapeHtml(a.place.name)}</strong><br/>${escapeHtml(a.place.address)}`);
        mk.on("click", () => onSelect(a.id));
        markers.current.set(a.id, mk);
      });
      if (pts.length > 1) L.polyline(pts, { color, weight: 3, opacity: 0.75, dashArray: "6 6" }).addTo(g);
    }
    if (bounds.length) m.fitBounds(L.latLngBounds(bounds), { padding: [30, 30], maxZoom: 15 });
  }, [days, onSelect]);

  useEffect(() => {
    if (!selectedId) return;
    const mk = markers.current.get(selectedId);
    if (mk && map.current) { map.current.setView(mk.getLatLng(), Math.max(map.current.getZoom(), 14)); mk.openPopup(); }
  }, [selectedId]);

  return <div ref={el} className="h-[420px] w-full rounded-2xl border border-border z-0" role="region" aria-label="Map of recommended places" />;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
