import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./components/App/App.jsx";

createRoot(document.getElementById("root")).render(
  // The app is missing a favicon.
  <StrictMode>
    <App />
  </StrictMode>,
);
