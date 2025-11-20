"use client";

import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { MAP_API_KEY } from "@/factory/DIT";
import MapUpdater from "./mapUpdater";

const LeafletGoogleMap = (props) => {
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "",
      iconUrl: "/assets/images/currentLocation/locationPin.svg",
      shadowUrl: "",
      iconSize: [140, 90],
      iconAnchor: [70, 45],
    });
  }, []);

  const handleDragEnd = (event) => {
    const marker = event.target;
    const position = marker.getLatLng();
    if (position) {
      fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${position.lat},${position.lng}&key=${MAP_API_KEY}`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.results && data.results[0]) {
            props.setTempLocation({
              lat: position.lat,
              lng: position.lng,
            });
            props.setTempAddress(data.results[0].formatted_address);
          } else {
            props.setTempLocation({
              lat: position.lat,
              lng: position.lng,
            });
            props.setTempAddress("");
          }
        });
    }
  };

  return (
    <MapContainer
      center={[props.tempLocation?.lat, props.tempLocation?.lng]}
      zoom={13}
      style={{ height: props.height || "342px", width: "100%", borderRadius: "16px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://maps.google.com">Google</a>'
        url="http://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
      />

      <Marker
        position={[props.tempLocation?.lat, props.tempLocation?.lng]}
        draggable={true}
        eventHandlers={{
          dragend: handleDragEnd,
        }}
      />

      <MapUpdater center={props.tempLocation} />
    </MapContainer>
  );
};

export default LeafletGoogleMap;
