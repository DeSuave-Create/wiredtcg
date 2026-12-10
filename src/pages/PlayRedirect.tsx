import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import LoadingSpinner from "@/components/LoadingSpinner";

// Clean public addresses for the WIRED browser game. Each one leaves the site shell with a
// full-page load of the matching static game file; the game keeps its own relative paths.
const GAME = "/wired-game/";
export const PLAY_ROUTES: Record<string, string> = {
  "/play": "game-selection.html",
  "/play/classic": "launcher.html",
  // Match screens send the player back to the Classic menu when no match was set up in this tab.
  "/play/classic/solo": "index.html",
  "/play/classic/ffa": "ffa.html",
  "/play/evolution": "evolution-menu.html",
  // Continues the saved adventure when there is one, otherwise starts the leader selection.
  "/play/evolution/adventure": "evolution/board/index.html?resume=1",
  "/play/evolution/lab": "evolution/board/combat-lab.html",
};

export const resolvePlayRoute = (pathname: string) => {
  const key = pathname.replace(/\/+$/, "").toLowerCase() || "/play";
  return GAME + (PLAY_ROUTES[key] ?? PLAY_ROUTES["/play"]);
};

const PlayRedirect = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.location.replace(resolvePlayRoute(pathname));
  }, [pathname]);

  return <LoadingSpinner />;
};

export default PlayRedirect;
