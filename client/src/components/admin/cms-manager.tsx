import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Upload } from "lucide-react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Globe, 
  FileText, 
  Settings, 
  Search,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutTemplate
} from "lucide-react";

interface CmsPage {
  id: number;
  slug: string;
  internalName: string;
  pageType: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CmsPageSeo {
  id: number;
  pageId: number;
  title: string;
  metaDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  noindex: number;
}

interface CmsSection {
  id: number;
  pageId: number;
  sectionType: string;
  position: number;
  isEnabled: number;
  settings: Record<string, any>;
  blocks?: CmsBlock[];
}

interface CmsBlock {
  id: number;
  sectionId: number;
  blockType: string;
  position: number;
  content: Record<string, any>;
}

interface CmsMedia {
  id: number;
  filename: string;
  url: string;
  altText: string | null;
  mimeType: string | null;
  fileSize: number | null;
  width: number | null;
  height: number | null;
  createdAt: string;
}

const PAGE_TYPES = [
  { value: "standard", label: "Standard Page" },
  { value: "landing", label: "Landing Page" },
  { value: "legal", label: "Legal Page" },
  { value: "blog_list", label: "Blog Listing" },
];

const SECTION_TYPES = [
  { value: "hero", label: "Hero Section" },
  { value: "features", label: "Features Grid" },
  { value: "testimonials", label: "Testimonials" },
  { value: "cta", label: "Call to Action" },
  { value: "content", label: "Content Block" },
  { value: "faq", label: "FAQ Section" },
  { value: "pricing", label: "Pricing Table" },
  { value: "gallery", label: "Image Gallery" },
];

const BLOCK_TYPES = [
  { value: "heading", label: "Heading" },
  { value: "paragraph", label: "Paragraph" },
  { value: "image", label: "Image" },
  { value: "button", label: "Button" },
  { value: "list", label: "List" },
  { value: "quote", label: "Quote" },
];

export function CmsManager() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("pages");
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Dialogs
  const [isPageDialogOpen, setIsPageDialogOpen] = useState(false);
  const [isSeoDialogOpen, setIsSeoDialogOpen] = useState(false);
  const [isSectionDialogOpen, setIsSectionDialogOpen] = useState(false);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  
  // Form state
  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [pageForm, setPageForm] = useState({ slug: "", internalName: "", pageType: "standard", status: "draft" });
  const [seoForm, setSeoForm] = useState<Partial<CmsPageSeo>>({});
  const [sectionForm, setSectionForm] = useState({ sectionType: "content", position: 0, isEnabled: 1, settings: {} });
  const [editingSection, setEditingSection] = useState<CmsSection | null>(null);
  const [blockForm, setBlockForm] = useState<{ blockType: string; position: number; content: Record<string, any> }>({ blockType: "paragraph", position: 0, content: {} });
  const [editingBlock, setEditingBlock] = useState<CmsBlock | null>(null);
  const [editingSectionForBlock, setEditingSectionForBlock] = useState<number | null>(null);

  // Queries
  const { data: pages, isLoading: pagesLoading } = useQuery<CmsPage[]>({
    queryKey: ["/api/admin/cms/pages"],
  });

  const { data: selectedPage, isLoading: pageLoading } = useQuery<CmsPage & { seo?: CmsPageSeo; sections?: CmsSection[] }>({
    queryKey: ["/api/admin/cms/pages", selectedPageId],
    enabled: !!selectedPageId,
  });

  const { data: media } = useQuery<CmsMedia[]>({
    queryKey: ["/api/admin/cms/media"],
  });

