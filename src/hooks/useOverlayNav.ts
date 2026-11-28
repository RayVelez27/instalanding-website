import { useLocation, useNavigate, type Location } from "react-router-dom";

/**
 * Closing and paging an item's dialog (or phone sheet). On its own section page
 * (/videos/x over /videos), close goes to the section and paging swaps the slug.
 * As an overlay (`overlay`, opened with `backgroundLocation` from another page,
 * say HOME's hero), close goes back to that page and paging keeps it underneath,
 * the way a landing page's dialog (PromptModal) does.
 */
export const useOverlayNav = (overlay: boolean | undefined, section: string) => {
  const navigate = useNavigate();
  const location = useLocation();
  const background = (location.state as { backgroundLocation?: Location } | null)?.backgroundLocation;

  const close = () => {
    if (!overlay) return navigate(section);
    if (window.history.state?.idx > 0) return navigate(-1);
    navigate(background ? background.pathname + background.search : section, { replace: true });
  };

  const go = (to: string, state?: Record<string, unknown>) =>
    navigate(to, { replace: true, state: overlay ? { ...state, backgroundLocation: background } : state });

  return { close, go };
};
