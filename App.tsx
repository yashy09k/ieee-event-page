import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "./hooks/useTheme";
import { EventPage, UnknownEvent } from "./pages/EventPage";
import { EventsPage } from "./pages/EventsPage";

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
      <HashRouter>
        <button className="sr-only z-[200] rounded bg-brand px-4 py-2 font-semibold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4" onClick={() => { const main = document.querySelector("main"); if (main) { main.setAttribute("tabindex", "-1"); main.focus(); } }}>Skip to content</button>
        <Routes>
          <Route path="/" element={<EventPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/event/:slug" element={<EventPage />} />
          <Route path="/404" element={<UnknownEvent />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </HashRouter>
      </MotionConfig>
    </ThemeProvider>
  );
}
