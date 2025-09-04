import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Utensils, ShoppingCart, ChefHat, Clock, Flame, CheckCircle, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import OrderCard from "@/components/order-card";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import type { OrderWithDetails } from "@shared/schema";

export default function Kitchen() {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const { data: orders, isLoading } = useQuery<OrderWithDetails[]>({
    queryKey: ["/api/orders", selectedStatus === "all" ? "" : selectedStatus],
    queryFn: async () => {
      const url = selectedStatus === "all" ? "/api/orders" : `/api/orders?status=${selectedStatus}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      return response.json();
    },
  });

  const { data: stats } = useQuery<{
    pendingOrders: number;
    inProgressOrders: number;
    completedToday: number;
    todayRevenue: number;
  }>({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      const response = await fetch("/api/stats");
      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      return await apiRequest("PATCH", `/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });

  const handleStatusUpdate = (orderId: string, newStatus: string) => {
    updateOrderStatusMutation.mutate({ orderId, status: newStatus });
  };

  const statusTabs = [
    { key: "all", label: "All Orders" },
    { key: "pending", label: "Pending" },
    { key: "preparing", label: "Preparing" },
    { key: "ready", label: "Ready" },
    { key: "delivered", label: "Delivered" },
  ];

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Utensils className="text-primary text-2xl" />
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-primary">Monday2Friday</h1>
                <span className="text-xs text-muted-foreground">Cloud Kitchen Home Made - Kitchen Dashboard</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="secondary" data-testid="link-customer">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Customer
                </Button>
              </Link>
              <Button variant="default" data-testid="button-kitchen">
                <ChefHat className="mr-2 h-4 w-4" />
                Kitchen
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Kitchen Dashboard</h2>
          <p className="text-muted-foreground">Manage incoming orders and track preparation status</p>
        </div>

        {/* Order Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Pending Orders</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-pending">
                    {stats?.pendingOrders || 0}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">In Progress</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-preparing">
                    {stats?.inProgressOrders || 0}
                  </p>
                </div>
                <Flame className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Completed Today</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-completed">
                    {stats?.completedToday || 0}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Revenue</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-revenue">
                    ₹{stats?.todayRevenue || 0}
                  </p>
                </div>
                <IndianRupee className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Filter Tabs */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-2">
              {statusTabs.map(({ key, label }) => (
                <Button
                  key={key}
                  variant={selectedStatus === key ? "default" : "outline"}
                  onClick={() => setSelectedStatus(key)}
                  data-testid={`filter-${key}`}
                >
                  {label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-6">
              {selectedStatus === "all" ? "All Orders" : `${selectedStatus.charAt(0).toUpperCase() + selectedStatus.slice(1)} Orders`}
            </h3>
            
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 animate-pulse">
                    <div className="flex justify-between items-start mb-3">
                      <div className="space-y-2">
                        <div className="h-5 bg-muted rounded w-24"></div>
                        <div className="h-4 bg-muted rounded w-32"></div>
                        <div className="h-4 bg-muted rounded w-40"></div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-6 bg-muted rounded w-20"></div>
                        <div className="h-4 bg-muted rounded w-16"></div>
                      </div>
                    </div>
                    <div className="border-t border-border pt-3">
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-48"></div>
                        <div className="h-4 bg-muted rounded w-40"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    isUpdating={updateOrderStatusMutation.isPending}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12" data-testid="empty-orders">
                <ChefHat className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h4 className="text-lg font-semibold text-foreground mb-2">No orders found</h4>
                <p className="text-muted-foreground">
                  {selectedStatus === "all" 
                    ? "No orders available at the moment."
                    : `No ${selectedStatus} orders available.`
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
