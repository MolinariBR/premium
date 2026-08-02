import { useEffect, useRef } from "react";
import type { DivIcon, Map as LeafletMap, Marker } from "leaflet";
import { lojas } from "@/data/content";

interface StoreMapProps {
  activeIndex: number;
  onSelect: (index: number) => void;
}

function createMarkerIcon(Lmod: typeof import("leaflet"), active: boolean): DivIcon {
  return Lmod.divIcon({
    className: "pl-store-marker",
    html: `<span class="pl-marker-dot${active ? " is-active" : ""}"></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function StoreMap({ activeIndex, onSelect }: StoreMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Record<number, Marker>>({});
  const leafletRef = useRef<typeof import("leaflet") | null>(null);

  useEffect(() => {
    let cancelled = false;
    let map: L.Map | undefined;

    (async () => {
      const Lmod = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      map = Lmod.map(containerRef.current, {
        center: [-4.5, -46.5],
        zoom: 6,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
      });

      Lmod.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
      }).addTo(map);

      Lmod.control.zoom({ position: "bottomright" }).addTo(map);

      lojas.forEach((loja, index) => {
        const marker = Lmod.marker(loja.coords, {
          icon: createMarkerIcon(Lmod, index === activeIndex),
        }).addTo(map!);

        marker.on("click", () => onSelect(index));
        marker.getElement()?.setAttribute("aria-label", `Unidade ${lojas[index].nome} - ${lojas[index].cidade}`);
        markersRef.current[index] = marker;
      });

      mapRef.current = map;
      leafletRef.current = Lmod;
    })();

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const Lmod = leafletRef.current;
    if (!map || !Lmod) return;

    Object.entries(markersRef.current).forEach(([key, marker]) => {
      const index = Number(key);
      marker.setIcon(createMarkerIcon(Lmod, index === activeIndex));
    });

    const active = lojas[activeIndex];
    if (active) {
      map.flyTo(active.coords, 8, { duration: 0.8 });
    }
  }, [activeIndex]);

  return <div ref={containerRef} className="h-full w-full" aria-label="Mapa das unidades Premium Lub" />;
}

export default StoreMap;
