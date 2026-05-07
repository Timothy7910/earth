import { Quaternion, Vector3 } from "three";

export function latLngToVector3(latitude: number, longitude: number, radius: number) {
  const phi = (90 - latitude) * (Math.PI / 180);
  const theta = (longitude + 180) * (Math.PI / 180);

  return new Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

export function surfaceQuaternion(position: Vector3) {
  const up = new Vector3(0, 1, 0);
  const normal = position.clone().normalize();
  return new Quaternion().setFromUnitVectors(up, normal);
}