  // Mutations
  const createPageMutation = useMutation({
    mutationFn: (data: typeof pageForm) => apiRequest("POST", "/api/admin/cms/pages", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages"] });
      setIsPageDialogOpen(false);
      setPageForm({ slug: "", internalName: "", pageType: "standard", status: "draft" });
      toast({ title: "Page created", description: "The page has been created successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updatePageMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CmsPage> }) => 
      apiRequest("PATCH", `/api/admin/cms/pages/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages"] });
      setIsPageDialogOpen(false);
      setEditingPage(null);
      toast({ title: "Page updated", description: "The page has been updated successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deletePageMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/cms/pages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages"] });
      if (selectedPageId) setSelectedPageId(null);
      toast({ title: "Page deleted", description: "The page has been deleted." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateSeoMutation = useMutation({
    mutationFn: ({ pageId, data }: { pageId: number; data: Partial<CmsPageSeo> }) =>
      apiRequest("PATCH", `/api/admin/cms/pages/${pageId}/seo`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      setIsSeoDialogOpen(false);
      toast({ title: "SEO updated", description: "SEO settings have been saved." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createSectionMutation = useMutation({
    mutationFn: (data: { pageId: number } & typeof sectionForm) =>
      apiRequest("POST", "/api/admin/cms/sections", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      setIsSectionDialogOpen(false);
      setSectionForm({ sectionType: "content", position: 0, isEnabled: 1, settings: {} });
      toast({ title: "Section added", description: "The section has been added." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CmsSection> }) =>
      apiRequest("PATCH", `/api/admin/cms/sections/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      setIsSectionDialogOpen(false);
      setEditingSection(null);
      toast({ title: "Section updated", description: "The section has been updated." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/cms/sections/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      toast({ title: "Section deleted", description: "The section has been removed." });
    },
  });

  const createBlockMutation = useMutation({
    mutationFn: (data: { sectionId: number } & typeof blockForm) =>
      apiRequest("POST", "/api/admin/cms/blocks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      setIsBlockDialogOpen(false);
      setBlockForm({ blockType: "paragraph", position: 0, content: {} });
      toast({ title: "Block added", description: "The content block has been added." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateBlockMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CmsBlock> }) =>
      apiRequest("PATCH", `/api/admin/cms/blocks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      setIsBlockDialogOpen(false);
      setEditingBlock(null);
      toast({ title: "Block updated", description: "The content block has been updated." });
    },
  });

  const deleteBlockMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/cms/blocks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/pages", selectedPageId] });
      toast({ title: "Block deleted", description: "The content block has been removed." });
    },
  });

  const createMediaMutation = useMutation({
    mutationFn: (data: { filename: string; url: string; mimeType?: string; fileSize?: number }) =>
      apiRequest("POST", "/api/admin/cms/media", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/cms/media"] });
      toast({ title: "Media uploaded", description: "The file has been added to your media library." });
    },
    onError: (error: any) => {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    },
  });

  const [isUploading, setIsUploading] = useState(false);
  const uploadedPaths = new Map<string, string>();

  const handleUploadComplete = async (result: any) => {
    if (result.successful && result.successful.length > 0) {
      for (const file of result.successful) {
        const objectPath = uploadedPaths.get(file.id) || `/objects/uploads/${file.id}`;
        const fullUrl = `${window.location.origin}${objectPath}`;
        try {
          await createMediaMutation.mutateAsync({
            filename: file.name,
            url: fullUrl,
            mimeType: file.type,
            fileSize: file.size,
          });
        } catch (error: any) {
          toast({ title: "Failed to save", description: error.message || "Could not save file to library", variant: "destructive" });
        }
      }
      uploadedPaths.clear();
    }
    setIsUploading(false);
  };

  const getUploadParameters = async (file: any) => {
    setIsUploading(true);
    try {
      const res = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
        }),
      });
      if (!res.ok) {
        throw new Error("Failed to get upload URL");
      }
      const { uploadURL, objectPath } = await res.json();
      uploadedPaths.set(file.id, objectPath);
      return {
        method: "PUT" as const,
        url: uploadURL,
        headers: { "Content-Type": file.type },
      };
    } catch (error: any) {
      setIsUploading(false);
      toast({ title: "Upload failed", description: error.message || "Could not prepare upload", variant: "destructive" });
      throw error;
    }
  };

  const filteredPages = pages?.filter(page => 
    page.internalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    page.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openEditPage = (page: CmsPage) => {
    setEditingPage(page);
    setPageForm({
      slug: page.slug,
      internalName: page.internalName,
      pageType: page.pageType,
      status: page.status,
    });
    setIsPageDialogOpen(true);
  };

  const openSeoDialog = () => {
    if (selectedPage?.seo) {
      setSeoForm(selectedPage.seo);
    } else {
      setSeoForm({ title: selectedPage?.internalName || "" });
    }
    setIsSeoDialogOpen(true);
  };

  const openEditSection = (section: CmsSection) => {
    setEditingSection(section);
    setSectionForm({
      sectionType: section.sectionType,
      position: section.position,
      isEnabled: section.isEnabled,
      settings: section.settings,
    });
    setIsSectionDialogOpen(true);
  };

  const openAddBlock = (sectionId: number) => {
    setEditingSectionForBlock(sectionId);
    setEditingBlock(null);
    setBlockForm({ blockType: "paragraph", position: 0, content: {} });
    setIsBlockDialogOpen(true);
  };

  const openEditBlock = (block: CmsBlock) => {
    setEditingBlock(block);
    setEditingSectionForBlock(block.sectionId);
    setBlockForm({
      blockType: block.blockType,
      position: block.position,
      content: block.content,
    });
    setIsBlockDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <LayoutTemplate className="h-6 w-6 text-primary" />
            Content Management System
          </h2>
          <p className="text-muted-foreground">Manage pages, sections, SEO, and media</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-grid">
          <TabsTrigger value="pages" className="gap-2">
            <FileText className="h-4 w-4" />
            Pages
          </TabsTrigger>
          <TabsTrigger value="structure" className="gap-2" disabled={!selectedPageId}>
            <Layers className="h-4 w-4" />
            Structure
          </TabsTrigger>
          <TabsTrigger value="media" className="gap-2">
            <ImageIcon className="h-4 w-4" />
            Media
          </TabsTrigger>
        </TabsList>

        {/* Pages Tab */}
        <TabsContent value="pages" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-cms-pages"
              />
            </div>
            <Button onClick={() => { setEditingPage(null); setPageForm({ slug: "", internalName: "", pageType: "standard", status: "draft" }); setIsPageDialogOpen(true); }} data-testid="button-add-cms-page">
              <Plus className="h-4 w-4 mr-2" />
              Add Page
            </Button>
          </div>

          {pagesLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading pages...</div>
          ) : (
            <div className="grid gap-4">
              {filteredPages?.map(page => (
                <Card key={page.id} className={`p-4 cursor-pointer transition-colors hover-elevate ${selectedPageId === page.id ? 'ring-2 ring-primary' : ''}`} onClick={() => { setSelectedPageId(page.id); setActiveTab("structure"); }} data-testid={`card-cms-page-${page.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{page.internalName}</h3>
                        <Badge variant={page.status === "published" ? "default" : "secondary"}>
                          {page.status}
                        </Badge>
                        <Badge variant="outline">{PAGE_TYPES.find(t => t.value === page.pageType)?.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{page.slug}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); openEditPage(page); }} data-testid={`button-edit-cms-page-${page.id}`}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); if (confirm(`Delete "${page.internalName}"?`)) deletePageMutation.mutate(page.id); }} data-testid={`button-delete-cms-page-${page.id}`}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
              {(!filteredPages || filteredPages.length === 0) && (
                <div className="text-center py-8 text-muted-foreground">
                  {searchQuery ? "No pages match your search" : "No pages yet. Create your first page."}
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* Structure Tab */}
        <TabsContent value="structure" className="space-y-4">
          {selectedPage ? (
            <>
              <Card className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPage.internalName}</h3>
                    <p className="text-sm text-muted-foreground">{selectedPage.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={openSeoDialog} data-testid="button-edit-seo">
                      <Settings className="h-4 w-4 mr-2" />
                      SEO Settings
                    </Button>
                    <Button variant={selectedPage.status === "published" ? "outline" : "default"} onClick={() => updatePageMutation.mutate({ id: selectedPage.id, data: { status: selectedPage.status === "published" ? "draft" : "published" } })} data-testid="button-toggle-publish">
                      {selectedPage.status === "published" ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                      {selectedPage.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                  </div>
                </div>

                {selectedPage.seo && (
                  <div className="bg-muted/50 rounded-lg p-3 text-sm">
                    <p className="font-medium mb-1">SEO Preview:</p>
                    <p className="text-primary font-medium">{selectedPage.seo.title || selectedPage.internalName}</p>
                    <p className="text-muted-foreground text-xs">{selectedPage.seo.metaDescription || "No meta description set"}</p>
                  </div>
                )}
              </Card>

              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Sections</h4>
                <Button size="sm" onClick={() => { setEditingSection(null); setSectionForm({ sectionType: "content", position: (selectedPage.sections?.length || 0), isEnabled: 1, settings: {} }); setIsSectionDialogOpen(true); }} data-testid="button-add-section">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Section
                </Button>
              </div>

              {selectedPage.sections?.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                  No sections yet. Add your first section to build the page.
                </div>
              )}

              <div className="space-y-4">
                {selectedPage.sections?.map((section, index) => (
                  <Card key={section.id} className={`p-4 ${section.isEnabled === 0 ? 'opacity-50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center gap-1 text-muted-foreground">
                        <GripVertical className="h-5 w-5 cursor-move" />
                        <span className="text-xs font-mono">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <h5 className="font-medium">{SECTION_TYPES.find(t => t.value === section.sectionType)?.label || section.sectionType}</h5>
                            {section.isEnabled === 0 && <Badge variant="secondary">Disabled</Badge>}
                          </div>
                          <div className="flex items-center gap-1">
                            <Button size="icon" variant="ghost" onClick={() => openEditSection(section)} data-testid={`button-edit-section-${section.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => { if (confirm("Delete this section?")) deleteSectionMutation.mutate(section.id); }} data-testid={`button-delete-section-${section.id}`}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>

                        {/* Blocks within section */}
                        <div className="pl-4 border-l-2 border-muted space-y-2">
                          {section.blocks?.map(block => (
                            <div key={block.id} className="flex items-center justify-between bg-muted/30 rounded p-2">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{BLOCK_TYPES.find(t => t.value === block.blockType)?.label || block.blockType}</Badge>
                                <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                                  {block.content?.text || block.content?.title || block.content?.src || "..."}
                                </span>
                              </div>
                              <div className="flex gap-1">
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openEditBlock(block)}>
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { if (confirm("Delete this block?")) deleteBlockMutation.mutate(block.id); }}>
                                  <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          ))}
                          <Button size="sm" variant="outline" className="w-full" onClick={() => openAddBlock(section.id)} data-testid={`button-add-block-${section.id}`}>
                            <Plus className="h-3 w-3 mr-1" />
                            Add Block
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              Select a page from the Pages tab to edit its structure
            </div>
          )}
        </TabsContent>

        {/* Media Tab */}
        <TabsContent value="media" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-muted-foreground">Media library for images and files</p>
            <ObjectUploader
              maxNumberOfFiles={10}
              maxFileSize={10485760}
              onGetUploadParameters={getUploadParameters}
              onComplete={handleUploadComplete}
              disabled={isUploading || createMediaMutation.isPending}
            >
              <Upload className="h-4 w-4 mr-2" />
              {isUploading || createMediaMutation.isPending ? "Uploading..." : "Upload Media"}
            </ObjectUploader>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {media?.map(item => (
              <Card key={item.id} className="p-2 overflow-hidden">
                <div className="aspect-square bg-muted rounded flex items-center justify-center mb-2">
                  {item.mimeType?.startsWith("image/") ? (
                    <img src={item.url} alt={item.altText || item.filename} className="w-full h-full object-cover rounded" />
                  ) : (
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <p className="text-xs truncate">{item.filename}</p>
              </Card>
            ))}
            {(!media || media.length === 0) && (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No media files yet
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Page Dialog */}
      <Dialog open={isPageDialogOpen} onOpenChange={setIsPageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPage ? "Edit Page" : "Create Page"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="internalName">Page Name</Label>
              <Input id="internalName" value={pageForm.internalName} onChange={(e) => setPageForm(p => ({ ...p, internalName: e.target.value }))} placeholder="e.g. About Us" data-testid="input-page-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">URL Slug</Label>
              <Input id="slug" value={pageForm.slug} onChange={(e) => setPageForm(p => ({ ...p, slug: e.target.value }))} placeholder="e.g. /about-us" data-testid="input-page-slug" />
              <p className="text-xs text-muted-foreground">Include leading slash. Use "/" for homepage.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pageType">Page Type</Label>
              <Select value={pageForm.pageType} onValueChange={(v) => setPageForm(p => ({ ...p, pageType: v }))}>
                <SelectTrigger data-testid="select-page-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={pageForm.status} onValueChange={(v) => setPageForm(p => ({ ...p, status: v }))}>
                <SelectTrigger data-testid="select-page-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsPageDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => editingPage ? updatePageMutation.mutate({ id: editingPage.id, data: pageForm }) : createPageMutation.mutate(pageForm)} disabled={createPageMutation.isPending || updatePageMutation.isPending} data-testid="button-save-page">
                {editingPage ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* SEO Dialog */}
      <Dialog open={isSeoDialogOpen} onOpenChange={setIsSeoDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>SEO Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
            <div className="space-y-2">
              <Label htmlFor="seoTitle">Title Tag</Label>
              <Input id="seoTitle" value={seoForm.title || ""} onChange={(e) => setSeoForm(s => ({ ...s, title: e.target.value }))} placeholder="Page Title | myclever AI" data-testid="input-seo-title" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaDescription">Meta Description</Label>
              <Textarea id="metaDescription" value={seoForm.metaDescription || ""} onChange={(e) => setSeoForm(s => ({ ...s, metaDescription: e.target.value }))} placeholder="Brief description for search results..." rows={3} data-testid="input-seo-description" />
              <p className="text-xs text-muted-foreground">{(seoForm.metaDescription || "").length}/160 characters</p>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="canonicalUrl">Canonical URL (optional)</Label>
              <Input id="canonicalUrl" value={seoForm.canonicalUrl || ""} onChange={(e) => setSeoForm(s => ({ ...s, canonicalUrl: e.target.value }))} placeholder="https://..." data-testid="input-seo-canonical" />
            </div>
            <Separator />
            <h4 className="font-medium">Open Graph (Social Sharing)</h4>
            <div className="space-y-2">
              <Label htmlFor="ogTitle">OG Title</Label>
              <Input id="ogTitle" value={seoForm.ogTitle || ""} onChange={(e) => setSeoForm(s => ({ ...s, ogTitle: e.target.value }))} placeholder="Title for social sharing" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ogDescription">OG Description</Label>
              <Textarea id="ogDescription" value={seoForm.ogDescription || ""} onChange={(e) => setSeoForm(s => ({ ...s, ogDescription: e.target.value }))} rows={2} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ogImage">OG Image URL</Label>
              <Input id="ogImage" value={seoForm.ogImage || ""} onChange={(e) => setSeoForm(s => ({ ...s, ogImage: e.target.value }))} placeholder="https://..." />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="noindex">Hide from Search Engines</Label>
                <p className="text-xs text-muted-foreground">Set noindex to prevent indexing</p>
              </div>
              <Switch id="noindex" checked={seoForm.noindex === 1} onCheckedChange={(checked) => setSeoForm(s => ({ ...s, noindex: checked ? 1 : 0 }))} />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsSeoDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => selectedPageId && updateSeoMutation.mutate({ pageId: selectedPageId, data: seoForm })} disabled={updateSeoMutation.isPending} data-testid="button-save-seo">
                Save SEO
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Section Dialog */}
      <Dialog open={isSectionDialogOpen} onOpenChange={setIsSectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSection ? "Edit Section" : "Add Section"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Section Type</Label>
              <Select value={sectionForm.sectionType} onValueChange={(v) => setSectionForm(s => ({ ...s, sectionType: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTION_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>Enabled</Label>
              <Switch checked={sectionForm.isEnabled === 1} onCheckedChange={(checked) => setSectionForm(s => ({ ...s, isEnabled: checked ? 1 : 0 }))} />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsSectionDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => {
                if (editingSection) {
                  updateSectionMutation.mutate({ id: editingSection.id, data: sectionForm });
                } else if (selectedPageId) {
                  createSectionMutation.mutate({ pageId: selectedPageId, ...sectionForm });
                }
              }} disabled={createSectionMutation.isPending || updateSectionMutation.isPending}>
                {editingSection ? "Update" : "Add"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Block Dialog */}
      <Dialog open={isBlockDialogOpen} onOpenChange={setIsBlockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBlock ? "Edit Block" : "Add Block"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Block Type</Label>
              <Select value={blockForm.blockType} onValueChange={(v) => setBlockForm(b => ({ ...b, blockType: v, content: {} }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BLOCK_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {blockForm.blockType === "heading" && (
              <div className="space-y-2">
                <Label>Heading Text</Label>
                <Input value={blockForm.content?.text || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, text: e.target.value } }))} placeholder="Enter heading..." />
              </div>
            )}
            {blockForm.blockType === "paragraph" && (
              <div className="space-y-2">
                <Label>Paragraph Text</Label>
                <Textarea value={blockForm.content?.text || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, text: e.target.value } }))} placeholder="Enter paragraph..." rows={4} />
              </div>
            )}
            {blockForm.blockType === "image" && (
              <>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input value={blockForm.content?.src || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, src: e.target.value } }))} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Alt Text</Label>
                  <Input value={blockForm.content?.alt || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, alt: e.target.value } }))} placeholder="Image description..." />
                </div>
              </>
            )}
            {blockForm.blockType === "button" && (
              <>
                <div className="space-y-2">
                  <Label>Button Text</Label>
                  <Input value={blockForm.content?.text || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, text: e.target.value } }))} placeholder="Click me" />
                </div>
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input value={blockForm.content?.href || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, href: e.target.value } }))} placeholder="/page or https://..." />
                </div>
              </>
            )}
            {blockForm.blockType === "quote" && (
              <>
                <div className="space-y-2">
                  <Label>Quote Text</Label>
                  <Textarea value={blockForm.content?.text || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, text: e.target.value } }))} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Attribution</Label>
                  <Input value={blockForm.content?.author || ""} onChange={(e) => setBlockForm(b => ({ ...b, content: { ...b.content, author: e.target.value } }))} placeholder="— Author Name" />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsBlockDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => {
                if (editingBlock) {
                  updateBlockMutation.mutate({ id: editingBlock.id, data: blockForm });
                } else if (editingSectionForBlock) {
                  createBlockMutation.mutate({ sectionId: editingSectionForBlock, ...blockForm });
                }
              }} disabled={createBlockMutation.isPending || updateBlockMutation.isPending}>
                {editingBlock ? "Update" : "Add"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
