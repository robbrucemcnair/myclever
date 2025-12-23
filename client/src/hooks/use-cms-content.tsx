import { useQuery } from "@tanstack/react-query";

interface PageContent {
  id: number;
  pageSlug: string;
  sectionId: string;
  country: string | null;
  content: Record<string, any>;
  isActive: number;
}

function detectUserCountry(): string | null {
  if (typeof window === "undefined") return null;
  
  const hostname = window.location.hostname;
  
  if (hostname.endsWith(".co.uk") || hostname.includes(".uk.")) {
    return "GB";
  }
  if (hostname.endsWith(".ca") || hostname.includes(".ca.")) {
    return "CA";
  }
  if (hostname.endsWith(".com") || hostname.endsWith(".us")) {
    return "US";
  }
  
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone.startsWith("Europe/London") || timezone.startsWith("Europe/Belfast")) {
      return "GB";
    }
    if (timezone.startsWith("America/Toronto") || timezone.startsWith("America/Vancouver") || 
        timezone.startsWith("America/Montreal") || timezone.startsWith("America/Edmonton")) {
      return "CA";
    }
    if (timezone.startsWith("America/")) {
      return "US";
    }
  } catch {}
  
  return "US";
}

export function useCMSContent(pageSlug: string, sectionId?: string, country?: string | null) {
  const detectedCountry = country !== undefined ? country : detectUserCountry();
  
  let endpoint = sectionId 
    ? `/api/pages/${pageSlug}/${sectionId}`
    : `/api/pages/${pageSlug}`;
  
  if (detectedCountry) {
    endpoint += `?country=${detectedCountry}`;
  }

  const { data, isLoading, error } = useQuery<PageContent | PageContent[]>({
    queryKey: ["cms-content", pageSlug, sectionId, detectedCountry].filter(Boolean),
    queryFn: async () => {
      const res = await fetch(endpoint, { credentials: "include" });
      if (!res.ok) {
        if (res.status === 404) return sectionId ? null : [];
        throw new Error(`Failed to fetch CMS content: ${res.statusText}`);
      }
      return res.json();
    },
    staleTime: 0,
    refetchOnMount: true,
  });

  if (sectionId) {
    const section = data as PageContent | undefined;
    return {
      content: section?.content || null,
      isLoading,
      error,
      country: detectedCountry,
    };
  }

  const sections = data as PageContent[] | undefined;
  const contentMap: Record<string, Record<string, any>> = {};
  
  if (sections) {
    sections.forEach((section) => {
      contentMap[section.sectionId] = section.content;
    });
  }

  return {
    content: contentMap,
    isLoading,
    error,
    country: detectedCountry,
  };
}

export function useCMSSection(pageSlug: string, sectionId: string, country?: string | null) {
  return useCMSContent(pageSlug, sectionId, country);
}

export function useUserCountry() {
  return detectUserCountry();
}
