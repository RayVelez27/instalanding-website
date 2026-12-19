import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams, type Location } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
const Index = lazy(() => import("./pages/Index"));
import Home from "./pages/Home";
const Category = lazy(() => import("./pages/Category"));
const PromptModal = lazy(() => import("@/components/PromptModal"));
const PromptDetail = lazy(() => import("./pages/PromptDetail"));
const About = lazy(() => import("./pages/About"));
const Builders = lazy(() => import("./pages/Builders"));
const Agents = lazy(() => import("./pages/Agents"));
const Contact = lazy(() => import("./pages/Contact"));
const Contribute = lazy(() => import("./pages/Contribute"));
const Sponsor = lazy(() => import("./pages/Sponsor"));
const Pro = lazy(() => import("./pages/Pro"));
const BuilderPage = lazy(() => import("./pages/BuilderPage"));
import { builders } from "@/data/builders";
const ComingSoon = lazy(() => import("./pages/ComingSoon"));
const Systems = lazy(() => import("./pages/Systems"));
const Motion = lazy(() => import("./pages/Motion"));
const Ecomm = lazy(() => import("./pages/Ecomm"));
const Videos = lazy(() => import("./pages/Videos"));
const Products = lazy(() => import("./pages/Products"));
const Games = lazy(() => import("./pages/Games"));
const Components = lazy(() => import("./pages/Components"));
const Avatars = lazy(() => import("./pages/Avatars"));
const Icons = lazy(() => import("./pages/Icons"));
import { useThemeClasses } from "./hooks/useThemeClasses";
const World = lazy(() => import("./pages/World"));
const Login = lazy(() => import("./pages/Login"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const NotFound = lazy(() => import("./pages/NotFound"));
import SiteFooter from "@/components/SiteFooter";
import PhoneTabBar from "@/components/PhoneTabBar";
import ScrollToTop from "@/components/ScrollToTop";

const queryClient = new QueryClient();

/** /hire is part of /contact now; carry the query so ?template and ?tier still preselect */
const HireRedirect = () => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  if (!params.has("tier") && !params.has("template")) params.set("tier", "teardown");
  return <Navigate to={`/contact?${params}`} replace />;
};

/** /movies/:slug from before the rename to VIDEOS */
const MoviesRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/videos/${slug ?? ""}`} replace />;
};

/**
 * Route-aware modal. A tile link carries `backgroundLocation`, so the grid
 * keeps rendering underneath and the prompt opens as a dialog. Arriving at
 * /prompt/:slug directly — a shared link, a refresh, a crawler — has no such
 * state, so the full page renders instead.
 */
const AppRoutes = () => {
  const location = useLocation();
  // The light/dark choice and Agent Mode's twist, on every page
  useThemeClasses();
  const background = (location.state as { backgroundLocation?: Location } | null)?.backgroundLocation;

  return (
    <>
      <ScrollToTop />
      {/* Every page but HOME loads its code on first visit; the bundle up front is the home page */}
      <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
      <Routes location={background ?? location}>
        {/* HOME is the front door to all three layers; the pages feed lives at /pages */}
        <Route path="/" element={<Home />} />
        <Route path="/pages" element={<Index />} />
        {/* Product is a section of its own, so its category lives at /product
            and the generic path redirects rather than serving a duplicate. */}
        <Route path="/category/product" element={<Navigate to="/product" replace />} />
        <Route path="/category/:slug" element={<Category />} />
        <Route path="/about" element={<About />} />
        {/* Design systems: the gallery, and each system's dialog at its own URL. */}
        <Route path="/systems" element={<Systems />} />
        <Route path="/systems/:slug" element={<Systems />} />
        {/* PRODUCT-PARKED: the section is announced but its entries are
            parked, so it serves the same ComingSoon page /systems does.
            Restoring it is one command — see memory/product-parked.md. */}
        <Route
          path="/product"
          element={<ComingSoon title="Product" blurb="Dashboards, consoles and in-app flows — the screens people use after they sign up — as one-shot prompts with a reference build." />}
        />
        {/* Motion studies, and each study's lab at its own URL */}
        <Route path="/motion" element={<Motion />} />
        <Route path="/motion/:slug" element={<Motion />} />
        {/* E-COMM storefront kits, and each kit's dialog at its own URL */}
        <Route path="/ecomm" element={<Ecomm />} />
        <Route path="/ecomm/:slug" element={<Ecomm />} />
        {/* VIDEOS: real-time videos, and each video's dialog at its own URL */}
        <Route path="/videos" element={<Videos />} />
        <Route path="/videos/:slug" element={<Videos />} />
        {/* MOVIES was renamed VIDEOS; old links land on the new URLs (public/_redirects 301s them on Netlify) */}
        <Route path="/movies" element={<Navigate to="/videos" replace />} />
        <Route path="/movies/:slug" element={<MoviesRedirect />} />
        {/* COMPONENTS: single UI components, one HTML file each */}
        <Route path="/components" element={<Components />} />
        <Route path="/components/:slug" element={<Components />} />
        {/* GAMES: playable browser games, one HTML file each */}
        <Route path="/games" element={<Games />} />
        <Route path="/games/:slug" element={<Games />} />
        {/* ICONS: animated icon sets, each icon its own file */}
        <Route path="/icons" element={<Icons />} />
        <Route path="/icons/:slug" element={<Icons />} />
        {/* AVATARS: a character for any project, one HTML file each */}
        <Route path="/avatars" element={<Avatars />} />
        <Route path="/avatars/:slug" element={<Avatars />} />
        {/* PRODUCTS: operable product concepts (not the parked /product category) */}
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<Products />} />
        {/* The library as a walkable factory floor (three.js loads only here) */}
        <Route path="/world" element={<World />} />
        <Route
          path="/stack"
          element={<ComingSoon title="Stack" blurb="Whole app stacks — frontend, backend, auth, payments and deploy — as one-shot prompts with a reference build." />}
        />
        <Route path="/agents" element={<Agents />} />
        <Route path="/contribute" element={<Contribute />} />
        {/* PRO took SPONSOR's place in the menu (Dec 2026): the editor, explained, with the waitlist */}
        <Route path="/pro" element={<Pro />} />
        {/* SPONSOR is out of the menu, not removed: /sponsor still resolves for links already shared */}
        <Route path="/sponsor" element={<Sponsor />} />
        {/* HIRE moved into CONTACT; old links keep their ?template / ?tier */}
        <Route path="/hire" element={<HireRedirect />} />
        <Route path="/contact" element={<Contact />} />
        {/* Out of the menu, not deleted: the builder pages are search landing
            pages and keep their URLs and their sitemap entries. */}
        <Route path="/builders" element={<Builders />} />
        {/* One route per builder, at the search term rather than under /builders/. */}
        {builders.map((b) => (
          <Route key={b.path} path={b.path} element={<BuilderPage builder={b} />} />
        ))}
        <Route path="/prompt/:slug" element={<PromptDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      {/* HOME ends with its own panel that holds the footer (pages/Home.tsx) */}
      {(background ?? location).pathname !== "/" && <SiteFooter />}
      <PhoneTabBar />

      {background && (
        <Suspense fallback={null}>
          <Routes>
            <Route path="/prompt/:slug" element={<PromptModal />} />
            {/* The other kinds open over the page too when asked (HOME's hero): just their dialog */}
            <Route path="/motion/:slug" element={<Motion overlay />} />
            <Route path="/systems/:slug" element={<Systems overlay />} />
            <Route path="/videos/:slug" element={<Videos overlay />} />
            <Route path="/products/:slug" element={<Products overlay />} />
            <Route path="/games/:slug" element={<Games overlay />} />
            <Route path="/components/:slug" element={<Components overlay />} />
            <Route path="/icons/:slug" element={<Icons overlay />} />
            <Route path="/avatars/:slug" element={<Avatars overlay />} />
          </Routes>
        </Suspense>
      )}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
