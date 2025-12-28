import type { Express } from "express";
import { db } from "./db";
import { cmsPages, cmsPageSeo, cmsSections, cmsBlocks, cmsMedia, blogPosts } from "@shared/schema";
import { eq, desc, asc } from "drizzle-orm";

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
      const { slug, internalName, pageType, status } = req.body;
      if (!slug || !internalName) {
        return res.status(400).json({ error: "slug and internalName are required" });
      }

      const [page] = await db.insert(cmsPages).values({
        slug,
        internalName,
        pageType: pageType || "standard",
        status: status || "draft",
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
      const { slug, internalName, pageType, status } = req.body;

      const [page] = await db.update(cmsPages)
        .set({ 
          slug, 
          internalName, 
          pageType, 
          status,
          publishedAt: status === "published" ? new Date() : undefined,
          updatedAt: new Date(),
        })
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
      const { title, metaDescription, canonicalUrl, ogTitle, ogDescription, ogImage, noindex } = req.body;

      const [existing] = await db.select().from(cmsPageSeo).where(eq(cmsPageSeo.pageId, pageId));
      
      if (existing) {
        const [seo] = await db.update(cmsPageSeo)
          .set({ title, metaDescription, canonicalUrl, ogTitle, ogDescription, ogImage, noindex, updatedAt: new Date() })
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
      const { pageId, sectionType, position, isEnabled, settings } = req.body;
      if (!pageId || !sectionType) {
        return res.status(400).json({ error: "pageId and sectionType are required" });
      }

      const [section] = await db.insert(cmsSections).values({
        pageId,
        sectionType,
        position: position || 0,
        isEnabled: isEnabled ?? 1,
        settings: settings || {},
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
      const { sectionType, position, isEnabled, settings } = req.body;

      const [section] = await db.update(cmsSections)
        .set({ sectionType, position, isEnabled, settings, updatedAt: new Date() })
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
  app.post("/api/admin/cms/sections/reorder", requireAdmin, async (req: any, res, next) => {
    try {
      const { pageId, sectionIds } = req.body;
      if (!pageId || !Array.isArray(sectionIds)) {
        return res.status(400).json({ error: "pageId and sectionIds array are required" });
      }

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
      const { sectionId, blockType, position, content } = req.body;
      if (!sectionId || !blockType || !content) {
        return res.status(400).json({ error: "sectionId, blockType, and content are required" });
      }

      const [block] = await db.insert(cmsBlocks).values({
        sectionId,
        blockType,
        position: position || 0,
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
      const { blockType, position, content } = req.body;

      const [block] = await db.update(cmsBlocks)
        .set({ blockType, position, content, updatedAt: new Date() })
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
      const { filename, url, altText, mimeType, fileSize, width, height } = req.body;
      if (!filename || !url) {
        return res.status(400).json({ error: "filename and url are required" });
      }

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
      const { altText } = req.body;

      const [media] = await db.update(cmsMedia)
        .set({ altText })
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
