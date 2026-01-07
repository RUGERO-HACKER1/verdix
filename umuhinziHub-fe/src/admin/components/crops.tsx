import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { Eye, Edit, Trash2, AlertTriangle, Search, Download, Filter, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getCropsWithFilters, type CropWithFarmer } from "@/services/adminApi";
import { useToast } from "@/components/ui/use-toast";
import { apiFetch } from "@/services/api";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function Crops() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [crops, setCrops] = useState<CropWithFarmer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<CropWithFarmer | null>(null);
  const [editForm, setEditForm] = useState({
    crop_name: "",
    variety: "",
    location: "",
    planting_date: "",
    expected_harvest: "",
    notes: "",
  });
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Fetch crops from API
  useEffect(() => {
    const fetchCrops = async () => {
      if (!token) {
        setError("Not authenticated. Please login.");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await getCropsWithFilters(token, searchTerm);
        setCrops(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching crops:", err);
        setError("Failed to load crops data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCrops();
  }, [token, searchTerm]);

  // Calculate progress based on planting date
  const calculateProgress = (plantingDate: string | null, expectedHarvest: string | null): number => {
    if (!plantingDate || !expectedHarvest) return 0;
    
    const planted = new Date(plantingDate).getTime();
    const harvest = new Date(expectedHarvest).getTime();
    const now = Date.now();
    
    if (now >= harvest) return 100;
    if (now <= planted) return 0;
    
    return Math.floor(((now - planted) / (harvest - planted)) * 100);
  };

  // Determine crop status
  const getCropStatus = (progress: number) => {
    if (progress >= 100) return "Ready";
    if (progress >= 70) return "Almost Ready";
    return "Growing";
  };

  const getStatusColor = (status: string) => {
    if (status === "Ready") return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    if (status === "Almost Ready") return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
  };

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const openEditDialog = (crop: CropWithFarmer) => {
    setEditingCrop(crop);
    setEditForm({
      crop_name: crop.crop_name || "",
      variety: crop.variety || "",
      location: crop.location || "",
      planting_date: crop.planting_date ? crop.planting_date.slice(0, 10) : "",
      expected_harvest: crop.expected_harvest ? crop.expected_harvest.slice(0, 10) : "",
      notes: crop.notes || "",
    });
    setIsEditOpen(true);
  };

  const handleEditChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCrop) return;

    try {
      setEditSubmitting(true);
      const payload = {
        ...editForm,
        planting_date: editForm.planting_date || null,
        expected_harvest: editForm.expected_harvest || null,
      };

      const updated = await apiFetch(`/admin/crops/${editingCrop.id}`, {
        method: "PUT",
        body: payload,
      });

      setCrops((prev) =>
        prev.map((crop) =>
          crop.id === editingCrop.id
            ? { ...crop, ...payload, ...updated }
            : crop
        )
      );

      toast({
        title: "Crop updated",
        description: `${editForm.crop_name} was updated successfully.`,
      });

      setIsEditOpen(false);
      setEditingCrop(null);
    } catch (err: any) {
      console.error("Error updating crop:", err);
      toast({
        title: "Update failed",
        description: err.message || "Unable to update crop. Please try again.",
        variant: "destructive",
      });
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this crop?")) return;
    
    if (!token) return;

    try {
      await apiFetch(`/admin/crops/${id}`, {
        method: 'DELETE',
      });
      
      setCrops((prev) => prev.filter((c) => c.id !== id));
      
      toast({
        title: 'Success',
        description: 'Crop deleted successfully',
      });
    } catch (error: any) {
      console.error('Error deleting crop:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete crop',
        variant: 'destructive',
      });
    }
  };

  const handleExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Crop Name,Variety,Farmer,Location,Planting Date,Expected Harvest,Status"]
        .concat(
          crops.map((c) => {
            const progress = calculateProgress(c.planting_date, c.expected_harvest);
            const status = getCropStatus(progress);
            return `"${c.crop_name}","${c.variety}","${c.farmer_name}","${c.location || 'N/A'}","${c.planting_date || 'N/A'}","${c.expected_harvest || 'N/A'}","${status}"`;
          })
        )
        .join("\n");

    const a = document.createElement("a");
    a.href = encodeURI(csvContent);
    a.download = "crops.csv";
    a.click();
  };

  // Pagination calculations
  const totalPages = Math.ceil(crops.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCrops = crops.slice(startIndex, endIndex);

  // Loading state
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading crops...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-500 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-primary px-4 py-2 rounded-lg text-primary-foreground hover:bg-primary/90"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4 text-foreground">Crops Management</h1>

      {/* Search and Actions */}
      <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search crop by name or farmer"
            value={searchTerm}
            onChange={handleSearch}
            className="pl-10 px-4 py-2 border rounded-md w-full bg-background text-foreground border-input placeholder-muted-foreground"
          />
        </div>
        <div className="flex gap-2">
          <button className="bg-accent text-accent-foreground px-4 py-2 rounded-md text-sm flex items-center gap-2 hover:bg-accent/90">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button
            onClick={handleExport}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm flex items-center gap-2 hover:bg-blue-600/90"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm flex items-center gap-2 hover:bg-primary/90">
            <Plus className="w-4 h-4" />
            Add Crop
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-card rounded-md shadow">
        <table className="min-w-full">
          <thead className="bg-secondary text-left text-sm text-secondary-foreground">
            <tr>
              <th className="px-4 py-3">Crop Name</th>
              <th className="px-4 py-3">Variety</th>
              <th className="px-4 py-3">Farmer</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Planting Date</th>
              <th className="px-4 py-3">Expected Harvest</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paginatedCrops.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-muted-foreground">
                  No crops found
                </td>
              </tr>
            ) : (
              paginatedCrops.map((crop) => {
                const progress = calculateProgress(crop.planting_date, crop.expected_harvest);
                const status = getCropStatus(progress);
                
                return (
                  <tr key={crop.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{crop.crop_name}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{crop.variety}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{crop.farmer_name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{crop.location || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {crop.planting_date 
                        ? new Date(crop.planting_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) 
                        : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {crop.expected_harvest 
                        ? new Date(crop.expected_harvest).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) 
                        : 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{progress}%</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(status)}`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 text-muted-foreground">
                        <button
                          type="button"
                          title="View"
                          className="p-1 hover:text-blue-600 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          className="p-1 hover:text-primary transition-colors"
                          onClick={() => openEditDialog(crop)}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => handleDelete(crop.id)}
                          className="p-1 hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-muted-foreground">
          Showing {paginatedCrops.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, crops.length)} of {crops.length} crops
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-muted-foreground">
            Page {currentPage} of {Math.max(1, totalPages)}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Crop</DialogTitle>
          <DialogDescription>Update crop details and save changes.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="crop_name">Crop Name</Label>
              <Input
                id="crop_name"
                name="crop_name"
                value={editForm.crop_name}
                onChange={handleEditChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="variety">Variety</Label>
              <Input
                id="variety"
                name="variety"
                value={editForm.variety}
                onChange={handleEditChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                value={editForm.location}
                onChange={handleEditChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planting_date">Planting Date</Label>
              <Input
                id="planting_date"
                name="planting_date"
                type="date"
                value={editForm.planting_date}
                onChange={handleEditChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expected_harvest">Expected Harvest</Label>
              <Input
                id="expected_harvest"
                name="expected_harvest"
                type="date"
                value={editForm.expected_harvest}
                onChange={handleEditChange}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              value={editForm.notes}
              onChange={handleEditChange}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={editSubmitting}>
              {editSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
