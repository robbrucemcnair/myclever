import type { Express } from "express";
import { db } from "./db";
import { cmsPages, cmsPageSeo, cmsSections, cmsBlocks, cmsMedia, blogPosts } from "@shared/schema";
import { eq, desc, asc } from "drizzle-orm";
import { z } from "zod";

// Validation schemas
const createPageSchema = z.object({
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  internalName: z.string().min(1).max(255),
  pageType: z.enum(["standard", "landing", "blog", "contact", "legal"]).optional().default("standard"),
  status: z.enum(["draft", "published", "archived"]).optional().default("draft"),
});

const updatePageSchema = z.object({
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens").optional(),
  internalName: z.string().min(1).max(255).optional(),
  pageType: z.enum(["standard", "landing", "blog", "contact", "legal"]).optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
});

const updateSeoSchema = z.object({
  title: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
  ogTitle: z.string().max(95).optional(),
  ogDescription: z.string().max(200).optional(),
  ogImage: z.string().url().optional().nullable(),
  canonicalUrl: z.string().url().optional().nullable(),
  noindex: z.number().int().min(0).max(1).optional(),
});

// Section settings schema - flexible but with type safety
const sectionSettingsSchema = z.object({
  backgroundColor: z.string().max(50).optional(),
  paddingTop: z.string().max(20).optional(),
  paddingBottom: z.string().max(20).optional(),
  maxWidth: z.string().max(20).optional(),
  cssClasses: z.string().max(255).optional(),
}).passthrough(); // Allow additional properties for future flexibility

const createSectionSchema = z.object({
  pageId: z.number().int().positive(),
  sectionType: z.string().min(1).max(100),
  position: z.number().int().min(0).optional().default(0),
  isEnabled: z.number().int().min(0).max(1).optional().default(1),
  settings: sectionSettingsSchema.optional().default({}),
});

const updateSectionSchema = z.object({
  sectionType: z.string().min(1).max(100).optional(),
  position: z.number().int().min(0).optional(),
  isEnabled: z.number().int().min(0).max(1).optional(),
  settings: sectionSettingsSchema.optional(),
});

// Block content schema - validates common block content fields
const blockContentSchema = z.object({
  text: z.string().max(50000).optional(),
  heading: z.string().max(500).optional(),
  level: z.number().int().min(1).max(6).optional(),
  src: z.string().max(2000).optional(),
  alt: z.string().max(500).optional(),
  href: z.string().max(2000).optional(),
  label: z.string().max(255).optional(),
  variant: z.string().max(50).optional(),
  author: z.string().max(255).optional(),
  role: z.string().max(255).optional(),
  quote: z.string().max(5000).optional(),
  html: z.string().max(100000).optional(),
}).passthrough(); // Allow additional properties for specialized block types

const createBlockSchema = z.object({
  sectionId: z.number().int().positive(),
  blockType: z.string().min(1).max(100),
  position: z.number().int().min(0).optional().default(0),
  content: blockContentSchema.optional().default({}),
});

const updateBlockSchema = z.object({
  blockType: z.string().min(1).max(100).optional(),
  position: z.number().int().min(0).optional(),
  content: blockContentSchema.optional(),
});

