import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    const serviceWorkerUrl = new URL("sw.js", new URL(import.meta.env.BASE_URL, window.location.origin));
    void navigator.serviceWorker.register(serviceWorkerUrl).catch((error) => {
      console.error("WebOS offline support could not be enabled:", error);
    });
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);