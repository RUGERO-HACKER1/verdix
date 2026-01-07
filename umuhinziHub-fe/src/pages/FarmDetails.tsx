// src/pages/FarmDetails.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/services/api"; // <-- Import apiFetch
import { useAuth } from "@/context/AuthContext"; // <-- Import useAuth
import farmDetailsHero from "@/assets/farm-details-hero.jpg";

const FarmDetails = () => {
  const navigate = useNavigate();
  const { token, user, updateUserProfile } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // State for form, matching backend 'Profile' schema fields
  const [formData, setFormData] = useState({
    full_name: user?.name || "", 
    region: "",
    village: "",
    farm_size: "", 
    digital_literacy_level: "",
  });
  
  // Redirect unauthenticated users
  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        full_name: formData.full_name,
        region: formData.region,
        village: formData.village,
        // Convert select string value to a number as expected by the backend schema (DOUBLE PRECISION)
        farm_size: formData.farm_size === 'small' ? 0.5 : formData.farm_size === 'medium' ? 3 : formData.farm_size === 'large' ? 7 : 0, 
        digital_literacy_level: formData.digital_literacy_level,
      };

      await apiFetch<any>(
        "/profiles/me",
        {
          method: "PUT",
          token: token!,
          body: payload,
        }
      );
      
      // Update local user context if the name was changed in the profile form
      updateUserProfile({ name: formData.full_name });
      
      toast({
        title: "Setup Complete!",
        description: "Your farm profile has been saved. Starting your personalized experience.",
      });

      navigate("/complete");
    } catch (error: any) {
      toast({
        title: "Setup Failed",
        description: error.message || "An error occurred while saving farm details.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  if (!token) {
    return null; 
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold text-foreground">Tell Us About Your Farm</h1>
            <p className="text-muted-foreground">
              Help us personalize your experience
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="John Doe"
                value={formData.full_name}
                onChange={handleChange}
                required
                className="h-11"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">Region / District</Label>
              <Input
                id="region"
                name="region"
                type="text"
                placeholder="Musanze District"
                value={formData.region}
                onChange={handleChange}
                required
                className="h-11"
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="village">Village / Sector</Label>
              <Input
                id="village"
                name="village"
                type="text"
                placeholder="Kipiri Village, Gasaibo Sector"
                value={formData.village}
                onChange={handleChange}
                required
                className="h-11"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="farm_size">Farm Size (Estimated Hectares)</Label>
              <Select
                onValueChange={(value) => handleSelectChange("farm_size", value)}
                required
                disabled={isLoading}
                value={formData.farm_size}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select farm size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small (Less than 1 hectare)</SelectItem>
                  <SelectItem value="medium">Medium (1-5 hectares)</SelectItem>
                  <SelectItem value="large">Large (5+ hectares)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="digital_literacy_level">Digital Literacy</Label>
              <Select
                onValueChange={(value) => handleSelectChange("digital_literacy_level", value)}
                required
                disabled={isLoading}
                value={formData.digital_literacy_level}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select literacy level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Can use basic phone features</SelectItem>
                  <SelectItem value="medium">Can use simple apps & internet</SelectItem>
                  <SelectItem value="high">Comfortable with complex apps</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/signup")}
                className="flex-1 h-11"
                disabled={isLoading}
              >
                Back
              </Button>
              <Button type="submit" className="flex-1 h-11 text-base" disabled={isLoading}>
                {isLoading ? "Saving Details..." : "Complete Setup"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="hidden lg:block relative overflow-hidden">
        <img
          src={farmDetailsHero} 
          alt="Beautiful farmland"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        {/* ... */}
      </div>

      {/* ... [Image side remains the same] ... */}
    </div>
  );
};

export default FarmDetails;