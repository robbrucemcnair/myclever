import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { Clock, Calendar, User, ArrowLeft, ArrowRight, Share2, Twitter, Linkedin, Link2, ChevronUp } from "lucide-react";
import { getBlogPostBySlug, getRelatedPosts, getCategoriesWithCounts, type BlogPost } from "@/lib/blog-data";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";

interface CMSBlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  authorRole: string;
  featuredImage?: string;
  readingTime: number;
  status: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

function normalizeCMSPost(post: CMSBlogPost): BlogPost {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    category: post.category,
    tags: post.tags,
    author: post.author,
    authorRole: post.authorRole,
    featuredImage: post.featuredImage,
    readingTime: post.readingTime,
    published: post.publishedAt || post.createdAt,
    metaTitle: post.metaTitle,
    metaDescription: post.metaDescription,
    metaKeywords: post.metaKeywords,
  };
}

export default function BlogPostPage() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug || "";
  
  // Try to fetch from CMS API first
  const { data: cmsPost } = useQuery<CMSBlogPost>({
    queryKey: ["/api/blog/posts", slug],
    staleTime: 60000,
    enabled: !!slug,
  });
  
  // Use CMS post if available, otherwise fall back to static
  const post = useMemo(() => {
    if (cmsPost && cmsPost.status === "published") {
      return normalizeCMSPost(cmsPost);
    }
    return getBlogPostBySlug(slug);
  }, [cmsPost, slug]);
  
  const relatedPosts = getRelatedPosts(slug);
  const categories = getCategoriesWithCounts();
  const { toast } = useToast();
  const [readingProgress, setReadingProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollTop / docHeight) * 100;
      setReadingProgress(Math.min(progress, 100));
      setShowBackToTop(scrollTop > 500);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shareOnTwitter = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(post?.title || '');
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copied!", description: "The article link has been copied to your clipboard." });
  };

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <PageMeta title="Article Not Found" description="The requested blog post could not be found." path={`/blog/${slug}`} />
        <PublicHeader />
        <main className="max-w-4xl mx-auto p-4 md:p-8 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Article Not Found</h1>
          <p className="text-muted-foreground mb-6">The article you're looking for doesn't exist or has been moved.</p>
          <Link href="/blog">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
              Back to Blog
            </Button>
          </Link>
        </main>
      </div>
    );
  }

  const categoryName = categories.find(c => c.id === post.category)?.name || post.category;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title={post.metaTitle || post.title} 
        description={post.metaDescription || post.excerpt}
        path={`/blog/${post.slug}`}
        keywords={post.metaKeywords || post.tags.join(", ")}
        type="article"
        articleData={{
          author: post.author,
          publishedTime: post.published,
          section: categories.find(c => c.id === post.category)?.name,
          tags: post.tags
        }}
      />
      <PublicHeader />

      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-muted z-50">
        <div 
          className="h-full bg-primary transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <main className="w-full">
        {/* Article Header */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-4xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <Link href="/blog" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
              <ArrowLeft className="h-4 w-4 mr-1" aria-hidden="true" />
              Back to Blog
            </Link>

            <Badge variant="secondary" className="mb-4">
              {categoryName}
            </Badge>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight">
              {post.title}
            </h1>

            <p className="text-lg text-muted-foreground mb-6">
              {post.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-medium text-foreground">{post.author}</div>
                  <div className="text-xs">{post.authorRole}</div>
                </div>
              </div>
              <span className="hidden sm:inline text-muted-foreground/50">|</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {new Date(post.published).toLocaleDateString('en-GB', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {post.readingTime} min read
              </span>
            </div>
          </div>
        </section>

        {/* Article Content */}
        <article className="max-w-4xl mx-auto p-4 md:p-8 py-8 md:py-12">
          <div className="grid lg:grid-cols-[1fr_200px] gap-8">
            {/* Main Content */}
            <div 
              className="prose prose-lg dark:prose-invert max-w-none
                prose-headings:font-bold prose-headings:text-foreground
                prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
                prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
                prose-h4:text-lg prose-h4:mt-4 prose-h4:mb-2
                prose-p:text-muted-foreground prose-p:leading-relaxed
                prose-strong:text-foreground prose-strong:font-semibold
                prose-ul:text-muted-foreground prose-ol:text-muted-foreground
                prose-li:my-1
                prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-muted/50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:italic prose-blockquote:text-muted-foreground
                prose-code:text-primary prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded
                prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-lg"
              dangerouslySetInnerHTML={{ __html: formatContent(post.content) }}
            />

            {/* Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-20 space-y-6">
                {/* Share */}
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      Share
                    </h4>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={shareOnTwitter} aria-label="Share on Twitter" data-testid="button-share-twitter">
                        <Twitter className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={shareOnLinkedIn} aria-label="Share on LinkedIn" data-testid="button-share-linkedin">
                        <Linkedin className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button variant="outline" size="icon" onClick={copyLink} aria-label="Copy link" data-testid="button-share-copy">
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Tags */}
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-sm mb-3">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </aside>
          </div>

          {/* Mobile Share */}
          <div className="lg:hidden mt-8 pt-8 border-t">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share this article
            </h4>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={shareOnTwitter} data-testid="button-share-twitter-mobile">
                <Twitter className="h-4 w-4 mr-2" aria-hidden="true" />
                Twitter
              </Button>
              <Button variant="outline" size="sm" onClick={shareOnLinkedIn} data-testid="button-share-linkedin-mobile">
                <Linkedin className="h-4 w-4 mr-2" aria-hidden="true" />
                LinkedIn
              </Button>
              <Button variant="outline" size="sm" onClick={copyLink} data-testid="button-share-copy-mobile">
                <Link2 className="h-4 w-4 mr-2" aria-hidden="true" />
                Copy
              </Button>
            </div>

            {/* Mobile Tags */}
            <div className="mt-6">
              <h4 className="font-semibold text-sm mb-3">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {post.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="bg-muted/30 border-t py-12 md:py-16 px-4 md:px-8">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl font-bold mb-8">Related Articles</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((related) => (
                  <Link key={related.id} href={`/blog/${related.slug}`}>
                    <Card className="h-full hover-elevate cursor-pointer group">
                      <CardContent className="p-5">
                        <Badge variant="secondary" className="mb-3 text-xs">
                          {categories.find(c => c.id === related.category)?.name}
                        </Badge>
                        <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {related.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {related.excerpt}
                        </p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Clock className="h-3 w-3 mr-1" aria-hidden="true" />
                          {related.readingTime} min read
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="py-12 md:py-16 px-4 md:px-6 bg-card border-t">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold">Ready to hit your targets?</h2>
            <p className="text-muted-foreground">
              Get AI-powered insights to grow your business with less guesswork.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/pricing">
                <Button size="lg" className="gap-2" data-testid="button-get-started">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/blog">
                <Button size="lg" variant="outline" data-testid="button-more-articles">
                  More Articles
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 md:py-12 px-4 md:px-6 border-t">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} myclever AI Ltd - Unify your data to unlock opportunities
            </p>
            <div className="flex gap-4">
              <Link href="/terms">
                <Button variant="ghost" size="sm" className="text-muted-foreground">Terms</Button>
              </Link>
              <Link href="/privacy">
                <Button variant="ghost" size="sm" className="text-muted-foreground">Privacy</Button>
              </Link>
            </div>
          </div>
        </footer>
      </main>

      {/* Back to Top */}
      {showBackToTop && (
        <Button
          variant="outline"
          size="icon"
          className="fixed bottom-6 right-6 z-40 rounded-full shadow-lg"
          onClick={scrollToTop}
          aria-label="Back to top"
          data-testid="button-back-to-top"
        >
          <ChevronUp className="h-5 w-5" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

function formatContent(markdown: string): string {
  return markdown
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => {
      const isOrdered = /^\d+\./.test(match);
      const tag = isOrdered ? 'ol' : 'ul';
      return `<${tag}>${match}</${tag}>`;
    })
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (match) => {
      if (match.startsWith('<')) return match;
      return `<p>${match}</p>`;
    })
    .replace(/<p><\/p>/g, '')
    .replace(/<p>(<h[234]>)/g, '$1')
    .replace(/(<\/h[234]>)<\/p>/g, '$1')
    .replace(/<p>(<ul>)/g, '$1')
    .replace(/(<\/ul>)<\/p>/g, '$1')
    .replace(/<p>(<ol>)/g, '$1')
    .replace(/(<\/ol>)<\/p>/g, '$1')
    .replace(/<p>(<blockquote>)/g, '$1')
    .replace(/(<\/blockquote>)<\/p>/g, '$1');
}
