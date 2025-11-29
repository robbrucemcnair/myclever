import { PublicHeader } from "@/components/public-header";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { PageMeta } from "@/components/page-meta";

export default function Accessibility() {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta 
        title="Accessibility Statement" 
        description="myclever AI's commitment to digital accessibility. Learn about our efforts to make our platform accessible to all users."
        path="/accessibility"
      />
      <PublicHeader />
      
      <main className="py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-8">Accessibility Statement</h1>
          
          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Our Commitment</h2>
              <p className="text-muted-foreground">
                myclever AI Ltd is committed to ensuring digital accessibility for people with disabilities. 
                We are continually improving the user experience for everyone and applying the relevant 
                accessibility standards.
              </p>
            </Card>

            <section>
              <h2 className="text-xl font-semibold mb-4">Conformance Status</h2>
              <p className="text-muted-foreground mb-4">
                We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 at Level AA. 
                These guidelines explain how to make web content more accessible for people with disabilities.
              </p>
              <p className="text-muted-foreground">
                Conformance with these guidelines helps make the web more user-friendly for all people, 
                including those using assistive technologies.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Measures We Take</h2>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Provide text alternatives for non-text content</li>
                <li>Ensure sufficient colour contrast throughout the interface</li>
                <li>Make all functionality available from a keyboard</li>
                <li>Provide clear and consistent navigation</li>
                <li>Use descriptive labels for form inputs and buttons</li>
                <li>Support screen readers and other assistive technologies</li>
                <li>Allow users to resize text without loss of functionality</li>
                <li>Provide clear error messages and guidance</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Technical Specifications</h2>
              <p className="text-muted-foreground mb-4">
                Accessibility of myclever AI relies on the following technologies to work with the 
                particular combination of web browser and any assistive technologies or plugins 
                installed on your computer:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>HTML</li>
                <li>WAI-ARIA</li>
                <li>CSS</li>
                <li>JavaScript</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Known Limitations</h2>
              <p className="text-muted-foreground mb-4">
                Despite our best efforts to ensure accessibility of myclever AI, there may be some limitations. 
                Below is a description of known limitations and potential solutions:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>
                  <strong>Charts and graphs:</strong> Some data visualisations may not be fully accessible 
                  to screen readers. We provide alternative text descriptions where possible.
                </li>
                <li>
                  <strong>Third-party integrations:</strong> Some connected services may have their own 
                  accessibility limitations outside of our control.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Feedback</h2>
              <p className="text-muted-foreground mb-4">
                We welcome your feedback on the accessibility of myclever AI. Please let us know if you 
                encounter accessibility barriers:
              </p>
              <ul className="list-none space-y-2 text-muted-foreground">
                <li>Email: <a href="mailto:accessibility@myclever.ai" className="text-primary hover:underline">accessibility@myclever.ai</a></li>
                <li>Contact form: <Link href="/contact" className="text-primary hover:underline">Contact Us</Link></li>
              </ul>
              <p className="text-muted-foreground mt-4">
                We try to respond to accessibility feedback within 5 business days.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4">Assessment Approach</h2>
              <p className="text-muted-foreground">
                myclever AI Ltd assessed the accessibility of this website by the following approaches:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground mt-4">
                <li>Self-evaluation using automated testing tools</li>
                <li>Manual testing with keyboard navigation</li>
                <li>Testing with screen reader software</li>
              </ul>
            </section>

            <section className="border-t pt-8">
              <p className="text-sm text-muted-foreground">
                This statement was last updated on {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 px-4 md:px-6 border-t">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} myclever AI Ltd. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/contact" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
