import { useEffect } from "react";

interface PageMetaProps {
  title: string;
  description: string;
  path?: string;
  keywords?: string;
  type?: "website" | "article";
  articleData?: {
    author?: string;
    publishedTime?: string;
    modifiedTime?: string;
    section?: string;
    tags?: string[];
  };
}

export function PageMeta({ title, description, path, keywords, type = "website", articleData }: PageMetaProps) {
  useEffect(() => {
    const fullTitle = title.includes("GoalPilot") ? title : `${title} | GoalPilot`;
    document.title = fullTitle;

    const baseUrl = typeof window !== 'undefined' 
      ? window.location.origin 
      : 'https://goalpilot.app';

    const updateMeta = (selector: string, attribute: string, value: string) => {
      let element = document.querySelector(selector);
      if (element) {
        element.setAttribute(attribute, value);
      }
    };

    const createOrUpdateMeta = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    updateMeta('meta[name="description"]', "content", description);
    updateMeta('meta[name="title"]', "content", fullTitle);
    updateMeta('meta[property="og:title"]', "content", fullTitle);
    updateMeta('meta[property="og:description"]', "content", description);
    updateMeta('meta[property="og:type"]', "content", type);
    updateMeta('meta[property="twitter:title"]', "content", fullTitle);
    updateMeta('meta[property="twitter:description"]', "content", description);

    if (keywords) {
      updateMeta('meta[name="keywords"]', "content", keywords);
    }

    if (path) {
      const fullUrl = `${baseUrl}${path}`;
      
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", fullUrl);

      updateMeta('meta[property="og:url"]', "content", fullUrl);
      updateMeta('meta[property="twitter:url"]', "content", fullUrl);
    }

    if (type === "article" && articleData) {
      if (articleData.author) {
        createOrUpdateMeta("article:author", articleData.author, true);
      }
      if (articleData.publishedTime) {
        createOrUpdateMeta("article:published_time", articleData.publishedTime, true);
      }
      if (articleData.modifiedTime) {
        createOrUpdateMeta("article:modified_time", articleData.modifiedTime, true);
      }
      if (articleData.section) {
        createOrUpdateMeta("article:section", articleData.section, true);
      }
      if (articleData.tags) {
        articleData.tags.forEach(tag => {
          createOrUpdateMeta("article:tag", tag, true);
        });
      }
    }

    return () => {
      document.title = "AI Goal Setting Software | Hit Your Business Targets | GoalPilot";
    };
  }, [title, description, path, keywords, type, articleData]);

  return null;
}
