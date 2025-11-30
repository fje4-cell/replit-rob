import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "../AppSidebar";

export default function AppSidebarExample() {
  return (
    <SidebarProvider>
      <AppSidebar userRole="admin" userName="Sarah Chen" />
    </SidebarProvider>
  );
}
