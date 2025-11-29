import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import logoImage from "@assets/IMG_9259_1764415839427.jpeg";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-background">
      <header className="border-b">
        <div className="flex h-16 items-center px-4 md:px-6">
          <Link href="/">
            <div className="cursor-pointer hover-elevate active-elevate-2 px-2 py-1 rounded-md flex items-center">
              <img src={logoImage} alt="myclever AI" className="h-10 w-10 object-contain" />
              <span className="font-bold text-lg leading-tight translate-y-[4px] -ml-0.5">myclever AI</span>
            </div>
          </Link>
        </div>
      </header>
      <div className="flex-1 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <h1 className="text-2xl font-bold">404 Page Not Found</h1>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              The page you're looking for doesn't exist.
            </p>
            <Link href="/">
              <button className="mt-4 text-sm text-primary hover:underline">
                Go back home
              </button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
