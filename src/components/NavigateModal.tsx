'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { localizeMosqueName } from "@/lib/bnMosque";

type NavigateModalProps = {
  mosque: {
    name: string;
    name_bn?: string | null; address: string;
    latitude: number;
    longitude: number;
  };
  onClose: () => void;
};

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function speakArrival(isBangla: boolean) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const text = isBangla
    ? 'আপনি আপনার গন্তব্যে পৌঁছে গেছেন।'
    : 'You have arrived at your destination.';
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = isBangla ? 'bn-BD' : 'en-US';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

export default function NavigateModal({ mosque, onClose }: NavigateModalProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const routeLineRef = useRef<any>(null);
  const announcedRef = useRef(false);

  const [status, setStatus] = useState<'locating' | 'navigating' | 'arrived' | 'error'>('locating');
  const [distanceM, setDistanceM] = useState<number | null>(null);
  const [etaMin, setEtaMin] = useState<number | null>(null);
  const [nextStep, setNextStep] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const isBangla =
    typeof document !== 'undefined' &&
    (document.documentElement.lang === 'bn' || localStorage.getItem('lang') === 'bn');

  useEffect(() => {
    let watchId: number | null = null;
    let L: any;

    const init = async () => {
      L = (await import('leaflet')).default;
      if (!mapContainerRef.current || mapRef.current) return;

      const map = L.map(mapContainerRef.current).setView(
        [mosque.latitude, mosque.longitude],
        15
      );
      mapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      // Mosque destination marker
      L.circleMarker([mosque.latitude, mosque.longitude], {
        radius: 10,
        color: '#047857',
        fillColor: '#10b981',
        fillOpacity: 1,
        weight: 3,
      })
        .addTo(map)
        .bindPopup(localizeMosqueName(mosque.name, mosque.name_bn, isBangla ? 'bn' : 'en'))
        .openPopup();

      if (!navigator.geolocation) {
        setStatus('error');
        setErrorMsg('Geolocation is not supported by your browser.');
        return;
      }

      watchId = navigator.geolocation.watchPosition(
        async (pos) => {
          const userLat = pos.coords.latitude;
          const userLng = pos.coords.longitude;
          const straightDist = haversineMeters(
            userLat,
            userLng,
            mosque.latitude,
            mosque.longitude
          );
          setDistanceM(Math.round(straightDist));

          // Update user marker
          if (!userMarkerRef.current) {
            userMarkerRef.current = L.circleMarker([userLat, userLng], {
              radius: 8,
              color: '#1d4ed8',
              fillColor: '#3b82f6',
              fillOpacity: 1,
              weight: 3,
            }).addTo(map);
          } else {
            userMarkerRef.current.setLatLng([userLat, userLng]);
          }

          // Check arrival (within 35 meters)
          if (straightDist <= 35) {
            setStatus('arrived');
            setNextStep('');
            if (!announcedRef.current) {
              announcedRef.current = true;
              speakArrival(isBangla);
            }
            return;
          }

          setStatus('navigating');

          // Fetch road route from OSRM
          try {
            const url = `https://router.project-osrm.org/route/v1/foot/${userLng},${userLat};${mosque.longitude},${mosque.latitude}?overview=full&geometries=geojson&steps=true`;
            const res = await fetch(url);
            const data = await res.json();
            const route = data?.routes?.[0];
            if (route) {
              setDistanceM(Math.round(route.distance));
              setEtaMin(Math.max(1, Math.round(route.duration / 60)));

              const coords = route.geometry.coordinates.map(([lng, lat]: [number, number]) => [
                lat,
                lng,
              ]);
              if (routeLineRef.current) {
                routeLineRef.current.setLatLngs(coords);
              } else {
                routeLineRef.current = L.polyline(coords, {
                  color: '#047857',
                  weight: 5,
                  opacity: 0.85,
                }).addTo(map);
                map.fitBounds(routeLineRef.current.getBounds(), { padding: [40, 40] });
              }

              const firstStep = route.legs?.[0]?.steps?.[0];
              if (firstStep?.name) {
                const mod = firstStep.maneuver?.modifier || '';
                setNextStep(
                  `${firstStep.maneuver?.type || 'Head'} ${mod} on ${firstStep.name}`.trim()
                );
              }
            }
          } catch {
            // Silently keep straight-line distance if OSRM is temporarily unreachable
          }
        },
        (err) => {
          setStatus('error');
          setErrorMsg(err.message || 'Unable to access your GPS location.');
        },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
      );
    };

    init();

    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mosque.latitude, mosque.longitude, mosque.name, isBangla]);

  const formatDist = (m: number) =>
    m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${m} m`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-emerald-700 text-white px-5 py-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
              {isBangla ? 'লাইভ নেভিগেশন' : 'Live Navigation'}
            </p>
            <h2 className="text-lg font-bold leading-snug">{localizeMosqueName(mosque.name, mosque.name_bn, isBangla ? 'bn' : 'en')}</h2>
            <p className="text-xs text-emerald-100">{mosque.address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-sm font-semibold cursor-pointer"
          >
            {isBangla ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>

        {/* Status Banner */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
          {status === 'locating' && (
            <p className="text-sm font-medium text-slate-600">
              {isBangla ? 'আপনার অবস্থান খোঁজা হচ্ছে...' : 'Getting your live GPS location...'}
            </p>
          )}
          {status === 'error' && (
            <p className="text-sm font-medium text-red-600">{errorMsg}</p>
          )}
          {status === 'navigating' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-base font-bold text-emerald-800">
                  {distanceM !== null ? formatDist(distanceM) : '--'}
                  {etaMin !== null ? ` • ~${etaMin} min walk` : ''}
                </p>
                {nextStep && <p className="text-xs text-slate-600">{nextStep}</p>}
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${mosque.latitude},${mosque.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-emerald-700 underline underline-offset-2"
              >
                {isBangla ? 'গুগল ম্যাপে খুলুন' : 'Open in Google Maps'}
              </a>
            </div>
          )}
          {status === 'arrived' && (
            <div className="rounded-xl bg-emerald-100 border border-emerald-300 px-4 py-3 text-center">
              <p className="text-base font-bold text-emerald-900">
                You have arrived at your destination!
              </p>
              <p className="text-sm font-semibold text-emerald-800 mt-0.5">
                আপনি আপনার গন্তব্যে পৌঁছে গেছেন!
              </p>
            </div>
          )}
        </div>

        {/* Map */}
        <div ref={mapContainerRef} className="w-full h-[380px] sm:h-[420px] bg-slate-100" />
      </div>
    </div>
  );
}
