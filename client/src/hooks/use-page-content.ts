import { useQuery } from "@tanstack/react-query";

interface PageContent {
  id: number;
  pageSlug: string;
  sectionId: string;
  content: Record<string, any>;
  isActive: number;
  createdAt: string;
  updatedAt: string;
}

export function usePageContent(pageSlug: string) {
  const { data: pageContents, isLoading } = useQuery<PageContent[]>({
    queryKey: ["/api/pages", pageSlug],
    staleTime: 60000,
  });

  const getSection = <T extends Record<string, any>>(
    sectionId: string,
    defaults: T
  ): T => {
    const section = pageContents?.find(
      (p) => p.sectionId === sectionId
    );
    if (section?.content) {
      return { ...defaults, ...section.content } as T;
    }
    return defaults;
  };

  const hasCustomContent = (sectionId: string): boolean => {
    return !!pageContents?.find((p) => p.sectionId === sectionId);
  };

  return {
    isLoading,
    getSection,
    hasCustomContent,
    pageContents,
  };
}

export function useAllPageContent() {
  const { data: pageContents, isLoading } = useQuery<PageContent[]>({
    queryKey: ["/api/pages"],
    staleTime: 60000,
  });

  const getSection = <T extends Record<string, any>>(
    pageSlug: string,
    sectionId: string,
    defaults: T
  ): T => {
    const section = pageContents?.find(
      (p) => p.pageSlug === pageSlug && p.sectionId === sectionId
    );
    if (section?.content) {
      return { ...defaults, ...section.content } as T;
    }
    return defaults;
  };

  return {
    isLoading,
    getSection,
    pageContents,
  };
}
