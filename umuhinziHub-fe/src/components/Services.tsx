import { Card, CardContent } from "@/components/ui/card";
import { Section } from "@/components/layout/Section";
import serviceGuidance from "@/assets/service-guidance.jpg";
import serviceWeather from "@/assets/service-weather.jpg";
import serviceSupport from "@/assets/service-support.jpg";

interface ServiceCardProps {
  title: string;
  description: string;
  image: string;
}

const ServiceCard = ({ title, description, image }: ServiceCardProps) => {
  return (
    <Card className="overflow-hidden group hover:shadow-glow transition-all duration-300 bg-card border-primary/20 hover:border-primary/40">
      <div className="relative h-48 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-background/40" />
      </div>
      <CardContent className="p-6 space-y-3">
        <h3 className="text-xl font-bold text-primary">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
};

const Services = () => {
  const services = [
    {
      title: "AI-Powered Crop Advisor",
      description:
        "Get personalized recommendations for your specific farm—planting times, fertilizer amounts, pest control strategies, and harvest predictions. Our AI learns from thousands of successful farms to give you advice that works.",
      image: serviceGuidance,
    },
    {
      title: "Real-Time Weather & Alerts",
      description:
        "Never be caught off guard again. Receive SMS and app notifications about incoming rain, droughts, frost warnings, and disease outbreaks in your area. Plan your farm work with confidence.",
      image: serviceWeather,
    },
    {
      title: "Your Language, Your Way",
      description:
        "Full support in Kinyarwanda, English, French, and Swahili. Talk to our AI assistant, read guides, and get help from our support team—all in the language you're most comfortable with.",
      image: serviceSupport,
    },
  ];

  return (
    <Section id="services" className="relative">
      <div className="text-center mb-16 max-w-3xl mx-auto animate-fade-in-up">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          Everything You Need to{" "}
          <span className="text-primary">Grow Better</span>
        </h2>
        <p className="text-muted-foreground text-lg">
          Simple, powerful tools designed specifically for African smallholder farmers
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-12">
          {services.map((service, index) => (
            <div key={index} className="animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <ServiceCard {...service} />
            </div>
          ))}
      </div>
    </Section>
  );
};

export default Services;
