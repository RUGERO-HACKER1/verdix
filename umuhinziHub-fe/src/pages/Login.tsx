// src/pages/Login.tsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiFetch } from "@/services/api"; // This now uses Axios!
import { useAuth } from "@/context/AuthContext";
import authHero from "@/assets/auth-hero.jpg";
import { jwtDecode } from "jwt-decode"; // You still need this
import { Eye, EyeOff } from "lucide-react"; // Import Eye icons

const Login = () => {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false); // New state for Google redirect
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // State for toggling password visibility

  const [searchParams] = useSearchParams();

  // This is the standard Google Login redirect handler
  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      setIsRedirecting(true); // Show loader immediately
      try {
        // Decode the token to get the user data
        const decodedUser = jwtDecode<{
          id: string;
          name: string;
          email: string;
          role: string;
        }>(token);

        // Create the user object for your AuthContext
        const user = {
          id: decodedUser.id,
          name: decodedUser.name,
          email: decodedUser.email,
          role: decodedUser.role as 'user' | 'admin',
        };

        // This is the most important step:
        // Call your AuthContext 'login' function.
        // This will save the token to localStorage.
        authLogin(token, user);

        toast({
          title: "Login Successful!",
          description: `Welcome back, ${user.name}! Redirecting...`,
        });

        // The new api.ts file will now automatically use this token
        // for all future requests. The redirect loop is fixed.
        if (user.role === 'admin') {
          navigate("/admin");
        } else {
          navigate("/user");
        }

      } catch (error) {
        console.error("Failed to decode token:", error);
        toast({
          title: "Login Failed",
          description: "There was an error processing your Google login.",
          variant: "destructive",
        });
        setIsRedirecting(false); // Stop loading on error
      }
    }
  }, [searchParams, navigate, toast, authLogin]);

  // Handle regular email/password login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // We use the new apiFetch function
      const response = await apiFetch<{ token: string; user: any }>(
        "/auth/login",
        {
          method: "POST",
          body: { email, password },
        }
      );

      // This saves the token to localStorage
      authLogin(response.token, response.user);

      toast({
        title: "Login Successful!",
        description: `Welcome back, ${response.user.name}.`,
      });

      // Navigate to the correct dashboard
      if (response.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/user");
      }; 
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle starting the Google OAuth flow
  const handleGoogleLogin = () => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3000/api";
    const googleAuthUrl = `${apiBaseUrl}/auth/google`;
    window.location.href = googleAuthUrl;
  };

  // If redirecting from Google, show full screen loader
  if (isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <h2 className="text-xl font-semibold text-foreground">Logging you in...</h2>
          <p className="text-muted-foreground">Please wait while we redirect you to your dashboard.</p>
        </div>
      </div>
    );
  }

  // --- JSX (No changes needed) ---
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-4">
              <img 
                src="/leaf-logo.svg" 
                alt="UmuhinziHub Logo" 
                className="w-16 h-16"
              />
            </div>
            <h1 className="text-4xl font-bold text-foreground">Welcome Back</h1>
            <p className="text-muted-foreground">
              Sign in to continue to UmuhinziHub
            </p>
          </div>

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
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 pr-10"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full h-12 text-base"
              disabled={isLoading}
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          {/* Social login section */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          {/* Google OAuth login button */}
          <Button
            variant="outline"
            className="w-full h-12"
            disabled={isLoading}
            onClick={handleGoogleLogin}
            type="button"
          >
            <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-primary font-medium hover:underline"
            >
              Sign up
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

export default Login;