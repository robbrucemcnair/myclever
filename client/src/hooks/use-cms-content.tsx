import { useQuery } from "@tanstack/react-query";

interface PageContent {
  id: number;
  pageSlug: string;
  sectionId: string;
  content: Record<string, any>;
  isActive: number;
}

export function useCMSContent(pageSlug: string, sectionId?: string) {
  const endpoint = sectionId 
    ? `/api/pages/${pageSlug}/${sectionId}`
    : `/api/pages/${pageSlug}`;

  const { data, isLoading, error } = useQuery<PageContent | PageContent[]>({
    queryKey: ["/api/pages", pageSlug, sectionId].filter(Boolean),
    staleTime: 0,
    refetchOnMount: true,
  });

  if (sectionId) {
    const section = data as PageContent | undefined;
    return {
      content: section?.content || null,
      isLoading,
      error,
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
  };
}

export function useCMSSection(pageSlug: string, sectionId: string) {
  return useCMSContent(pageSlug, sectionId);
}
