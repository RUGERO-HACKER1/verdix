import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Container } from "@/components/layout/Container";

const Footer = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Subscribed!",
      description: "Thank you for subscribing to our newsletter.",
    });
    setEmail("");
  };

  return (
    <footer className="bg-secondary/30 border-t border-primary/20">
      <Container className="py-16">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* About */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-primary">UmuhinziHub</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Empowering smallholder farmers across Africa with AI-powered farming 
              solutions that increase yields and improve livelihoods.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#home" className="text-muted-foreground hover:text-primary transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#services" className="text-muted-foreground hover:text-primary transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="/signup" className="text-muted-foreground hover:text-primary transition-colors">
                  Get Started
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="font-semibold text-foreground">Stay Updated</h4>
            <p className="text-muted-foreground text-sm">
              Get weekly farming tips and platform updates
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <Input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-card border-primary/20 focus:border-primary h-10"
              />
              <Button type="submit" className="w-full">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-primary/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; 2025 UmuhinziHub. All rights reserved. Made with 💚 for African farmers.
            </p>

            {/* Social Links */}
            <div className="flex gap-3">
              <button 
                className="bg-card hover:bg-primary/20 p-2 rounded-lg transition-colors border border-primary/20 hover:border-primary"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button 
                className="bg-card hover:bg-primary/20 p-2 rounded-lg transition-colors border border-primary/20 hover:border-primary"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </button>
              <button 
                className="bg-card hover:bg-primary/20 p-2 rounded-lg transition-colors border border-primary/20 hover:border-primary"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button 
                className="bg-card hover:bg-primary/20 p-2 rounded-lg transition-colors border border-primary/20 hover:border-primary"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
