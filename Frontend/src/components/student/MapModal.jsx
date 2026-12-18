import { useEffect, useMemo } from "react";
import { Modal } from "react-bootstrap";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const puloSchool = {
  name: "Pulo Senior High School",
  latitude: 14.2423214,
  longitude: 121.1323062,
};

const LAGUNA_CENTER = [puloSchool.latitude, puloSchool.longitude];

const SchoolIcon = L.divIcon({
  className: "",
  html: '<div style="font-size:30px;line-height:30px;">🏫</div>',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

const distanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

function FitAndResize({ points }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
      if (points.length > 1) {
        map.fitBounds(points, { padding: [40, 40] });
      } else if (points.length === 1) {
        map.setView(points[0], 15);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [map, points]);

  return null;
}

async function getCoordinates(university) {
  const query = [
    university.name,
    university.address,
    university.city,
    university.province,
    "Philippines",
  ]
    .filter(Boolean)
    .join(", ");

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`
  );

  if (!response.ok) {
    throw new Error("Unable to retrieve coordinates.");
  }

  const results = await response.json();

  if (!results.length) {
    return null;
  }

  return {
    latitude: Number(results[0].lat),
    longitude: Number(results[0].lon),
  };
}

function UniversityMapModal({ show, onHide, universities }) {
  const mapped = useMemo(
    () =>
      universities
        .filter(
          (u) =>
            u.latitude != null &&
            u.latitude !== "" &&
            u.longitude != null &&
            u.longitude !== "",
        )
        .map((u) => {
          const lat = Number(u.latitude);
          const lng = Number(u.longitude);
          return {
            ...u,
            lat,
            lng,
            km: distanceKm(puloSchool.latitude, puloSchool.longitude, lat, lng),
          };
        })
        .filter((u) => Number.isFinite(u.lat) && Number.isFinite(u.lng)),
    [universities],
  );

  const points = useMemo(
    () => [
      [puloSchool.latitude, puloSchool.longitude],
      ...mapped.map((u) => [u.lat, u.lng]),
    ],
    [mapped],
  );

  return (
    <Modal show={show} onHide={onHide} size="xl" centered fullscreen="md-down">
      <Modal.Header closeButton>
        <Modal.Title className="fs-5">University Map</Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-0">
        <div className="px-3 py-2 small text-muted">
          Showing {mapped.length} of {universities.length} universities on the
          map. Distances are straight-line from {puloSchool.name}.
        </div>

        <MapContainer
          center={LAGUNA_CENTER}
          zoom={12}
          style={{ height: "65vh", width: "100%" }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitAndResize points={points} />

          <Marker
            position={[puloSchool.latitude, puloSchool.longitude]}
            icon={SchoolIcon}
          >
            <Popup>
              <strong>{puloSchool.name}</strong>
            </Popup>
          </Marker>

          {mapped.map((u) => (
            <Marker key={u.id} position={[u.lat, u.lng]}>
              <Popup>
                <strong>{u.name}</strong>
                <br />
                {u.address && (
                  <>
                    {u.address}
                    <br />
                  </>
                )}
                {u.city}
                <br />
                <small>{u.km.toFixed(1)} km from {puloSchool.name}</small>
                <br />
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${puloSchool.latitude},${puloSchool.longitude}&destination=${u.lat},${u.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get directions
                </a>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Modal.Body>
    </Modal>
  );
}

export default UniversityMapModal;