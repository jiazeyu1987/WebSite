import "./runtime-playback-button.css"
import "./button-control-icons.css"
import "./medical-kiosk.css"
import "./showroom-app.css"
import { createMedicalKioskApp } from "./medical-kiosk.js"
import { createShowroomConsumerApp } from "./showroom-app.js"
import { reconcileRuntimeClientState } from "./runtime-client-state.js"

const root = document.getElementById("app")
const pathname = window.location.pathname.replace(/\/+$/, "") || "/"

await reconcileRuntimeClientState()

if (pathname.startsWith("/showroom")) {
  createShowroomConsumerApp(root)
} else {
  createMedicalKioskApp(root)
}
