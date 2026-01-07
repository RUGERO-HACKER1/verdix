import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import { Section } from "@/components/layout/Section";

interface TestimonialProps {
  name: string;
  location: string;
  quote: string;
  crop: string;
  improvement: string;
}

const TestimonialCard = ({ name, location, quote, crop, improvement }: TestimonialProps) => {
  return (
    <Card className="bg-card border-primary/20 hover:border-primary/40 transition-all h-full">
      <CardContent className="p-6 space-y-4">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="w-4 h-4 fill-primary text-primary" />
          ))}
        </div>
        
        <p className="text-foreground leading-relaxed italic">"{quote}"</p>
        
        <div className="pt-4 border-t border-primary/20">
          <p className="font-bold text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{crop} farmer • {location}</p>
          <p className="text-sm text-primary font-medium mt-2">{improvement}</p>
        </div>
      </CardContent>
    </Card>
  );
};

const Testimonials = () => {
  const testimonials = [
    {
      name: "Marie Uwamahoro",
      location: "Musanze District",
      crop: "Potato",
      improvement: "+45% yield increase in 1 year",
      quote: "Before UmuhinziHub, I was losing crops to late blight every season. Now I get alerts 3 days before disease hits my area. Last harvest was my best ever—I even expanded my farm!"
    },
    {
      name: "Jean Claude Niyonzima",
      location: "Huye District",
      crop: "Coffee",
      improvement: "Saved $400 on fertilizer costs",
      quote: "The soil testing feature showed me I was using too much fertilizer. Now I spend less and my coffee quality is better. The buyers notice the difference."
    },
    {
      name: "Grace Mutesi",
      location: "Kayonza District",
      crop: "Beans & Maize",
      improvement: "Doubled income in 18 months",
      quote: "I started with half an acre. The crop planner helped me rotate perfectly and maximize my space. Now I have 2 acres and I'm teaching my neighbors how to use the app."
    },
    {
      name: "Samuel Habimana",
      location: "Nyagatare District",
      crop: "Maize",
      improvement: "+38% larger harvest",
      quote: "The weather predictions are incredibly accurate. I know exactly when to plant and when to harvest. No more guessing games—just good farming backed by good data."
    },
    {
      name: "Beatrice Mukandayisenga",
      location: "Bugesera District",
      crop: "Vegetables",
      improvement: "Sells to 5 new markets",
      quote: "The market price alerts changed everything. I know when to sell and where to get the best prices. I'm not just growing vegetables anymore—I'm running a real business."
    },
    {
      name: "Patrick Uwizeyimana",
      location: "Rwamagana District",
      crop: "Bananas",
      improvement: "Reduced pest damage by 60%",
      quote: "Getting advice in Kinyarwanda makes all the difference. I understand everything clearly and can share tips with other farmers in my cooperative. We're all doing better now."
    }
  ];

  return (
    <Section background="secondary">
      <div className="text-center mb-16 max-w-3xl mx-auto animate-fade-in-up">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          Real Farmers, <span className="text-primary">Real Results</span>
        </h2>
        <p className="text-muted-foreground text-lg">
          Don't just take our word for it—hear from farmers who've transformed their harvests
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index} 
              className="animate-fade-in-up" 
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <TestimonialCard {...testimonial} />
            </div>
          ))}
      </div>
    </Section>
  );
};

export default Testimonials;
