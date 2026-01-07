import { Smartphone, Brain, TrendingUp, Users } from "lucide-react";
import { Section } from "@/components/layout/Section";

interface StepProps {
  number: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

const Step = ({ number, icon, title, description }: StepProps) => {
  return (
    <div className="relative">
      <div className="flex flex-col items-center text-center space-y-4">
        {/* Number Badge */}
        <div className="absolute -top-4 -left-4 w-12 h-12 bg-primary rounded-full flex items-center justify-center font-bold text-xl text-primary-foreground shadow-lg">
          {number}
        </div>
        
        {/* Icon */}
        <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:border-primary/40 transition-colors">
          {icon}
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-foreground">{title}</h3>
          <p className="text-muted-foreground leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
};

const HowItWorks = () => {
  const steps = [
    {
      number: "1",
      icon: <Smartphone className="w-10 h-10 text-primary" />,
      title: "Sign Up in Minutes",
      description: "Download the app or visit our website. Tell us about your farm—location, crops, and size. No technical skills needed."
    },
    {
      number: "2",
      icon: <Brain className="w-10 h-10 text-primary" />,
      title: "Get Personalized Advice",
      description: "Our AI analyzes your farm's unique conditions and gives you a custom growing plan, including when to plant, fertilize, and harvest."
    },
    {
      number: "3",
      icon: <TrendingUp className="w-10 h-10 text-primary" />,
      title: "Track Your Progress",
      description: "Log your activities, receive timely reminders, and watch your yields improve. Get alerts about weather, pests, and market prices."
    },
    {
      number: "4",
      icon: <Users className="w-10 h-10 text-primary" />,
      title: "Join the Community",
      description: "Connect with fellow farmers, share experiences, and learn from agricultural experts. Together, we grow stronger."
    }
  ];

  return (
    <Section className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
        <div className="w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10">
        <div className="text-center mb-16 max-w-3xl mx-auto animate-fade-in-up">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            How <span className="text-primary">UmuhinziHub</span> Works
          </h2>
          <p className="text-muted-foreground text-lg">
            Four simple steps to transform your farming—from setup to harvest success
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {steps.map((step, index) => (
            <div 
              key={index} 
              className="group animate-fade-in-up"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <Step {...step} />
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 animate-fade-in-up">
          <p className="text-muted-foreground mb-6 text-lg">
            Ready to see the difference? Join 12,000+ farmers already growing smarter.
          </p>
          <a 
            href="/signup"
            className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors text-lg"
          >
            Start Your Free Trial Today
          </a>
          <p className="text-sm text-muted-foreground mt-4">
            No credit card required • Free for your first month
          </p>
        </div>
      </div>
    </Section>
  );
};

export default HowItWorks;
