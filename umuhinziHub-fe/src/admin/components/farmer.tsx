// src/admin/components/farmer.tsx

import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { Eye, Edit, Trash2, Plus, Search, Filter, Download, CheckCircle, XCircle, Clock, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { User } from "@/services/adminApi";
import { apiFetch } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function Farmers() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [farmers, setFarmers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalFarmers, setTotalFarmers] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'denied'>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [denyDialogOpen, setDenyDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [denialReason, setDenialReason] = useState('');

  const ITEMS_PER_PAGE = 10;

  // Fetch farmers from API
  useEffect(() => {
    const fetchFarmers = async () => {
      if (!token) {
        setError("Not authenticated. Please login.");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Use new API endpoint that supports status filtering
        const endpoint = activeTab === 'all' 
          ? '/admin/users' 
          : `/admin/users?status=${activeTab}`;
        
        const response = await apiFetch<{ users: User[]; count: number }>(endpoint);
        
        setFarmers(response.users);
        setTotalFarmers(response.count);
        setTotalPages(Math.ceil(response.count / ITEMS_PER_PAGE));
        setError(null);
      } catch (err) {
        console.error("Error fetching farmers:", err);
        setError("Failed to load farmers data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchFarmers();
  }, [searchTerm, token, activeTab]);

  // Handlers
  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleView = (id: string | number) => {
    navigate(`/admin/farmers/${id}`);
  };

  const handleEdit = (id: string | number) => {
    alert(`Editing farmer ID: ${id}`);
  };

  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Are you sure you want to delete this farmer? This will also delete all their crops.")) return;
    
    if (!token) return;

    try {
      await apiFetch(`/admin/users/${id}`, {
        method: 'DELETE',
      });
      
      setFarmers((prev) => prev.filter((f) => f.id !== id));
      setTotalFarmers(prev => prev - 1);
      
      toast({
        title: 'Success',
        description: 'Farmer deleted successfully',
      });
    } catch (error: any) {
      console.error('Error deleting farmer:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.error || error.message || 'Failed to delete farmer',
        variant: 'destructive',
      });
    }
  };

  const handleExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Name,Email,Role,Created At"]
        .concat(
          farmers.map(
            (f) => `${f.name},${f.email},${f.role},${f.created_at}`
          )
        )
        .join("\n");

    const a = document.createElement("a");
    a.href = encodeURI(csvContent);
    a.download = "farmers.csv";
    a.click();
  };

  const handleApprove = async (userId: string) => {
    try {
      setActionLoading(userId);
      await apiFetch(`/admin/users/${userId}/approve`, { method: 'POST' });
      
      toast({
        title: 'User Approved',
        description: 'The user has been approved successfully',
      });
      
      // Refresh the list
      setFarmers(prev => prev.filter(f => f.id !== userId));
      setTotalFarmers(prev => prev - 1);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to approve user',
        variant: 'destructive',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDenyClick = (user: User) => {
    setSelectedUser(user);
    setDenialReason('');
    setDenyDialogOpen(true);
  };

  const handleDenyConfirm = async () => {
    if (!selectedUser) return;

    try {
      setActionLoading(selectedUser.id);
      await apiFetch(`/admin/users/${selectedUser.id}/deny`, {
        method: 'POST',
        body: { reason: denialReason },
      });

      toast({
        title: 'User Denied',
        description: 'The user registration has been denied',
      });

      setDenyDialogOpen(false);
      setSelectedUser(null);
      setDenialReason('');
      
      // Refresh the list
      setFarmers(prev => prev.filter(f => f.id !== selectedUser.id));
      setTotalFarmers(prev => prev - 1);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to deny user',
        variant: 'destructive',
      });
    } finally {
      setActionLoading(null);
    }
  };

  // Filter farmers based on search term
  const filteredFarmers = farmers.filter((farmer) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      farmer.name?.toLowerCase().includes(search) ||
      farmer.email?.toLowerCase().includes(search)
    );
  });

  // Pagination calculations
  const totalFilteredPages = Math.ceil(filteredFarmers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedFarmers = filteredFarmers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  // ===== UI =====

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading farmers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-destructive/10 text-destructive border border-destructive/30 px-4 py-3 rounded">
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4 text-foreground">
        Farmers Management
      </h1>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          All Users
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-yellow-600 text-white'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Approval
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'approved'
              ? 'bg-green-600 text-white'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Approved
        </button>
        <button
          onClick={() => setActiveTab('denied')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'denied'
              ? 'bg-red-600 text-white'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          <XCircle className="w-4 h-4" />
          Denied
        </button>
      </div>

      {/* Search and Actions */}
      <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name or district"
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
            Add Farmer
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-card rounded-md shadow">
          <thead className="bg-secondary text-left text-sm text-secondary-foreground">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Joined Date</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFarmers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-muted-foreground">
                  No farmers found
                </td>
              </tr>
            ) : (
              paginatedFarmers.map((f) => (
                <tr
                  key={f.id}
                  className="border-t text-sm cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => handleView(f.id)}
                >
                  <td className="px-4 py-2">{f.name || "N/A"}</td>
                  <td className="px-4 py-2">{f.email}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        f.role === "admin"
                          ? "bg-purple-500/10 text-purple-500"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {f.role}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${
                        (f as any).status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : (f as any).status === "approved"
                          ? "bg-green-100 text-green-700"
                          : (f as any).status === "denied"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {(f as any).status === "pending" && <Clock className="w-3 h-3" />}
                      {(f as any).status === "approved" && <CheckCircle className="w-3 h-3" />}
                      {(f as any).status === "denied" && <XCircle className="w-3 h-3" />}
                      {(f as any).status || "approved"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {new Date(f.created_at).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric' 
                    })}
                  </td>
                  <td className="px-4 py-2">
                    {(f as any).status === 'pending' ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          title="Approve"
                          className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center gap-1 disabled:opacity-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApprove(f.id);
                          }}
                          disabled={actionLoading === f.id}
                        >
                          <UserCheck className="w-3 h-3" />
                          Approve
                        </button>
                        <button
                          type="button"
                          title="Deny"
                          className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors flex items-center gap-1 disabled:opacity-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDenyClick(f);
                          }}
                          disabled={actionLoading === f.id}
                        >
                          <XCircle className="w-3 h-3" />
                          Deny
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2 text-muted-foreground">
                        <button
                          type="button"
                          title="View"
                          className="p-1 hover:text-blue-600 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleView(f.id);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          className="p-1 hover:text-primary transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(f.id);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className="p-1 hover:text-destructive transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(f.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-muted-foreground">
          Showing {paginatedFarmers.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, filteredFarmers.length)} of {filteredFarmers.length} farmers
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
            Page {currentPage} of {Math.max(1, totalFilteredPages)}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalFilteredPages, p + 1))}
            disabled={currentPage === totalFilteredPages || totalFilteredPages === 0}
            className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
          >
            Next
          </button>
        </div>
      </div>

      {/* Deny User Dialog */}
      <Dialog open={denyDialogOpen} onOpenChange={setDenyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deny User Registration</DialogTitle>
            <DialogDescription>
              You are about to deny the registration for {selectedUser?.name} ({selectedUser?.email}).
              Please provide a reason for the denial.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="reason" className="text-sm font-medium">Reason for Denial</label>
              <Textarea
                id="reason"
                placeholder="e.g., Invalid credentials, suspicious activity, etc."
                value={denialReason}
                onChange={(e) => setDenialReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDenyDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDenyConfirm}
              disabled={!denialReason.trim() || actionLoading === selectedUser?.id}
            >
              Confirm Denial
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
