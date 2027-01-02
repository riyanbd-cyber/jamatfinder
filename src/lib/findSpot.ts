export type ExactSpot = { latitude: number; longitude: number; accuracy: number };

/** Where the phone is now. Rejects with 'denied', or 'vague' when it could be the wrong building. */
export function findSpot(): Promise<ExactSpot> {
  return new Promise((found, fail) => {
    if (!navigator.geolocation) return fail('denied');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        coords.accuracy > 100
          ? fail('vague')
          : found({ latitude: coords.latitude, longitude: coords.longitude, accuracy: Math.max(1, Math.round(coords.accuracy)) }),
      () => fail('denied'),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
}
