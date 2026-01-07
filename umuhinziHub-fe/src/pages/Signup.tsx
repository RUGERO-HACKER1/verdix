// src/pages/Signup.tsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/services/api";
import { Eye, EyeOff, CheckCircle2, Sprout, User } from "lucide-react";
import signupHero from "@/assets/signup-hero.jpg";

const Signup = () => {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [searchParams] = useSearchParams();

  // Step 1: Account, Step 2: Farm Profile
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    // Farm Details
    town: "",
    farmSize: "",
    waterSource: "", // "river", "rain", "well", "lake", "utility"
    waterCapacity: "", // Liters/day (optional/estimated)
  });

  // Handle Google signup callback
  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      setIsRedirecting(true);
      try {
        const decodedUser = jwtDecode<any>(token);
        const user = {
          id: decodedUser.id,
          name: decodedUser.name,
          email: decodedUser.email,
          role: decodedUser.role as 'user' | 'admin',
        };
        authLogin(token, user);
        toast({ title: "Signup Successful!", description: `Welcome, ${user.name}!` });
        navigate(user.role === 'admin' ? "/admin" : "/user");
      } catch (error) {
        toast({ title: "Signup Failed", description: "Google signup failed.", variant: "destructive" });
        setIsRedirecting(false);
      }
    }
  }, [searchParams, navigate, toast, authLogin]);

  if (isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateStep1 = () => {
    if (!formData.name || !formData.email || !formData.password || !formData.phoneNumber) {
      toast({ title: "Missing Fields", description: "Please fill in all fields.", variant: "destructive" });
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast({ title: "Passwords Mismatch", description: "Passwords do not match.", variant: "destructive" });
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const prevStep = () => setStep(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Map frontend form to backend expected fields
    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: "user",
      phone_number: formData.phoneNumber,
      location_data: { town: formData.town }, // Backend expects JSON
      farm_size: formData.farmSize,
      water_source_type: formData.waterSource,
      daily_water_capacity: formData.waterCapacity || "1000", // Default if unknown
    };

    try {
      const response = await apiFetch<any>("/auth/register", {
        method: "POST",
        body: payload,
      });

      if (response?.token && response?.user) {
        toast({ title: "Welcome to Verdix!", description: "Account created successfully." });
        navigate("/login"); // Require login or auto-login logic
      } else {
        toast({ title: "Account Created", description: response?.message || "Please check your email." });
        navigate("/login");
      }
    } catch (error: any) {
      const msg = error?.message || "Registration failed.";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left - Hero */}
      <div className="hidden lg:block relative overflow-hidden">
        <img src={signupHero} alt="Verdix Farm" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-verdix-secondary/40 mix-blend-multiply" />
        <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
          <h2 className="text-4xl font-bold mb-4">Verdix Smart Farming</h2>
          <p className="text-xl text-white/90">AI-driven insights for higher yields and smarter water usage.</p>
        </div>
      </div>

      {/* Right - Form */}
      <div className="flex items-center justify-center p-8 bg-verdix-background">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-2">
              <div className="bg-verdix-primary/10 p-3 rounded-full">
                <Sprout className="w-8 h-8 text-verdix-primary" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Create Account</h1>
            <p className="text-muted-foreground">Step {step} of 2: {step === 1 ? "Personal Info" : "Farm Profile"}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {step === 1 && (
              <div className="space-y-4 animate-fade-in-up">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input name="phoneNumber" placeholder="+250 788 123 456" value={formData.phoneNumber} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <div className="relative">
                      <Input name="password" type={showPassword ? "text" : "password"} value={formData.password} onChange={handleChange} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-muted-foreground"><Eye size={16} /></button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm</Label>
                    <Input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} />
                  </div>
                </div>
                <Button type="button" onClick={nextStep} className="w-full bg-verdix-primary hover:bg-verdix-secondary">Next Step</Button>

                {/* Google Signup for Step 1 */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-verdix-background px-2 text-muted-foreground">Or</span></div>
                </div>
                <Button variant="outline" className="w-full" type="button" onClick={() => window.location.href = import.meta.env.VITE_API_BASE_URL + '/auth/google'}>
                  Sign up with Google
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fade-in-up">
                <div className="space-y-2">
                  <Label>Farm Location (District/Town)</Label>
                  <Input name="town" placeholder="Musanze" value={formData.town} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>Farm Size (Hectares)</Label>
                  <Input name="farmSize" type="number" step="0.1" placeholder="1.5" value={formData.farmSize} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label>Water Source</Label>
                  <select
                    name="waterSource"
                    value={formData.waterSource}
                    onChange={handleChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    <option value="">Select Source...</option>
                    <option value="rain">Rain Only (Rainfed)</option>
                    <option value="river">River/Stream</option>
                    <option value="well">Well/Borehole</option>
                    <option value="lake">Lake/Pond</option>
                    <option value="utility">Public Utility</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Est. Daily Water Capacity (Liters)</Label>
                  <Input name="waterCapacity" type="number" placeholder="1000" value={formData.waterCapacity} onChange={handleChange} />
                  <p className="text-xs text-muted-foreground">Leave blank if unsure (default 1000L)</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={prevStep} className="w-1/3">Back</Button>
                  <Button type="submit" disabled={isLoading} className="w-2/3 bg-verdix-primary hover:bg-verdix-secondary">
                    {isLoading ? "Creating..." : "Create Account"}
                  </Button>
                </div>
              </div>
            )}

            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account? <Link to="/login" className="text-verdix-primary font-medium hover:underline">Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;