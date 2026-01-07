import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import completeHero from "@/assets/complete-hero.jpg";

const Complete = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Success Message */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-6">
              <CheckCircle2 className="h-16 w-16 text-primary animate-fade-in-up" />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-bold text-foreground">
              Welcome to UmuhinziHub!
            </h1>
            <p className="text-lg text-muted-foreground">
              Your account has been successfully created
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-6 space-y-4 text-left">
            <h3 className="font-semibold text-foreground">What's Next?</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>Access personalized crop guidance based on your farm details</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>Receive real-time weather alerts and disease predictions</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>Get multilingual support in Kinyarwanda, English, and French</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>Connect with fellow farmers in your community</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3 pt-4">
            <Button
              onClick={() => navigate("/login")}
              className="w-full h-12 text-base"
            >
              Get Started
            </Button>
            <Button
              onClick={() => navigate("/")}
              variant="outline"
              className="w-full h-12"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src={completeHero}
          alt="Successful farmer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">
            Your Journey to Success Begins Now
          </h2>
          <p className="text-lg text-white/90">
            Join thousands of farmers already growing smarter with UmuhinziHub.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Complete;
