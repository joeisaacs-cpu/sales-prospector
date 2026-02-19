import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default Leaflet marker icons (Vite asset handling)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Selected marker (blue/highlighted)
const selectedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// 5 miles in meters
const RADIUS_M = 8047;

/** Inner component that can call useMap() hook */
function MapController({ center }) {
  const map = useMap();
  const prevCenter = useRef(null);

  useEffect(() => {
    if (!center) return;
    if (
      prevCenter.current &&
      prevCenter.current[0] === center[0] &&
      prevCenter.current[1] === center[1]
    ) return;

    prevCenter.current = center;
    map.flyTo(center, 12, { duration: 1.2 });
  }, [center, map]);

  return null;
}

/** Component that programmatically opens a popup for selectedId */
function MarkerController({ businesses, selectedId, markersRef }) {
  const map = useMap();

  useEffect(() => {
    if (!selectedId) return;
    const marker = markersRef.current[selectedId];
    if (marker) {
      const b = businesses.find((b) => b.id === selectedId);
      if (b) {
        map.flyTo([b.lat, b.lng], Math.max(map.getZoom(), 14), { duration: 0.8 });
      }
      marker.openPopup();
    }
  }, [selectedId, map, businesses, markersRef]);

  return null;
}

export default function ProspectMap({ searchCenter, businesses, selectedId, onSelectBusiness }) {
  const defaultCenter = [39.5, -98.35]; // Geographic center of US
  const center = searchCenter ? [searchCenter.lat, searchCenter.lng] : defaultCenter;
  const markersRef = useRef({});

  return (
    <MapContainer
      center={defaultCenter}
      zoom={4}
      zoomControl={false}
      className="w-full h-full"
      style={{ zIndex: 1 }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />

      <MapController center={searchCenter ? [searchCenter.lat, searchCenter.lng] : null} />
      <MarkerController businesses={businesses} selectedId={selectedId} markersRef={markersRef} />

      {/* Search radius circle */}
      {searchCenter && (
        <Circle
          center={[searchCenter.lat, searchCenter.lng]}
          radius={RADIUS_M}
          pathOptions={{
            color: '#3b82f6',
            fillColor: '#3b82f6',
            fillOpacity: 0.06,
            weight: 2,
            dashArray: '6 4',
          }}
        />
      )}

      {/* Business markers */}
      {businesses.map((b) => (
        <Marker
          key={b.id}
          position={[b.lat, b.lng]}
          icon={b.id === selectedId ? selectedIcon : new L.Icon.Default()}
          ref={(el) => {
            if (el) markersRef.current[b.id] = el;
          }}
          eventHandlers={{
            click: () => onSelectBusiness(b.id),
          }}
        >
          <Popup>
            <div className="text-sm min-w-[160px]">
              <div className="font-semibold text-gray-900">{b.name}</div>
              <div className="text-blue-600 text-xs mt-0.5">{b.category}</div>
              {b.address && <div className="text-gray-500 text-xs mt-1">{b.address}</div>}
              {b.phone && (
                <a href={`tel:${b.phone}`} className="text-blue-500 text-xs mt-1 block">
                  {b.phone}
                </a>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
