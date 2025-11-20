import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";

const MapUpdater = ({ center }) => {
  const map = useMap();
  const prevCenter = useRef(null);

  useEffect(() => {
    if (center?.lat && center?.lng) {
      if (
        !prevCenter.current ||
        prevCenter.current.lat !== center.lat ||
        prevCenter.current.lng !== center.lng
      ) {
        map.flyTo([center.lat, center.lng], 13, {
          animate: true,
          duration: 1.2,
        });
        prevCenter.current = center;
      }
    }
  }, [center, map]);

  return null;
};

export default MapUpdater;
