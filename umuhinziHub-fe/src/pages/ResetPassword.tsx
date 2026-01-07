// src/pages/ResetPassword.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiFetch } from "@/services/api";
import authHero from "@/assets/auth-hero.jpg";

const ResetPassword = () => {
  const navigate = useNavigate();
  
  // Initialize toast for user notifications
  const { toast } = useToast();
  
  // State management for form loading and input fields
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Handle reset password form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Validate password match
    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    // Validate password strength (minimum 6 characters)
    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      // Send reset password request to backend with OTP verification
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: { email, otp, newPassword },
      });
      
      toast({
        title: "Password Reset Successful!",
        description: "You can now log in with your new password.",
      });

      // Navigate to login page after successful reset
      navigate("/login");

    } catch (error: any) {
      // Display error message if request fails
      toast({
        title: "Error",
        description: error.message || "Failed to reset password.",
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
            <h1 className="text-4xl font-bold text-foreground">Reset Password</h1>
            <p className="text-muted-foreground">
              Enter the OTP from your email and create a new password.
            </p>
          </div>

          {/* Reset password form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email input field */}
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

            {/* OTP input field */}
            <div className="space-y-2">
              <Label htmlFor="otp">OTP Code</Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                className="h-12"
                disabled={isLoading}
                maxLength={6}
              />
            </div>

            {/* New password input field */}
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="h-12"
                disabled={isLoading}
              />
            </div>

            {/* Confirm password input field */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="h-12"
                disabled={isLoading}
              />
            </div>

            {/* Submit button */}
            <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
              {isLoading ? "Resetting Password..." : "Reset Password"}
            </Button>
          </form>

          {/* Links to other pages */}
          <div className="space-y-2 text-center text-sm text-muted-foreground">
            <p>
              Didn't receive the OTP?{" "}
              <Link to="/forgot-password" className="text-primary font-medium hover:underline">
                Resend OTP
              </Link>
            </p>
            <p>
              Remember your password?{" "}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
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

export default ResetPassword;
