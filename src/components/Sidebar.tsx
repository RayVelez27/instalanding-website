import { useEffect, useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import { Link, useLocation } from "react-router-dom";
import { builders } from "@/data/builders";
import { Box, Clapperboard, Component, Gamepad2, Layers, LayoutGrid, Menu, Search, Shapes, Smile, Sparkles, X, type LucideIcon } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import SignupField from "@/components/SignupField";
import { GithubIconLink } from "@/components/GithubButton";
import ThemeToggle from "@/components/ThemeToggle";
import LibrarySearch from "@/components/LibrarySearch";
import {
  AVATAR_ITEMS, EVERYTHING, GAME_ITEMS, ICON_ITEMS, MOTION_ITEMS, PAGE_ITEMS, PRODUCT_ITEMS, SYSTEM_ITEMS, VIDEO_ITEMS,
} from "@/lib/libraryItems";
import { track } from "@/lib/track";
import { components } from "@/data/components";

/**
 * The menu is no longer one entry per category. PAGES is the whole library
 * and always will be; SYSTEMS holds the design systems; MOTION is announced
 * but empty (PRODUCT and STACK are parked out of the menu). The
 * category routes still resolve — the detail page links to them — they are
 * just not in the menu any more.
 */
const NAV_LINKS: { to: string; label: string; soon?: boolean; isNew?: boolean }[] = [
  { to: "/", label: "HOME" },
  { to: "/pages", label: "PAGES" },
  { to: "/systems", label: "SYSTEMS" },
  { to: "/motion", label: "MOTION" },
  // COMPONENTS is the only tab with the NEW badge
  { to: "/components", label: "COMPONENTS", isNew: true },
  { to: "/videos", label: "VIDEOS" },
  { to: "/games", label: "GAMES" },
  { to: "/products", label: "PRODUCTS" },
  { to: "/icons", label: "ICONS" },
  // AVATARS is hidden, not removed: /avatars and /avatars/:slug still resolve. Restore this line to bring it back.
  // { to: "/avatars", label: "AVATARS" },
  // E-COMM is hidden, not removed: /ecomm and /ecomm/:slug still resolve. Restore this line to bring it back.
  // { to: "/ecomm", label: "E-COMM", isNew: true },
  // WORLD is hidden, not removed: /world still resolves. Restore this line to bring it back.
  // { to: "/world", label: "WORLD" },
  // PRODUCT and STACK are out of the menu, not removed: /product and /stack
  // still serve their ComingSoon pages, so nothing shared breaks.
  // { to: "/product", label: "PRODUCT", soon: true }, // PRODUCT-PARKED
  // { to: "/stack", label: "STACK", soon: true },
  { to: "/about", label: "ABOUT" },
  // CONTRIBUTE is hidden, not removed: /contribute still resolves and is in
  // the sitemap. Restore this line to bring it back.
  // { to: "/contribute", label: "CONTRIBUTE" },
  // HIRE lives inside CONTACT now (/hire redirects there); CONTACT stays last.
  // PRO took SPONSOR's place. /sponsor still resolves; restore this line to bring it back.
  // { to: "/sponsor", label: "SPONSOR" },
  { to: "/pro", label: "PRO", soon: true },
  { to: "/contact", label: "CONTACT" },
  // AGENTS is hidden, not removed: /agents still resolves and is in the
  // sitemap, and the agent endpoints point at it. Restore to bring it back.
  // { to: "/agents", label: "AGENTS" },
  // BUILDERS is hidden, not removed: /builders and the per-builder pages still
  // resolve (they are search landing pages). Restore this line to bring it back.
  // { to: "/builders", label: "BUILDERS" },
];

/** Solid brand marks on lucide's 24-unit grid: lucide has no X logo, and its
    LinkedIn icon is an outline that sits badly beside a solid X. */
const XLogo = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInLogo = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

/**
 * The phone and tablet menu shows the library sections as colour tiles, each in
 * its section banner's colours (the .route-banner--<tone> variables) with an
 * icon and a count; every other link in NAV_LINKS becomes a chip under them.
 * A section is a tile only while it is in NAV_LINKS, so hiding one there hides
 * its tile too.
 */
const TILES: Record<string, { tone: string; Icon: LucideIcon; count: number }> = {
  "/pages": { tone: "pages", Icon: LayoutGrid, count: PAGE_ITEMS.length },
  "/systems": { tone: "systems", Icon: Layers, count: SYSTEM_ITEMS.length },
  "/motion": { tone: "motion", Icon: Sparkles, count: MOTION_ITEMS.length },
  "/components": { tone: "components", Icon: Component, count: components.length },
  "/videos": { tone: "videos", Icon: Clapperboard, count: VIDEO_ITEMS.length },
  "/games": { tone: "games", Icon: Gamepad2, count: GAME_ITEMS.length },
  "/products": { tone: "products", Icon: Box, count: PRODUCT_ITEMS.length },
  "/icons": { tone: "icons", Icon: Shapes, count: ICON_ITEMS.length },
  "/avatars": { tone: "avatars", Icon: Smile, count: AVATAR_ITEMS.length },
};
const MENU_TILES = NAV_LINKS.filter((l) => TILES[l.to]);
const MENU_CHIPS = NAV_LINKS.filter((l) => !TILES[l.to]);
const MENU_TOTAL = MENU_TILES.reduce((n, l) => n + TILES[l.to].count, 0);

const SOCIALS = [
  { href: "https://x.com/pascowebdesigns", label: "Ray on X", Icon: XLogo },
  { href: "https://www.linkedin.com/in/raymond-velez-96aa4a172/", label: "Ray on LinkedIn", Icon: LinkedInLogo },
];

const Socials = ({ size, className }: { size: number; className: string }) => (
  <div className={className}>
    {SOCIALS.map(({ href, label, Icon }) => (
      <a key={href} href={href} target="_blank" rel="noreferrer me" aria-label={label} title={label} className="sidebar-social-link">
        <Icon size={size} />
      </a>
    ))}
  </div>
);

const BrandMark = () => (
  <Link to="/" className="brand-mark" aria-label="InstaLanding.ai home">
    <BrandLogo className="brand-mark-logo" />
  </Link>
);

const Sidebar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const isMobile = useIsMobile();

  // The tab bar's More and the phone home's Search open these from outside
  useEffect(() => {
    const menu = () => setMobileMenuOpen(true);
    const search = () => setSearchOpen(true);
    window.addEventListener("il:open-menu", menu);
    window.addEventListener("il:open-search", search);
    return () => {
      window.removeEventListener("il:open-menu", menu);
      window.removeEventListener("il:open-search", search);
    };
  }, []);

  // The phone search panel closes on navigation and on Escape
  useEffect(() => {
    setSearchOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    if (!searchOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  // BUILDERS stays lit on the individual builder pages too, since those live
  // at the search term (/lovable-prompts) rather than under /builders/.
  const isActive = (to: string) => {
    if (to === "/") return location.pathname === "/";
    if (to === "/builders")
      return (
        location.pathname === "/builders" ||
        builders.some((b) => b.path === location.pathname)
      );
    if (to === "/systems") return location.pathname === to || location.pathname.startsWith("/systems/");
    if (to === "/motion") return location.pathname === to || location.pathname.startsWith("/motion/");
    if (to === "/products") return location.pathname === to || location.pathname.startsWith("/products/");
    if (to === "/components") return location.pathname === to || location.pathname.startsWith("/components/");
    if (to === "/games") return location.pathname === to || location.pathname.startsWith("/games/");
    if (to === "/videos") return location.pathname === to || location.pathname.startsWith("/videos/");
    if (to === "/icons") return location.pathname === to || location.pathname.startsWith("/icons/");
    if (to === "/avatars") return location.pathname === to || location.pathname.startsWith("/avatars/");
    if (to === "/ecomm") return location.pathname === to || location.pathname.startsWith("/ecomm/");
    return location.pathname === to;
  };

  const handleNavClick = () => {
    if (isMobile) setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <BrandMark />
          </div>
          {/* Desktop nav links */}
          <ul className="sidebar-nav sidebar-nav--desktop">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={isActive(link.to) ? "sidebar-nav-active" : undefined}
                  onClick={link.to === "/contact" ? () => track("contact_click", { from: "nav" }) : undefined}
                >
                  {link.label}
                  {link.soon && <span className="sidebar-nav-soon">SOON</span>}
                  {link.isNew && <span className="sidebar-nav-new">NEW</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop bottom */}
        <div className="sidebar-bottom sidebar-bottom--desktop">
          <Socials size={13} className="sidebar-socials" />
          <SignupField />
        </div>

        {/* Phones: one row of icons on the right: search, GitHub, the menu */}
        <div className="sidebar-phone-icons">
          <button
            type="button"
            className="sidebar-icon-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="Search pages, motion and design systems"
            aria-expanded={searchOpen}
            aria-controls="phone-search"
          >
            <Search size={20} />
          </button>
          <GithubIconLink className="sidebar-icon-btn sidebar-icon-btn--gh" />
          <ThemeToggle className="sidebar-icon-btn sidebar-icon-btn--theme" />
          <button
            type="button"
            className="sidebar-hamburger"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen(true);
            }}
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        </div>

        {searchOpen && (
          <div className="phone-search" id="phone-search" role="dialog" aria-modal="true" aria-label="Search the library">
            <button type="button" className="phone-search-backdrop" aria-label="Close search" tabIndex={-1} onClick={() => setSearchOpen(false)} />
            <div className="phone-search-sheet">
              <div className="phone-search-head">
                <span>SEARCH</span>
                <button type="button" className="sidebar-icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
                  <X size={20} />
                </button>
              </div>
              <LibrarySearch items={EVERYTHING} autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          </div>
        )}
      </nav>

      {/* Phones and tablets: the menu. Library tiles, the other pages as chips, a short footer */}
      {mobileMenuOpen && (
        <div className="mobile-overlay" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mmenu-top">
            <BrandMark />
            <button className="mobile-overlay-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
              <X size={26} />
            </button>
          </div>
          <button
            type="button"
            className="mmenu-search"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
          >
            <Search size={17} aria-hidden="true" />
            <span>Search the library…</span>
          </button>
          <div className="mmenu-label" aria-hidden="true">
            <span>LIBRARY</span>
            <span>{MENU_TOTAL} ITEMS</span>
          </div>
          <ul className={`mmenu-tiles${MENU_TILES.length % 2 ? " is-odd" : ""}`}>
            {MENU_TILES.map((link) => {
              const { tone, Icon, count } = TILES[link.to];
              const on = isActive(link.to);
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={handleNavClick}
                    className={`mmenu-tile route-banner--${tone}${on ? " is-active" : ""}`}
                    aria-current={on ? "page" : undefined}
                    aria-label={`${link.label}, ${count} ${count === 1 ? "item" : "items"}${link.isNew ? ", new" : ""}`}
                  >
                    <span className="mmenu-tile-meta">
                      <span>
                        {String(count).padStart(2, "0")}
                        {link.isNew && <em> · NEW</em>}
                        {link.soon && <em> · SOON</em>}
                      </span>
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <b>{link.label}</b>
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="mmenu-chips">
            {MENU_CHIPS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => {
                    if (link.to === "/contact") track("contact_click", { from: "menu" });
                    handleNavClick();
                  }}
                  className={isActive(link.to) ? "is-active" : undefined}
                  aria-current={isActive(link.to) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mobile-overlay-bottom">
            <div className="mmenu-foot">
              <Socials size={18} className="sidebar-socials sidebar-socials--overlay" />
            </div>
            <SignupField variant="overlay" />
          </div>
        </div>
      )}

    </>
  );
};

export default Sidebar;
