import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DEFAULT_META = {
  title: "Forger Chat | Real-Time Messaging with Online Status",
  description:
    "Forger is a real-time chat app for direct conversations, with online status, image sharing, and customizable light and dark themes.",
  robots: "index, follow, max-image-preview:large",
};

const ROUTE_META = {
  "/": DEFAULT_META,
  "/login": {
    title: "Sign In | Forger Chat",
    description:
      "Sign in to Forger Chat to message contacts in real time, see online status, and share images.",
    robots: "index, follow, max-image-preview:large",
  },
  "/signup": {
    title: "Create Account | Forger Chat",
    description:
      "Create a free Forger Chat account for real-time direct messaging, image sharing, and customizable themes.",
    robots: "index, follow, max-image-preview:large",
  },
  "/settings": {
    title: "Theme Settings | Forger Chat",
    description:
      "Customize your Forger Chat interface with light, dark, and themed color palettes.",
    robots: "index, follow, max-image-preview:large",
  },
  "/profile": {
    title: "Profile | Forger Chat",
    description: "Manage your Forger Chat profile and avatar.",
    robots: "noindex, nofollow",
  },
};

const NOT_FOUND_META = {
  title: "Page Not Found | Forger Chat",
  description: "The requested page could not be found on Forger Chat.",
  robots: "noindex, nofollow",
};

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

const RouteMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? NOT_FOUND_META;
    const configuredSiteUrl = (import.meta.env.VITE_SITE_URL || "")
      .trim()
      .replace(/\/+$/, "");
    const origin = configuredSiteUrl || window.location.origin;
    const canonicalUrl = `${origin}${pathname}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', {
      name: "description",
      content: meta.description,
    });
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: meta.robots,
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: meta.title,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: meta.description,
    });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonicalUrl,
    });
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: meta.title,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: meta.description,
    });
    upsertCanonical(canonicalUrl);
  }, [pathname]);

  return null;
};

export default RouteMeta;
