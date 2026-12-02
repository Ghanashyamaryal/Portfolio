import { useEffect, useRef } from "react";

/**
 * The character lives on one fixed canvas above the page. Sections "book" it by
 * registering a station: an element plus a choreography function. Every frame the
 * stage picks the station under the middle of the screen and asks it where the
 * character should be and what it should be doing.
 *
 * choreo({ rect, vw, vh, p, v, t }) => {
 *   x, y        screen position (px) of the character's base: feet, or the seat for sitting poses
 *   h           standing height in px (sets the scale)
 *   pose        idle | wave | walk | run | sitEdge | sitWave | sitChair | type | lap | present | think | point | leap | dance
 *   rotY        facing, in radians (0 = facing the viewer, + turns toward the right of the screen)
 *   params      extra pose inputs (e.g. { style: "disco" } for dance)
 *   prop        "cloud" | "laptop" | null
 *   under       true draws the character beneath the hero's turning page instead of on top of everything
 *   visible     false hides the character
 * }
 * Returning null hands over to another section that shares the same spot.
 * p = progress through a sticky section (0..1), v = progress of the element across the viewport (0..1)
 */
const stations = new Set();
export const getStations = () => stations;

export function useStation(ref, choreo) {
  const choreoRef = useRef(choreo);
  choreoRef.current = choreo;
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const station = { el, choreo: (args) => choreoRef.current(args) };
    stations.add(station);
    return () => stations.delete(station);
  }, [ref]);
}

// Shared beat clock so the dance can follow the playground's music.
export const beat = { bpm: 112, start: 0, playing: false };
