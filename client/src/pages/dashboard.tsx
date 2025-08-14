import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { LucideFeather, Plus, Search, User, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Record } from "@shared/schema";
import { RecordCard } from "@/components/record-card";
import { RecordModal } from "@/components/record-modal";
import { DeleteModal } from "@/components/delete-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Record | null>(null);
  const [deleteRecordId, setDeleteRecordId] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Fetch records
  const { data: records = [], isLoading: recordsLoading } = useQuery({
    queryKey: ['/api/records', searchQuery],
    queryFn: async () => {
      const url = searchQuery ? `/api/records?search=${encodeURIComponent(searchQuery)}` : '/api/records';
      const response = await fetch(url, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch records');
      return response.json();
    },
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['/api/stats'],
    queryFn: async () => {
      const response = await fetch('/api/stats', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    },
  });

  // Create/Update record mutation
  const recordMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = editingRecord ? `/api/records/${editingRecord._id.toString()}` : '/api/records';
      const method = editingRecord ? 'PUT' : 'POST';
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/records'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: "Success",
        description: editingRecord ? "Record updated successfully" : "Record created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save record",
        variant: "destructive",
      });
    },
  });

  // Delete record mutation
  const deleteMutation = useMutation({
    mutationFn: async (recordId: string) => {
      await apiRequest('DELETE', `/api/records/${recordId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/records'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: "Success",
        description: "Record deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete record",
        variant: "destructive",
      });
    },
  });

  const handleCreateRecord = () => {
    setEditingRecord(null);
    setIsRecordModalOpen(true);
  };

  const handleEditRecord = (record: Record) => {
    setEditingRecord(record);
    setIsRecordModalOpen(true);
  };

  const handleDeleteRecord = (recordId: string) => {
    setDeleteRecordId(recordId);
    setIsDeleteModalOpen(true);
  };

  const handleSaveRecord = async (data: any) => {
    await recordMutation.mutateAsync(data);
  };

  const handleConfirmDelete = async () => {
    if (deleteRecordId) {
      await deleteMutation.mutateAsync(deleteRecordId);
      setIsDeleteModalOpen(false);
      setDeleteRecordId(null);
    }
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Signed out",
      description: "You have been successfully signed out.",
    });
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-user-menu]')) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showUserMenu]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center mr-3">
                <LucideFeather className="text-white text-sm" size={16} />
              </div>
              <h1 className="text-xl font-semibold text-slate-900">Record Writer Hub</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600" data-testid="text-username">
                {user?.fullName}
              </span>
              <div className="relative" data-user-menu>
                <button
                  className="h-8 w-8 bg-slate-200 rounded-full flex items-center justify-center hover:bg-slate-300 transition-colors"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  data-testid="button-user-menu"
                >
                  <User className="text-slate-600 text-sm" size={16} />
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1" data-testid="menu-user">
                    <a href="#" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                      Profile
                    </a>
                    <a href="#" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                      Settings
                    </a>
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      data-testid="button-logout"
                    >
                      <LogOut className="inline mr-2" size={14} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Your Records</h2>
                <p className="text-slate-600 mt-1" data-testid="text-record-count">
                  {records.length} records total
                </p>
              </div>
              <Button onClick={handleCreateRecord} data-testid="button-new-record">
                <Plus className="mr-2" size={16} />
                New Record
              </Button>
            </div>

            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search records..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
              </div>
            </div>

            {/* Records Grid */}
            {recordsLoading ? (
              <div className="text-center py-12">
                <p className="text-slate-600">Loading records...</p>
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12" data-testid="empty-state">
                <div className="mx-auto h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <LucideFeather className="text-slate-400 text-3xl" size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">No records yet</h3>
                <p className="text-slate-600 mb-4">Get started by creating your first record</p>
                <Button onClick={handleCreateRecord} data-testid="button-create-first">
                  <Plus className="mr-2" size={16} />
                  Create Record
                </Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {records.map((record: Record) => (
                  <RecordCard
                    key={record._id.toString()}
                    record={record}
                    onEdit={handleEditRecord}
                    onDelete={handleDeleteRecord}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-80">
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <h3 className="font-semibold text-slate-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Total Records</span>
                  <span className="font-semibold text-slate-900" data-testid="stat-total">
                    {stats?.totalRecords || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">This Week</span>
                  <span className="font-semibold text-slate-900" data-testid="stat-week">
                    {stats?.thisWeek || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Categories</span>
                  <span className="font-semibold text-slate-900" data-testid="stat-categories">
                    {stats?.categories || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Categories Filter */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 mt-6">
              <h3 className="font-semibold text-slate-900 mb-4">Categories</h3>
              <div className="space-y-2">
                <button className="w-full text-left px-3 py-2 rounded-md text-sm font-medium bg-primary-50 text-primary">
                  All Records
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-50">
                  Work
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-50">
                  Personal
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-50">
                  Meetings
                </button>
                <button className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-50">
                  Ideas
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <RecordModal
        isOpen={isRecordModalOpen}
        onClose={() => {
          setIsRecordModalOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveRecord}
        record={editingRecord}
        isLoading={recordMutation.isPending}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteRecordId(null);
        }}
        onConfirm={handleConfirmDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
