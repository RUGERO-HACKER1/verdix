import { Button } from "@/components/ui/button";
import heroFarmer from "@/assets/hero-real-farmer.jpg";
import { Section } from "@/components/layout/Section";

const Hero = () => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <Section id="home" className="relative min-h-screen flex items-center !py-0">
      {/* Glow Effect */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] bg-primary/30 rounded-full blur-[120px] animate-glow-pulse" />
      </div>

      <div className="relative z-10 w-full py-20 md:py-28">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="space-y-8 animate-fade-in-up">
            <div className="inline-block">
            </div>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Your Farm,{" "}
              <span className="text-primary">Smarter</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Join thousands of farmers who've increased their yields by up to 40% using 
              our AI-powered platform. Get personalized crop advice, weather predictions, 
              and market insights—all in your language, right on your phone.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="text-base px-8 h-14" onClick={() => scrollToSection("about")}>
                Start Growing Smarter
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 h-14"
                onClick={() => scrollToSection("services")}
              >
                See How It Works
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8 max-w-lg">
              <div className="space-y-1">
                <p className="text-3xl font-bold text-primary">40%</p>
                <p className="text-sm text-muted-foreground">Average yield increase</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-primary">24/7</p>
                <p className="text-sm text-muted-foreground">Expert support</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-primary">3</p>
                <p className="text-sm text-muted-foreground">Languages available</p>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl">
              <img
                src={heroFarmer}
                alt="African farmer in field"
                className="w-full h-80 md:h-[600px] object-cover"
              />
              {/* Ensure overlay uses theme-aware color */}
              <div className="absolute inset-0 bg-black/10 dark:bg-black/30" /> 
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};

export default Hero;
