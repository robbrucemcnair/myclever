import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";

interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  initials: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Sarah Mitchell",
    role: "Founder",
    company: "Bloom Studio",
    quote: "GoalPilot transformed how I run my business. The AI insights helped me focus on what actually moves the needle. Hit my revenue target 2 months early.",
    initials: "SM",
  },
  {
    name: "James Chen",
    role: "Managing Director",
    company: "TechFlow Solutions",
    quote: "Finally, a tool that connects all my data and tells me exactly what to do next. The action plans are incredibly practical and specific to my business.",
    initials: "JC",
  },
  {
    name: "Emma Richardson",
    role: "Owner",
    company: "Richardson Consulting",
    quote: "I was sceptical about AI tools, but GoalPilot proved me wrong. It's like having a business advisor who knows my numbers inside out. Essential for growth.",
    initials: "ER",
  },
];

export function Testimonials() {
  return (
    <section className="py-16 md:py-24 px-4 md:px-6 bg-muted/30" data-testid="section-testimonials">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-12">
          <p className="text-sm font-medium text-primary uppercase tracking-wider">
            Trusted by growing businesses
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
            What our customers say
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join hundreds of small business owners who are hitting their targets with GoalPilot.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="p-6 space-y-4"
              data-testid={`card-testimonial-${index}`}
            >
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-yellow-400 text-yellow-400"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="text-sm text-foreground leading-relaxed">
                "{testimonial.quote}"
              </blockquote>
              <div className="flex items-center gap-3 pt-2">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                    {testimonial.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center items-center gap-8 opacity-60">
          <p className="text-sm text-muted-foreground">Trusted by businesses across</p>
          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-muted-foreground">
            <span>United Kingdom</span>
            <span>Germany</span>
            <span>France</span>
            <span>Poland</span>
            <span>Australia</span>
            <span>United States</span>
          </div>
        </div>
      </div>
    </section>
  );
}
