import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { Button } from "react-bootstrap";
import { distanceKm, formatKm, googleDirectionsUrl } from "../../utils/geo";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const homeIcon = L.divIcon({
  html: '<div style="font-size:26px;line-height:26px">🏠</div>',
  className: "",
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const schoolIcon = L.divIcon({
  html: '<div style="font-size:30px;line-height:30px">🏫</div>',
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});


function FitBounds({ points, home, school }) {
  const map = useMap();

  const key = points.map((p) => p.join(",")).join("|");

  useEffect(() => {
    if (!home) {
      map.setView(
        [school.latitude, school.longitude],
        14
      );
      return;
    }

    if (points.length > 1) {
      map.fitBounds(points, { padding: [40, 40] });
    } else {
      map.setView(
        [school.latitude, school.longitude],
        14
      );
    }
  }, [key, Boolean(home), map, school.latitude, school.longitude]);

  return null;
}

function FitRoute({ route }) {
  const map = useMap();

  useEffect(() => {
    if (!route?.coords?.length) return;

    map.fitBounds(route.coords, {
      padding: [50, 50],
      maxZoom: 15,
      animate: true,
    });
  }, [route, map]);

  return null;
}

function LocateSchool({ signal, school }) {
  const map = useMap();

  useEffect(() => {
    if (signal > 0) {
      map.setView(
        [school.latitude, school.longitude],
        16,
        { animate: true },
      );
    }
  }, [signal, map, school]);

  return null;
}

function PlaceHomeOnClick({ active, onPlace }) {
  useMapEvents({
    click(e) {
      if (active) onPlace({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function UniversityMap({ universities = [], home, onSetHome }) {
  const [placing, setPlacing] = useState(false);
  const [route, setRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [locateSignal, setLocateSignal] = useState(0);
  const puloSchool = {
    name: "Pulo Senior High School",
    latitude: 14.2423214,
    longitude: 121.1323062,
};

  const mappable = universities.filter(
    (u) => u.latitude != null && u.longitude != null,
  );
  const missing = universities.length - mappable.length;

  const points = [
    ...mappable.map((u) => [u.latitude, u.longitude]),
    [puloSchool.latitude, puloSchool.longitude],
     ...(home ? [[home.lat, home.lng]] : []),
  ];

  useEffect(() => {
    setRoute(null);
  }, [home]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setMessage("Your browser can't share its location. Use 'Set home on map'.");
      return;
    }
    setMessage("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSetHome({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setMessage("");
      },
      () =>
        setMessage(
          "Couldn't get your location. Allow location access, or use 'Set home on map'.",
        ),
      { timeout: 10000 },
    );
  };

  const showRoute = async (u, originType = "home") => {
    setRouteLoading(true);
    setMessage("");
    
    const origin =
        originType === "pshs"
        ? {
            lat: puloSchool.latitude,
            lng: puloSchool.longitude,
            }
        : home;

    if (!origin) {
        setMessage(
            originType === "pshs"
            ? "PSHS location is unavailable."
            : "Please set your home location first."
        );
        setRouteLoading(false);
        return;
    }

    try {
      const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${origin.lng},${origin.lat};${u.longitude},${u.latitude}` +
        `?overview=full&geometries=geojson`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error("No route found");
      }

      const r = data.routes[0];

      setRoute({
        id: u.id,
        source: originType,
        coords: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        km: r.distance / 1000,
        minutes: Math.round(r.duration / 60),
      });

    } catch {
      setMessage(
        "Couldn't get driving directions right now. The straight-line distance is still shown.",
      );
    } finally {
      setRouteLoading(false);
    }
  };

  return (
    <div className="p-2">
      <div className="d-flex flex-wrap gap-2 mb-2">
        <Button size="sm" variant="brand" onClick={useMyLocation}>
          Use my location
        </Button>
        <Button
          size="sm"
          variant={placing ? "brand" : "transparent"}
          onClick={() => setPlacing((p) => !p)}
        >
          {placing ? "Click the map to place your home" : "Set home on map"}
        </Button>
        {home && (
          <Button size="sm" variant="transparent" onClick={() => onSetHome(null)}>
            Clear home
          </Button>
        )}
        <Button
            size="sm"
            variant="brand"
            onClick={() => setLocateSignal((prev) => prev + 1)}
            >
            <i className="bi bi-geo-alt-fill me-1"></i>
            Locate PSHS
        </Button>
      </div>

      {message && <p className="small text-muted mb-2">{message}</p>}

      <MapContainer
        center={[
            puloSchool.latitude,
            puloSchool.longitude,
        ]}
        zoom={14}
        style={{
          height: "460px",
          width: "100%",
          cursor: placing ? "crosshair" : "",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds points={points} home={home} school={puloSchool} />

        <FitRoute route={route} />

        <LocateSchool signal={locateSignal} school={puloSchool}/>
        <PlaceHomeOnClick
          active={placing}
          onPlace={(pos) => {
            onSetHome(pos);
            setPlacing(false);
          }}
        />

        {home && (
          <Marker
            position={[home.lat, home.lng]}
            icon={homeIcon}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const p = e.target.getLatLng();
                onSetHome({ lat: p.lat, lng: p.lng });
              },
            }}
          >
            <Popup>Your home. Drag the pin to adjust it.</Popup>
          </Marker>
          
        )}

         <Marker
            position={[
                puloSchool.latitude,
                puloSchool.longitude,
            ]}
            icon={schoolIcon}
            >
            <Popup>
                <strong>{puloSchool.name}</strong>
                <br />
                Barangay Pulo, Cabuyao City, Laguna
                <br />
                Senior High School
                <br />

                <a
                className="btn btn-sm btn-outline-secondary mt-2"
                href="https://www.google.com/maps/dir/?api=1&destination=14.2423214,121.1323062"
                target="_blank"
                rel="noopener noreferrer"
                >
                Get directions
                </a>
            </Popup>
        </Marker>

        {mappable.map((u) => {
          const km = home
            ? distanceKm(home, { lat: u.latitude, lng: u.longitude })
            : null;

        const pshsKm = distanceKm(
            {
                lat: puloSchool.latitude,
                lng: puloSchool.longitude,
            },
            {
                lat: u.latitude,
                lng: u.longitude,
            },
            );
          return (
            <Marker key={u.id} position={[u.latitude, u.longitude]}>
              <Popup>
                <strong>{u.name}</strong>
                <br />
                {u.city}
                <br />

                <div className="mt-2">
                    <strong>Distance from PSHS:</strong>
                    <br />
                    {formatKm(pshsKm)} (straight line)
                </div>

                {u.type && (
                  <>
                    Type: {u.type}
                    <br />
                  </>
                )}
                {km != null && (
                  <>
                    About {formatKm(km)} away (straight line)
                    <br />
                  </>
                )}

                {route?.id === u.id && (
                    <div className="mt-2">
                        <strong>
                        Driving from {route.source === "pshs"
                            ? "Pulo Senior High School"
                            : "Your Home"}
                        </strong>
                        <br />
                        {route.km.toFixed(1)} km
                        <br />
                        Approximately {route.minutes} minutes
                    </div>
                )}

                <div className="d-flex flex-wrap gap-1 mt-2">
                  {home && (
                    <Button
                      size="sm"
                      variant="brand"
                      disabled={routeLoading}
                      onClick={() => showRoute(u)}
                    >
                    {routeLoading && route?.source === "home" ? "Loading..." : "Route from Home"}
                    </Button>
                  )}

                   <Button
                        size="sm"
                        variant="outline-secondary"
                        disabled={routeLoading}
                        onClick={() => showRoute(u, "pshs")}
                    >
                        {routeLoading && route?.source === "pshs"
                        ? "Loading..."
                        : "Route from PSHS"}
                    </Button>

                  <a
                    className="btn btn-sm btn-outline-secondary"
                    href={googleDirectionsUrl(home, u.latitude, u.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {route && (
          <Polyline
            positions={route.coords}
            pathOptions={{  
                color: route.source === "pshs" ? "#D4A900" : "#3f5b0b",
                weight: 5,
                opacity: 0.85, 
            }}
          />
        )}

        
      </MapContainer>

      <p className="small text-muted mt-2 mb-0">
        {home
          ? "Distances are in a straight line. Tap a school for the driving route."
          : "Set your home to see how far each school is."}
      </p>
    </div>
  );
}

export default UniversityMap;