import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Trash2,
  Sprout,
  Loader2,
  AlertTriangle,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/services/api";
import type { Crop, User } from "@/services/adminApi";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type DetailedUser = User & { updated_at?: string; status?: string };

interface FarmerResponse {
  user?: User;
}

export default function FarmerDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { toast } = useToast();

  const [farmer, setFarmer] = useState<DetailedUser | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [denyDialogOpen, setDenyDialogOpen] = useState(false);
  const [denyReason, setDenyReason] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);

      try {
        const fetchedFarmer = await fetchFarmerById(id);
        setFarmer(fetchedFarmer);

        let farmerCrops: Crop[] = [];
        try {
          farmerCrops = await apiFetch<Crop[]>(`/admin/crops?userId=${id}`);
        } catch {
          const allCrops = await apiFetch<Crop[]>(`/admin/crops`);
          farmerCrops = allCrops.filter((crop) => crop.user_id === id);
        }
        setCrops(farmerCrops);
        setError(null);
      } catch (err) {
        console.error("Failed to load farmer details:", err);
        setError("Unable to load farmer details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const refreshFarmer = async () => {
    if (!id) return;
    try {
      const fetchedFarmer = await fetchFarmerById(id);
      setFarmer(fetchedFarmer);
    } catch (err) {
      console.error("Failed to refresh farmer:", err);
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await apiFetch(`/admin/users/${id}/approve`, { method: "POST" });
      toast({
        title: "Farmer Approved",
        description: "The farmer has been approved successfully.",
      });
      await refreshFarmer();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to approve farmer",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm("Delete this farmer and all related data? This cannot be undone.")) return;

    try {
      setActionLoading(true);
      await apiFetch(`/admin/users/${id}`, { method: "DELETE" });
      toast({
        title: "Farmer Deleted",
        description: "The farmer record has been removed.",
      });
      navigate("/admin/farmers");
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to delete farmer",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeny = async () => {
    if (!id) return;
    try {
      setActionLoading(true);
      await apiFetch(`/admin/users/${id}/deny`, {
        method: "POST",
        body: { reason: denyReason },
      });
      toast({
        title: "Farmer Denied",
        description: "The farmer request has been denied.",
      });
      setDenyDialogOpen(false);
      setDenyReason("");
      await refreshFarmer();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to deny farmer",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleMessage = () => {
    if (!farmer) return;
    navigate("/admin/messages", { state: { recipient: farmer } });
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading farmer details...</p>
        </div>
      </div>
    );
  }

  if (error || !farmer) {
    return (
      <div className="p-6 space-y-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded-lg">
          {error || "Farmer not found"}
        </div>
      </div>
    );
  }

  const status = farmer.status ?? "approved";
  const statusClasses =
    status === "pending"
      ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      : status === "denied"
      ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";

  return (
    <div className="p-6 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to farmers
      </button>

      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">{farmer.name || "Unnamed Farmer"}</h1>
          <p className="text-muted-foreground">Joined {new Date(farmer.created_at).toLocaleDateString()}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusClasses}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Farmer Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Email</p>
                  <p className="text-sm text-foreground">{farmer.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Phone</p>
                  <p className="text-sm text-foreground">{farmer.phone || "Not set"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Location</p>
                  <p className="text-sm text-foreground">{farmer.location || "Not provided"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Member since</p>
                  <p className="text-sm text-foreground">
                    {new Date(farmer.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Active Crops ({crops.length})</h2>
              <Button variant="secondary" size="sm" onClick={() => navigate("/admin/crops", { state: { userId: id } })}>
                Manage Crops
              </Button>
            </div>
            {crops.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Sprout className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                <p>No crops associated with this farmer yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {crops.map((crop) => (
                  <div
                    key={crop.id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-secondary/40 rounded-lg px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-foreground">{crop.crop_name}</p>
                      <p className="text-xs text-muted-foreground">Variety: {crop.variety || "N/A"}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Planted {new Date(crop.planting_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </div>
                  </div>
                ))}
              </div>
            )
            }
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Actions</h2>
            <p className="text-sm text-muted-foreground">
              Approve, deny or remove this farmer. These actions update the farmer&apos;s access immediately.
            </p>
            <div className="space-y-2">
              {status === "pending" && (
                <Button onClick={handleApprove} disabled={actionLoading} className="w-full flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  Approve Farmer
                </Button>
              )}
              {status !== "denied" && (
                <Button
                  variant="secondary"
                  onClick={() => setDenyDialogOpen(true)}
                  disabled={actionLoading}
                  className="w-full flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Deny Access
                </Button>
              )}
              <Button
                variant="outline"
                onClick={handleMessage}
                className="w-full flex items-center gap-2 border-blue-500 text-blue-500 hover:bg-blue-500/10"
              >
                <Mail className="w-4 h-4" />
                Send Message
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={actionLoading}
                className="w-full flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Farmer
              </Button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Summary</h2>
            <div className="space-y-2 text-sm">
              <p className="flex justify-between">
                <span className="text-muted-foreground">Role</span>
                <span className="font-medium text-foreground">{farmer.role}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">Total Crops</span>
                <span className="font-medium text-foreground">{crops.length}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium text-foreground capitalize">{status}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">Last Updated</span>
                <span className="font-medium text-foreground">
                  {farmer.updated_at
                    ? new Date(farmer.updated_at).toLocaleDateString()
                    : new Date(farmer.created_at).toLocaleDateString()}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={denyDialogOpen} onOpenChange={setDenyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deny Farmer</DialogTitle>
            <DialogDescription>
              Provide a short explanation that will be recorded with this action.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              placeholder="Reason for denying access..."
              rows={4}
              value={denyReason}
              onChange={(e) => setDenyReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDenyDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeny}
              disabled={!denyReason.trim() || actionLoading}
            >
              Confirm Denial
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

async function fetchFarmerById(id: string): Promise<DetailedUser> {
  try {
    const response = await apiFetch<User | FarmerResponse>(`/admin/users/${id}`);
    return ((response as FarmerResponse).user ?? (response as User)) as DetailedUser;
  } catch (error: any) {
    const isNotFound =
      error?.message?.includes("404") ||
      error?.message?.toLowerCase?.().includes("not found");

    if (!isNotFound) {
      throw error;
    }

    // Fallback to auth endpoint
    const allUsers = await apiFetch<{ users: User[] }>("/auth/users");
    const match = allUsers.users.find((u) => u.id === id);
    if (match) {
      return match as DetailedUser;
    }

    throw error;
  }
}
