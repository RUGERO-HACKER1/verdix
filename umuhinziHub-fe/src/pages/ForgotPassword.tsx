// src/pages/ForgotPassword.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiFetch } from "@/services/api";
import authHero from "@/assets/auth-hero.jpg";

const ForgotPassword = () => {
  // Initialize toast for user notifications
  const { toast } = useToast();
  
  // State management for form loading, email input, and OTP sent status
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);

  // Handle forgot password form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Send forgot password request to backend
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      
      // Update state to show OTP sent message
      setIsOtpSent(true);
      toast({
        title: "OTP Sent!",
        description: "An OTP has been sent to your email address.",
      });

    } catch (error: any) {
      // Display error message if request fails
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Page header */}
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold text-foreground">Forgot Password</h1>
            <p className="text-muted-foreground">
              {isOtpSent 
                ? "An OTP has been sent. Check your email."
                : "Enter your email to receive a password reset OTP."
              }
            </p>
          </div>

          {/* Conditionally render email form or success message */}
          {!isOtpSent ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12"
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
                {isLoading ? "Sending OTP..." : "Send OTP"}
              </Button>
            </form>
          ) : (
            // Show success message and link to reset password page
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Check your email for the OTP code to reset your password.
              </p>
              <Link to="/reset-password">
                <Button className="w-full h-12 text-base">Continue to Reset Password</Button>
              </Link>
            </div>
          )}

          {/* Link back to login page */}
          <p className="text-center text-sm text-muted-foreground">
            Remember your password?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Hero image */}
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src={authHero}
          alt="Farmer using smartphone"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>
    </div>
  );
};

export default ForgotPassword;
