import { useEffect } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";

// The WIRED browser game is a standalone static app; leave the site shell with a full-page load.
export const WIRED_GAME_ENTRY = "/wired-game/game-selection.html";

const SimulationRedirect = () => {
  useEffect(() => {
    window.location.replace(WIRED_GAME_ENTRY);
  }, []);

  return <LoadingSpinner />;
};

export default SimulationRedirect;
