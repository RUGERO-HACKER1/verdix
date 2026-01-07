import { useState, useEffect } from "react";
import { UserPlus, Trash2, Shield, Mail, User, Search, AlertTriangle } from "lucide-react";
import { apiFetch } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/context/AuthContext";

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export default function AdminManagement() {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Form state
  const [newAdmin, setNewAdmin] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Fetch all admins
  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const response = await apiFetch<{ users: Admin[] }>("/auth/users");
      // Filter only admin users
      const adminUsers = response.users.filter((u) => u.role === "admin");
      setAdmins(adminUsers);
      setLoading(false);
    } catch (error: any) {
      console.error("Error fetching admins:", error);
      toast({
        title: "Error",
        description: "Failed to load admins",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  // Handle add admin
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
      toast({
        title: "Validation Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    if (newAdmin.password !== newAdmin.confirmPassword) {
      toast({
        title: "Validation Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (newAdmin.password.length < 6) {
      toast({
        title: "Validation Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: {
          name: newAdmin.name,
          email: newAdmin.email,
          password: newAdmin.password,
          role: "admin",
        },
      });

      toast({
        title: "Success",
        description: "Admin added successfully",
      });

      // Reset form
      setNewAdmin({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
      setShowAddForm(false);
      fetchAdmins();
    } catch (error: any) {
      console.error("Error adding admin:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add admin",
        variant: "destructive",
      });
    }
  };

  // Handle delete admin
  const handleDeleteAdmin = async (adminId: string) => {
    if (adminId === user?.id) {
      toast({
        title: "Error",
        description: "You cannot delete your own account",
        variant: "destructive",
      });
      return;
    }

    if (!window.confirm("Are you sure you want to delete this admin?")) {
      return;
    }

    try {
      await apiFetch(`/auth/users/${adminId}`, {
        method: "DELETE",
      });

      toast({
        title: "Success",
        description: "Admin deleted successfully",
      });

      fetchAdmins();
    } catch (error: any) {
      console.error("Error deleting admin:", error);
      toast({
        title: "Error",
        description: "Failed to delete admin",
        variant: "destructive",
      });
    }
  };

  // Filter admins based on search
  const filteredAdmins = admins.filter(
    (admin) =>
      admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Loading state
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admins...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage admin users and permissions
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition"
        >
          <UserPlus size={20} />
          Add Admin
        </button>
      </div>

      {/* Add Admin Form */}
      {showAddForm && (
        <div className="bg-card p-6 rounded-xl border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Add New Admin</h2>
          <form onSubmit={handleAddAdmin} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  className="w-full bg-background border border-input rounded-lg p-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  className="w-full bg-background border border-input rounded-lg p-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="admin@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  className="w-full bg-background border border-input rounded-lg p-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Min 6 characters"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={newAdmin.confirmPassword}
                  onChange={(e) =>
                    setNewAdmin({ ...newAdmin, confirmPassword: e.target.value })
                  }
                  className="w-full bg-background border border-input rounded-lg p-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Re-enter password"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition"
              >
                Add Admin
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/80 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Search admins by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary placeholder-muted-foreground"
          />
        </div>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-3 rounded-lg">
              <Shield className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Admins</p>
              <h3 className="text-2xl font-bold text-foreground">{admins.length}</h3>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
              <User className="text-green-600 dark:text-green-300" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active</p>
              <h3 className="text-2xl font-bold text-foreground">{admins.length}</h3>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
              <Mail className="text-blue-600 dark:text-blue-300" size={24} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Verified</p>
              <h3 className="text-2xl font-bold text-foreground">{admins.length}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Admins Table */}
      <div className="bg-card p-6 rounded-xl border border-border">
        <h2 className="text-xl font-semibold text-foreground mb-4">All Admins</h2>
        {filteredAdmins.length === 0 ? (
          <div className="text-center py-12">
            <AlertTriangle className="mx-auto text-muted-foreground mb-4" size={48} />
            <p className="text-muted-foreground">No admins found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 text-muted-foreground font-medium">Name</th>
                  <th className="pb-3 text-muted-foreground font-medium">Email</th>
                  <th className="pb-3 text-muted-foreground font-medium">Role</th>
                  <th className="pb-3 text-muted-foreground font-medium">Joined</th>
                  <th className="pb-3 text-muted-foreground font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.map((admin) => (
                  <tr key={admin.id} className="border-b border-border">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                          <User size={20} className="text-primary-foreground" />
                        </div>
                        <span className="font-medium text-foreground">{admin.name}</span>
                        {admin.id === user?.id && (
                          <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 px-2 py-1 rounded-full">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 text-muted-foreground">{admin.email}</td>
                    <td className="py-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                        Admin
                      </span>
                    </td>
                    <td className="py-4 text-muted-foreground">
                      {new Date(admin.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4">
                      {admin.id !== user?.id && (
                        <button
                          onClick={() => handleDeleteAdmin(admin.id)}
                          className="text-destructive hover:text-destructive/80 transition p-2 hover:bg-destructive/10 rounded-lg"
                          title="Delete admin"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
