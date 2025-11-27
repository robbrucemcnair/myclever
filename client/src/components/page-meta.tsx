import { useEffect } from "react";

interface PageMetaProps {
  title: string;
  description: string;
  path?: string;
}

export function PageMeta({ title, description, path }: PageMetaProps) {
  useEffect(() => {
    const fullTitle = title.includes("GoalPilot") ? title : `${title} | GoalPilot`;
    document.title = fullTitle;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", description);
    }

    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute("content", fullTitle);
    }

    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) {
      ogDescription.setAttribute("content", description);
    }

    if (path) {
      const baseUrl = typeof window !== 'undefined' 
        ? window.location.origin 
        : 'https://goalpilot.app';
      
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", `${baseUrl}${path}`);

      let ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) {
        ogUrl.setAttribute("content", `${baseUrl}${path}`);
      }
    }

    return () => {
      document.title = "GoalPilot - Hit Your Targets, Every Time";
    };
  }, [title, description, path]);

  return null;
}