const createMediaSchema = z.object({
  filename: z.string().min(1).max(255),
  url: z.string().url(),
  mimeType: z.string().min(1).max(100).optional(),
  fileSize: z.number().int().positive().optional(),
  altText: z.string().max(255).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const updateMediaSchema = z.object({
  filename: z.string().min(1).max(255).optional(),
  altText: z.string().max(255).optional(),
});

function requireAdmin(req: any, res: any, next: any) {
  if (!req.session?.isAdmin) {
    return res.status(403).json({ error: "Admin access denied" });
  }
  next();
}

export function registerCmsRoutes(app: Express) {
  // =====================
  // CMS Pages Routes
  // =====================

  // List all CMS pages
  app.get("/api/admin/cms/pages", requireAdmin, async (req: any, res, next) => {
    try {
      const pages = await db.select().from(cmsPages).orderBy(asc(cmsPages.slug));
      res.json(pages);
    } catch (error) {
      next(error);
    }
  });

  // Get single CMS page with SEO and sections
  app.get("/api/admin/cms/pages/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const [page] = await db.select().from(cmsPages).where(eq(cmsPages.id, id));
      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }

      const [seo] = await db.select().from(cmsPageSeo).where(eq(cmsPageSeo.pageId, id));
      const sections = await db.select().from(cmsSections).where(eq(cmsSections.pageId, id)).orderBy(asc(cmsSections.position));
      
      const sectionsWithBlocks = await Promise.all(
        sections.map(async (section) => {
          const blocks = await db.select().from(cmsBlocks).where(eq(cmsBlocks.sectionId, section.id)).orderBy(asc(cmsBlocks.position));
          return { ...section, blocks };
        })
      );

      res.json({ ...page, seo, sections: sectionsWithBlocks });
    } catch (error) {
      next(error);
    }
  });

  // Create CMS page
  app.post("/api/admin/cms/pages", requireAdmin, async (req: any, res, next) => {
    try {
      const parsed = createPageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { slug, internalName, pageType, status } = parsed.data;

      const [page] = await db.insert(cmsPages).values({
        slug,
        internalName,
        pageType,
        status,
      }).returning();

      // Create default SEO
      await db.insert(cmsPageSeo).values({
        pageId: page.id,
        title: internalName,
      });

      res.status(201).json(page);
    } catch (error) {
      next(error);
    }
  });

  // Update CMS page
  app.patch("/api/admin/cms/pages/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = updatePageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { slug, internalName, pageType, status } = parsed.data;

      const updateData: Record<string, any> = { updatedAt: new Date() };
      if (slug !== undefined) updateData.slug = slug;
      if (internalName !== undefined) updateData.internalName = internalName;
      if (pageType !== undefined) updateData.pageType = pageType;
      if (status !== undefined) {
        updateData.status = status;
        if (status === "published") {
          updateData.publishedAt = new Date();
        }
      }

      const [page] = await db.update(cmsPages)
        .set(updateData)
        .where(eq(cmsPages.id, id))
        .returning();

      if (!page) {
        return res.status(404).json({ error: "Page not found" });
      }

      res.json(page);
    } catch (error) {
      next(error);
    }
  });

  // Delete CMS page
  app.delete("/api/admin/cms/pages/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(cmsPages).where(eq(cmsPages.id, id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // CMS Page SEO Routes
  // =====================

  // Update page SEO
  app.patch("/api/admin/cms/pages/:id/seo", requireAdmin, async (req: any, res, next) => {
    try {
      const pageId = parseInt(req.params.id);
      const parsed = updateSeoSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { title, metaDescription, canonicalUrl, ogTitle, ogDescription, ogImage, noindex } = parsed.data;

      const [existing] = await db.select().from(cmsPageSeo).where(eq(cmsPageSeo.pageId, pageId));
      
      if (existing) {
        const [seo] = await db.update(cmsPageSeo)
          .set({ 
            ...(title !== undefined && { title }),
            ...(metaDescription !== undefined && { metaDescription }),
            ...(canonicalUrl !== undefined && { canonicalUrl }),
            ...(ogTitle !== undefined && { ogTitle }),
            ...(ogDescription !== undefined && { ogDescription }),
            ...(ogImage !== undefined && { ogImage }),
            ...(noindex !== undefined && { noindex }),
            updatedAt: new Date() 
          })
          .where(eq(cmsPageSeo.pageId, pageId))
          .returning();
        res.json(seo);
      } else {
        const [seo] = await db.insert(cmsPageSeo).values({
          pageId,
          title: title || "",
          metaDescription,
          canonicalUrl,
          ogTitle,
          ogDescription,
          ogImage,
          noindex: noindex || 0,
        }).returning();
        res.json(seo);
      }
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // CMS Sections Routes
  // =====================

  // Create section
  app.post("/api/admin/cms/sections", requireAdmin, async (req: any, res, next) => {
    try {
      const parsed = createSectionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { pageId, sectionType, position, isEnabled, settings } = parsed.data;

      const [section] = await db.insert(cmsSections).values({
        pageId,
        sectionType,
        position,
        isEnabled,
        settings,
      }).returning();

      res.status(201).json(section);
    } catch (error) {
      next(error);
    }
  });

  // Update section
  app.patch("/api/admin/cms/sections/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = updateSectionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { sectionType, position, isEnabled, settings } = parsed.data;

      const [section] = await db.update(cmsSections)
        .set({ 
          ...(sectionType !== undefined && { sectionType }),
          ...(position !== undefined && { position }),
          ...(isEnabled !== undefined && { isEnabled }),
          ...(settings !== undefined && { settings }),
          updatedAt: new Date() 
        })
        .where(eq(cmsSections.id, id))
        .returning();

      if (!section) {
        return res.status(404).json({ error: "Section not found" });
      }

      res.json(section);
    } catch (error) {
      next(error);
    }
  });

  // Reorder sections
  const reorderSectionsSchema = z.object({
    pageId: z.number().int().positive(),
    sectionIds: z.array(z.number().int().positive()),
  });

  app.post("/api/admin/cms/sections/reorder", requireAdmin, async (req: any, res, next) => {
    try {
      const parsed = reorderSectionsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { pageId, sectionIds } = parsed.data;

      await Promise.all(
        sectionIds.map((sectionId: number, index: number) =>
          db.update(cmsSections)
            .set({ position: index, updatedAt: new Date() })
            .where(eq(cmsSections.id, sectionId))
        )
      );

      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });

  // Delete section
  app.delete("/api/admin/cms/sections/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(cmsSections).where(eq(cmsSections.id, id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // CMS Blocks Routes
  // =====================

  // Create block
  app.post("/api/admin/cms/blocks", requireAdmin, async (req: any, res, next) => {
    try {
      const parsed = createBlockSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { sectionId, blockType, position, content } = parsed.data;

      const [block] = await db.insert(cmsBlocks).values({
        sectionId,
        blockType,
        position,
        content,
      }).returning();

      res.status(201).json(block);
    } catch (error) {
      next(error);
    }
  });

  // Update block
  app.patch("/api/admin/cms/blocks/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = updateBlockSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { blockType, position, content } = parsed.data;

      const [block] = await db.update(cmsBlocks)
        .set({ 
          ...(blockType !== undefined && { blockType }),
          ...(position !== undefined && { position }),
          ...(content !== undefined && { content }),
          updatedAt: new Date() 
        })
        .where(eq(cmsBlocks.id, id))
        .returning();

      if (!block) {
        return res.status(404).json({ error: "Block not found" });
      }

      res.json(block);
    } catch (error) {
      next(error);
    }
  });

  // Delete block
  app.delete("/api/admin/cms/blocks/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(cmsBlocks).where(eq(cmsBlocks.id, id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // CMS Media Routes
  // =====================

  // List all media
  app.get("/api/admin/cms/media", requireAdmin, async (req: any, res, next) => {
    try {
      const media = await db.select().from(cmsMedia).orderBy(desc(cmsMedia.createdAt));
      res.json(media);
    } catch (error) {
      next(error);
    }
  });

  // Create media record (after upload)
  app.post("/api/admin/cms/media", requireAdmin, async (req: any, res, next) => {
    try {
      const parsed = createMediaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { filename, url, altText, mimeType, fileSize, width, height } = parsed.data;

      const [media] = await db.insert(cmsMedia).values({
        filename,
        url,
        altText,
        mimeType,
        fileSize,
        width,
        height,
      }).returning();

      res.status(201).json(media);
    } catch (error) {
      next(error);
    }
  });

  // Update media (alt text)
  app.patch("/api/admin/cms/media/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = updateMediaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: parsed.error.errors });
      }
      const { altText, filename } = parsed.data;

      const [media] = await db.update(cmsMedia)
        .set({ 
          ...(altText !== undefined && { altText }),
          ...(filename !== undefined && { filename }),
        })
        .where(eq(cmsMedia.id, id))
        .returning();

      if (!media) {
        return res.status(404).json({ error: "Media not found" });
      }

      res.json(media);
    } catch (error) {
      next(error);
    }
  });

  // Delete media
  app.delete("/api/admin/cms/media/:id", requireAdmin, async (req: any, res, next) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(cmsMedia).where(eq(cmsMedia.id, id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // Public CMS Content Routes
  // =====================

  // Get rendered page content (public)
  app.get("/api/cms/render/:slug", async (req, res, next) => {
    try {
      const slug = req.params.slug === "home" ? "/" : `/${req.params.slug}`;
      
      const [page] = await db.select().from(cmsPages)
        .where(eq(cmsPages.slug, slug));

      if (!page || page.status !== "published") {
        return res.status(404).json({ error: "Page not found" });
      }

      const [seo] = await db.select().from(cmsPageSeo).where(eq(cmsPageSeo.pageId, page.id));
      const sections = await db.select().from(cmsSections)
        .where(eq(cmsSections.pageId, page.id))
        .orderBy(asc(cmsSections.position));

      const enabledSections = sections.filter(s => s.isEnabled === 1);
      
      const sectionsWithBlocks = await Promise.all(
        enabledSections.map(async (section) => {
          const blocks = await db.select().from(cmsBlocks)
            .where(eq(cmsBlocks.sectionId, section.id))
            .orderBy(asc(cmsBlocks.position));
          return { ...section, blocks };
        })
      );

      res.json({ page, seo, sections: sectionsWithBlocks });
    } catch (error) {
      next(error);
    }
  });

  // =====================
  // Dynamic Sitemap
  // =====================

  app.get("/api/sitemap.xml", async (req, res, next) => {
    try {
      const baseUrl = process.env.REPLIT_DOMAINS
        ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
        : "http://localhost:5000";

      // Get published CMS pages
      const pages = await db.select({
        slug: cmsPages.slug,
        updatedAt: cmsPages.updatedAt,
        pageId: cmsPages.id,
      }).from(cmsPages).where(eq(cmsPages.status, "published"));

      // Get SEO data for noindex check
      const pageSeos = await db.select().from(cmsPageSeo);
      const seoMap = new Map(pageSeos.map(s => [s.pageId, s]));

      // Get published blog posts
      const posts = await db.select({
        slug: blogPosts.slug,
        updatedAt: blogPosts.updatedAt,
      }).from(blogPosts).where(eq(blogPosts.status, "published"));

      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
      xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

      // Add CMS pages (excluding noindex)
      for (const page of pages) {
        const seo = seoMap.get(page.pageId);
        if (seo?.noindex === 1) continue;

        const url = page.slug === "/" ? baseUrl : `${baseUrl}${page.slug}`;
        xml += `  <url>\n`;
        xml += `    <loc>${url}</loc>\n`;
        xml += `    <lastmod>${page.updatedAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `  </url>\n`;
      }

      // Add blog posts
      for (const post of posts) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/blog/${post.slug}</loc>\n`;
        xml += `    <lastmod>${post.updatedAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `  </url>\n`;
      }

      xml += '</urlset>';

      res.set('Content-Type', 'application/xml');
      res.send(xml);
    } catch (error) {
      next(error);
    }
  });
}
