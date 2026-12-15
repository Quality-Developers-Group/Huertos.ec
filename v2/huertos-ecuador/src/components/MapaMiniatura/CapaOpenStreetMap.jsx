import { TileLayer } from 'react-leaflet'

export default function CapaOpenStreetMap({ onError }) {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      eventHandlers={onError && { tileerror: onError }}
    />
  )
}
