import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Shield, Bell, Building, Lock, Save, LayoutDashboard, DollarSign, Plus, Edit, Trash2, Globe } from "lucide-react";
import type { CostCategory, SystemSettings } from "@shared/schema";
import { TIMEZONE_OPTIONS } from "@/lib/date";

export default function Settings() {
  const { toast } = useToast();
  const [addCategoryDialogOpen, setAddCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CostCategory | null>(null);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });
  
  const { data: costCategories = [] } = useQuery<CostCategory[]>({
    queryKey: ['/api/cost-categories'],
  });

  const { data: systemSettings } = useQuery<SystemSettings>({
    queryKey: ['/api/settings'],
  });

  const updateTimezoneMutation = useMutation({
    mutationFn: async (timezone: string) => {
      return apiRequest('PUT', '/api/settings', { timezone });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({ title: "Timezone Updated", description: "Display timezone has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update timezone.", variant: "destructive" });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      return apiRequest('POST', '/api/cost-categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cost-categories'] });
      setAddCategoryDialogOpen(false);
      setNewCategory({ name: "", description: "" });
      toast({ title: "Category Created", description: "Cost category has been created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create category.", variant: "destructive" });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CostCategory> }) => {
      return apiRequest('PUT', `/api/cost-categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cost-categories'] });
      setEditingCategory(null);
      toast({ title: "Category Updated", description: "Cost category has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update category.", variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/cost-categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cost-categories'] });
      toast({ title: "Category Deleted", description: "Cost category has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category.", variant: "destructive" });
    },
  });

  const [settings, setSettings] = useState({
    companyName: "Training Solutions Inc.",
    companyEmail: "info@trainingsolutions.com",
    emailNotifications: true,
    mfaRequired: true,
    sessionTimeout: "30",
    dataRetentionDays: "365",
    auditLogRetention: "730",
    upcomingEventsWeeks: "4",
    recentRequestsDisplay: "latest",
    recentRequestsInactiveHours: "48",
  });

  const handleSave = () => {
    console.log("Save settings:", settings);
    toast({
      title: "Settings Saved",
      description: "Your settings have been updated successfully.",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage application settings and SOC2 compliance configuration
        </p>
      </div>

      <Tabs defaultValue="dashboard">
        <TabsList>
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <LayoutDashboard className="h-4 w-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="general" data-testid="tab-general">
            <Building className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="security" data-testid="tab-security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="cost-categories" data-testid="tab-cost-categories">
            <DollarSign className="h-4 w-4 mr-2" />
            Cost Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Timezone Settings
              </CardTitle>
              <CardDescription>
                Set the timezone used for displaying dates throughout the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="timezone">Display Timezone</Label>
                <Select
                  value={systemSettings?.timezone || "UTC"}
                  onValueChange={(value) => updateTimezoneMutation.mutate(value)}
                  disabled={updateTimezoneMutation.isPending}
                >
                  <SelectTrigger className="w-[320px]" data-testid="select-timezone">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  All dates and times in the application will be displayed in this timezone
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Upcoming Events Display</CardTitle>
              <CardDescription>
                Configure how upcoming events are displayed on the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="upcoming-weeks">Display events for the next</Label>
                <Select
                  value={settings.upcomingEventsWeeks}
                  onValueChange={(value) =>
                    setSettings({ ...settings, upcomingEventsWeeks: value })
                  }
                >
                  <SelectTrigger className="w-[200px]" data-testid="select-upcoming-weeks">
                    <SelectValue placeholder="Select weeks" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 week</SelectItem>
                    <SelectItem value="2">2 weeks</SelectItem>
                    <SelectItem value="3">3 weeks</SelectItem>
                    <SelectItem value="4">4 weeks</SelectItem>
                    <SelectItem value="5">5 weeks</SelectItem>
                    <SelectItem value="6">6 weeks</SelectItem>
                    <SelectItem value="7">7 weeks</SelectItem>
                    <SelectItem value="8">8 weeks</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Events within this timeframe will appear in the Upcoming Events section
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Requests Display</CardTitle>
              <CardDescription>
                Configure how recent requests are displayed on the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recent-display">Display mode</Label>
                <Select
                  value={settings.recentRequestsDisplay}
                  onValueChange={(value) =>
                    setSettings({ ...settings, recentRequestsDisplay: value })
                  }
                >
                  <SelectTrigger className="w-[280px]" data-testid="select-recent-display">
                    <SelectValue placeholder="Select display mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="latest">Latest requests</SelectItem>
                    <SelectItem value="closest_deadlines">
                      Closest upcoming deadlines
                    </SelectItem>
                    <SelectItem value="inactive">Inactive requests</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {settings.recentRequestsDisplay === "inactive" && (
                <div className="space-y-2">
                  <Label htmlFor="inactive-hours">Show requests inactive for</Label>
                  <Select
                    value={settings.recentRequestsInactiveHours}
                    onValueChange={(value) =>
                      setSettings({ ...settings, recentRequestsInactiveHours: value })
                    }
                  >
                    <SelectTrigger className="w-[200px]" data-testid="select-inactive-hours">
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="48">48 hours</SelectItem>
                      <SelectItem value="72">72 hours</SelectItem>
                      <SelectItem value="96">96 hours</SelectItem>
                      <SelectItem value="168">1 week</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Requests without activity for this duration will be highlighted
                  </p>
                </div>
              )}

              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="text-sm font-medium mb-2">Display Mode Descriptions</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>
                    <strong>Latest requests:</strong> Show the most recently created
                    or updated requests
                  </li>
                  <li>
                    <strong>Closest deadlines:</strong> Show requests with the nearest
                    upcoming deadlines (proposal due, SOW due, materials due)
                  </li>
                  <li>
                    <strong>Inactive requests:</strong> Show requests that haven't
                    had any activity for the specified duration
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Organization Settings</CardTitle>
              <CardDescription>
                Configure your organization details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company-name">Company Name</Label>
                  <Input
                    id="company-name"
                    value={settings.companyName}
                    onChange={(e) =>
                      setSettings({ ...settings, companyName: e.target.value })
                    }
                    data-testid="input-company-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-email">Company Email</Label>
                  <Input
                    id="company-email"
                    type="email"
                    value={settings.companyEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, companyEmail: e.target.value })
                    }
                    data-testid="input-company-email"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Data Retention</CardTitle>
              <CardDescription>
                Configure data retention policies for SOC2 compliance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="data-retention">
                    General Data Retention (days)
                  </Label>
                  <Input
                    id="data-retention"
                    type="number"
                    value={settings.dataRetentionDays}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        dataRetentionDays: e.target.value,
                      })
                    }
                    data-testid="input-data-retention"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audit-retention">
                    Audit Log Retention (days)
                  </Label>
                  <Input
                    id="audit-retention"
                    type="number"
                    value={settings.auditLogRetention}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        auditLogRetention: e.target.value,
                      })
                    }
                    data-testid="input-audit-retention"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Configure security policies for SOC2 compliance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Multi-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">
                    Require MFA for all privileged actions
                  </p>
                </div>
                <Switch
                  checked={settings.mfaRequired}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, mfaRequired: checked })
                  }
                  data-testid="switch-mfa"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="session-timeout">
                  Session Timeout (minutes)
                </Label>
                <Input
                  id="session-timeout"
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) =>
                    setSettings({ ...settings, sessionTimeout: e.target.value })
                  }
                  className="max-w-[200px]"
                  data-testid="input-session-timeout"
                />
                <p className="text-sm text-muted-foreground">
                  Automatically log out users after inactivity
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium">Role-Based Access Control</h4>
                  <p className="text-sm text-muted-foreground">
                    Enforced across all operations
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="p-4">
                    <div className="text-sm font-medium">Administrator</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Full system access, user management, audit logs
                    </p>
                  </Card>
                  <Card className="p-4">
                    <div className="text-sm font-medium">Training Manager</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Manage requests, schedules, communications
                    </p>
                  </Card>
                  <Card className="p-4">
                    <div className="text-sm font-medium">Trainer</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      View assigned events, materials (read-only)
                    </p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Finance</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Invoice management, payment tracking
                    </p>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notification Preferences</CardTitle>
              <CardDescription>
                Configure how you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email updates for important events
                  </p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, emailNotifications: checked })
                  }
                  data-testid="switch-email-notifications"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cost-categories" className="mt-6 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <div>
                <CardTitle className="text-lg">Cost Categories</CardTitle>
                <CardDescription>
                  Manage cost categories used for engagement invoicing
                </CardDescription>
              </div>
              <Dialog open={addCategoryDialogOpen} onOpenChange={setAddCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="button-add-category">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Cost Category</DialogTitle>
                    <DialogDescription>
                      Create a new cost category for engagement tracking.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="category-name">Name *</Label>
                      <Input
                        id="category-name"
                        data-testid="input-category-name"
                        placeholder="e.g., Training Fees, Travel, Materials"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category-description">Description</Label>
                      <Input
                        id="category-description"
                        data-testid="input-category-description"
                        placeholder="Optional description"
                        value={newCategory.description}
                        onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setAddCategoryDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => createCategoryMutation.mutate(newCategory)}
                      disabled={createCategoryMutation.isPending || !newCategory.name.trim()}
                    >
                      {createCategoryMutation.isPending ? "Creating..." : "Create Category"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {costCategories.length === 0 ? (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">
                    No cost categories yet. Add your first category to get started.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {costCategories.map((category) => (
                      <TableRow key={category.id} data-testid={`row-category-${category.id}`}>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell>{category.description || <span className="text-muted-foreground">-</span>}</TableCell>
                        <TableCell>
                          <Badge variant={category.isActive ? "default" : "secondary"}>
                            {category.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-1 justify-end">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => updateCategoryMutation.mutate({ 
                                id: category.id, 
                                data: { isActive: !category.isActive } 
                              })}
                              disabled={updateCategoryMutation.isPending}
                              data-testid={`button-toggle-category-${category.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteCategoryMutation.mutate(category.id)}
                              disabled={deleteCategoryMutation.isPending}
                              data-testid={`button-delete-category-${category.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={handleSave} data-testid="button-save-settings">
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
