// src/App.tsx
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { MessageProvider } from "./context/MessageContext";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

// Public pages (Eager load these for speed)
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import FarmDetails from "./pages/FarmDetails";
import Complete from "./pages/Complete";
import NotFound from "./pages/NotFound";

// Lazy Load Admin & User Dashboards
// This prevents a crash in one dashboard from breaking the entire app
const AdminLayout = lazy(() => import("./admin/Layout/layout"));
const AdminDashboard = lazy(() => import("./admin/components/dashboard"));
const Farmer = lazy(() => import("./admin/components/farmer"));
const FarmerDetails = lazy(() => import("./admin/components/FarmerDetails"));
const Crops = lazy(() => import("./admin/components/crops"));
const AIAssistant = lazy(() => import("./admin/components/ai-assistant"));
const Setting = lazy(() => import("./admin/components/settings"));
const AdminNotifications = lazy(() => import("./admin/components/Notification"));
const AdminManagement = lazy(() => import("./admin/components/admin-management"));
const Messages = lazy(() => import("./admin/components/messages"));

const UserLayout = lazy(() => import("./components/layout/Layout"));
// NOTE: Context providers are tricky to lazy load. We will keep CropsProvider eager imported for now to be safe, 
// but the routes inside can be lazy.
import { CropsProvider as EagerCropsProvider } from "./context/CropsContext";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const TotalCrops = lazy(() => import("./pages/TotalCrops"));
const ActiveCrops = lazy(() => import("./pages/ActiveCrops"));
const MyCrops = lazy(() => import("./pages/MyCrops"));
const UserAIAssistant = lazy(() => import("./pages/AiAssistant"));
const Profile = lazy(() => import("./pages/Profile"));
const AddCrop = lazy(() => import("./pages/AddCrop"));
const DaysActive = lazy(() => import("./pages/DaysActive"));
const UserMessages = lazy(() => import("./pages/Messages"));
const Notifications = lazy(() => import("./pages/Notifications"));
const CropDetails = lazy(() => import("./pages/CropDetails")); // New Route

const queryClient = new QueryClient();

// Loading fallback
const PageLoader = () => (
  <div className="h-screen w-full flex items-center justify-center bg-background">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary> {/* Added ErrorBoundary */}
      <ThemeProvider defaultTheme="dark" storageKey="umuhinzihub-theme">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <NotificationProvider>
                <MessageProvider>
                  <EagerCropsProvider>
                    <Suspense fallback={<PageLoader />}>
                      <Routes>
                        {/* --- Public pages --- */}
                        <Route path="/" element={<Index />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/farm-details" element={<FarmDetails />} />
                        <Route path="/complete" element={<Complete />} />

                        {/* --- User dashboard (Lydia's) --- */}
                        <Route path="/user" element={<UserLayout />}>
                          <Route index element={<Dashboard />} />
                          <Route path="total-crops" element={<TotalCrops />} />
                          <Route path="active-crops" element={<ActiveCrops />} />
                          <Route path="my-crops" element={<MyCrops />} />
                          <Route path="notifications" element={<Notifications />} />
                          <Route path="messages" element={<UserMessages />} />
                          <Route path="ai-assistant" element={<UserAIAssistant />} />
                          <Route path="profile" element={<Profile />} />
                          <Route path="add-crop" element={<AddCrop />} />
                          <Route path="days-active" element={<DaysActive />} />
                          <Route path="crops/:id" element={<CropDetails />} /> {/* Dynamic Route */}
                        </Route>

                        {/* --- Admin dashboard (yours) --- */}
                        <Route path="/admin" element={<AdminLayout />}>
                          <Route index element={<AdminDashboard />} />
                          <Route path="farmers" element={<Farmer />} />
                          <Route path="farmers/:id" element={<FarmerDetails />} />
                          <Route path="crops" element={<Crops />} />
                          <Route path="messages" element={<Messages />} />
                          <Route path="ai-assistant" element={<AIAssistant />} />
                          <Route path="admin-management" element={<AdminManagement />} />
                          <Route path="settings" element={<Setting />} />
                          <Route path="notifications" element={<AdminNotifications />} />
                        </Route>

                        {/* --- Fallback --- */}
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </EagerCropsProvider>
                </MessageProvider>
              </NotificationProvider>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);

export default App;