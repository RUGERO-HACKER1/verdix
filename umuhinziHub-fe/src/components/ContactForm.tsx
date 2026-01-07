import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Section } from "@/components/layout/Section";
import { useState } from "react";
import { submitContactMessage } from "@/services/contactMessageService";

const ContactForm = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (email: string): { valid: boolean; message?: string } => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email || email.trim() === '') {
      return { valid: false, message: "Email is required" };
    }
    
    if (!emailRegex.test(email)) {
      return { valid: false, message: "Please enter a valid email address (e.g., user@example.com)" };
    }
    
    // Check if domain has at least 2 characters after the dot
    const domain = email.split('@')[1];
    if (!domain) {
      return { valid: false, message: "Email must have a valid domain" };
    }
    
    const parts = domain.split('.');
    if (parts.length < 2 || parts[parts.length - 1].length < 2) {
      return { valid: false, message: "Please enter a valid email domain (e.g., gmail.com, yahoo.com)" };
    }
    
    // Check for suspicious patterns
    if (email.includes('..') || email.startsWith('.') || email.endsWith('.')) {
      return { valid: false, message: "Email format is invalid" };
    }
    
    return { valid: true };
  };

  const validateName = (name: string): { valid: boolean; message?: string } => {
    if (!name || name.trim() === '') {
      return { valid: false, message: "Name is required" };
    }
    
    if (name.trim().length < 2) {
      return { valid: false, message: "Name must be at least 2 characters" };
    }
    
    if (!/^[a-zA-Z\s]+$/.test(name)) {
      return { valid: false, message: "Name should only contain letters" };
    }
    
    return { valid: true };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate name
    const nameValidation = validateName(formData.name);
    if (!nameValidation.valid) {
      toast({
        title: "Invalid Name",
        description: nameValidation.message,
        variant: "destructive",
      });
      return;
    }
    
    // Validate email
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.valid) {
      toast({
        title: "Invalid Email",
        description: emailValidation.message,
        variant: "destructive",
      });
      return;
    }
    
    // Validate message
    if (!formData.message || formData.message.trim().length < 10) {
      toast({
        title: "Invalid Message",
        description: "Please enter a message with at least 10 characters",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await submitContactMessage(formData);
      toast({
        title: "Message Sent!",
        description: "We'll get back to you as soon as possible.",
      });
      setFormData({ name: "", email: "", message: "" });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to send message. Please try again.";
      toast({
        title: "Failed to Send Message",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Section id="contact" className="relative">
      <div className="text-center mb-16 max-w-3xl mx-auto animate-fade-in-up">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          Questions? <span className="text-primary">We're Here to Help</span>
        </h2>
        <p className="text-muted-foreground text-lg">
          Our team of agricultural experts is ready to assist you. Get a response within 24 hours.
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in-up">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                type="text"
                name="name"
                id="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
                className="bg-card border-primary/20 focus:border-primary"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                type="email"
                name="email"
                id="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                className="bg-card border-primary/20 focus:border-primary"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                name="message"
                id="message"
                placeholder="Enter your message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={6}
                className="bg-card border-primary/20 focus:border-primary resize-none"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Submit Message"}
              </Button>
            </div>
          </form>
      </div>
    </Section>
  );
};

export default ContactForm;
