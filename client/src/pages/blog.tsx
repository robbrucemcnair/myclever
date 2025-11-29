import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PublicHeader } from "@/components/public-header";
import { PageMeta } from "@/components/page-meta";
import { Clock, Search, ArrowRight, Calendar, User } from "lucide-react";
import { getBlogPosts, getCategoriesWithCounts, SAMPLE_POSTS, BLOG_CATEGORIES, type BlogPost } from "@/lib/blog-data";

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

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Try to fetch from CMS API first
  const { data: cmsPosts } = useQuery<CMSBlogPost[]>({
    queryKey: ["/api/blog/posts"],
    staleTime: 60000,
  });

  // Combine CMS posts with static posts, CMS takes priority by slug
  const allPosts = useMemo(() => {
    const staticPosts = getBlogPosts();
    if (!cmsPosts || cmsPosts.length === 0) {
      return staticPosts;
    }
    
    // Normalize CMS posts and merge with static
    const normalizedCMS = cmsPosts.map(normalizeCMSPost);
    const cmsSlugs = new Set(normalizedCMS.map(p => p.slug));
    
    // Filter out static posts that have CMS versions
    const uniqueStatic = staticPosts.filter(p => !cmsSlugs.has(p.slug));
    
    // CMS posts first, then unique static posts
    return [...normalizedCMS, ...uniqueStatic];
  }, [cmsPosts]);

  // Calculate categories dynamically
  const categories = useMemo(() => {
    return BLOG_CATEGORIES.map(cat => ({
      ...cat,
      count: cat.id === 'all' ? allPosts.length : allPosts.filter(p => p.category === cat.id).length
    }));
  }, [allPosts]);

  const filteredPosts = allPosts.filter(post => {
    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredPost = allPosts[0];
  const recentPosts = filteredPosts.slice(selectedCategory === "all" && searchQuery === "" ? 1 : 0);

  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="AI Business Growth Blog | Goal Setting Tips & Strategies" 
        description="Expert insights on AI-powered business goal setting, growth strategies, and actionable tips to help small businesses hit their targets. Free guides and case studies."
        path="/blog"
        keywords="business goals blog, AI growth strategies, small business tips, goal setting guide, business KPI tracking, revenue growth strategies"
      />
      <PublicHeader />

      <main className="w-full">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/5 to-background border-b">
          <div className="max-w-6xl mx-auto p-4 md:p-8 py-12 md:py-16">
            <div className="text-center space-y-4 mb-8">
              <Badge variant="secondary">myclever AI Blog</Badge>
              <h1 className="text-3xl md:text-5xl font-bold">Insights for Growing Businesses</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Practical strategies, real case studies, and expert insights to help you hit your business targets.
              </p>
            </div>

            {/* Search */}
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input
                placeholder="Search articles..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-blog-search"
              />
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                data-testid={`button-category-${category.id}`}
              >
                {category.name}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {category.count}
                </Badge>
              </Button>
            ))}
          </div>

          {/* Featured Post (only show on all category with no search) */}
          {selectedCategory === "all" && searchQuery === "" && featuredPost && (
            <section className="mb-12">
              <Link href={`/blog/${featuredPost.slug}`}>
                <Card className="hover-elevate overflow-hidden cursor-pointer">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="aspect-video md:aspect-auto bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <div className="text-center p-8">
                        <Badge className="mb-4">Featured</Badge>
                        <div className="text-6xl font-bold text-primary/30">01</div>
                      </div>
                    </div>
                    <CardContent className="p-6 md:p-8 flex flex-col justify-center">
                      <Badge variant="outline" className="w-fit mb-3">
                        {categories.find(c => c.id === featuredPost.category)?.name}
                      </Badge>
                      <h2 className="text-2xl md:text-3xl font-bold mb-3 line-clamp-2">
                        {featuredPost.title}
                      </h2>
                      <p className="text-muted-foreground mb-4 line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" aria-hidden="true" />
                          {featuredPost.author}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          {new Date(featuredPost.published).toLocaleDateString('en-GB', { 
                            day: 'numeric', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          {featuredPost.readingTime} min read
                        </span>
                      </div>
                      <Button className="w-fit gap-2" data-testid="button-read-featured">
                        Read Article
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </CardContent>
                  </div>
                </Card>
              </Link>
            </section>
          )}

          {/* Posts Grid */}
          {recentPosts.length > 0 ? (
            <section>
              <h2 className="text-xl font-semibold mb-6">
                {selectedCategory === "all" ? "Recent Articles" : categories.find(c => c.id === selectedCategory)?.name}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentPosts.map((post, index) => (
                  <BlogPostCard key={post.id} post={post} index={index} categories={categories} />
                ))}
              </div>
            </section>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground mb-4">No articles found matching your criteria.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}>
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {/* Newsletter CTA */}
        <section className="py-16 px-4 md:px-6 bg-card border-t">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold">Get insights delivered</h2>
            <p className="text-muted-foreground">
              Join thousands of business owners getting weekly insights and strategies.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input 
                placeholder="Enter your email" 
                type="email"
                className="flex-1"
                data-testid="input-newsletter-email"
              />
              <Button data-testid="button-newsletter-subscribe">
                Subscribe
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              No spam. Unsubscribe anytime.
            </p>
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
    </div>
  );
}

interface BlogPostCardProps {
  post: BlogPost;
  index: number;
  categories: { id: string; name: string; count: number }[];
}

function BlogPostCard({ post, index, categories }: BlogPostCardProps) {
  return (
    <Link href={`/blog/${post.slug}`}>
      <Card className="h-full hover-elevate cursor-pointer group">
        <div className="aspect-video bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center relative overflow-hidden">
          <div className="text-5xl font-bold text-primary/20">
            {String(index + 2).padStart(2, '0')}
          </div>
          <Badge className="absolute top-3 left-3" variant="secondary">
            {categories.find(c => c.id === post.category)?.name}
          </Badge>
        </div>
        <CardContent className="p-5">
          <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {post.excerpt}
          </p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {new Date(post.published).toLocaleDateString('en-GB', { 
                day: 'numeric', 
                month: 'short' 
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {post.readingTime} min
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
