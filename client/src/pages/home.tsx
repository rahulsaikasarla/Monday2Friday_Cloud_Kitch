import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Utensils, ShoppingCart, ChefHat, Sun, Clock, Moon, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import MenuSection from "@/components/menu-section";
import CartModal from "@/components/cart-modal";
import CheckoutModal from "@/components/checkout-modal";
import OnDemandForm from "@/components/on-demand-form";
import { CartProvider, useCart } from "@/hooks/use-cart";
import type { CategoryWithItems } from "@shared/schema";

function HomeContent() {
  const [selectedMeal, setSelectedMeal] = useState<"breakfast" | "lunch" | "dinner" | "on_demand">("breakfast");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { getTotalItems } = useCart();
  const { isAuthenticated, user } = useAuth();

  const { data: categories, isLoading } = useQuery<CategoryWithItems[]>({
    queryKey: ["/api/categories", selectedMeal],
    queryFn: async () => {
      const response = await fetch(`/api/categories/${selectedMeal}`);
      if (!response.ok) {
        throw new Error("Failed to fetch menu");
      }
      return response.json();
    },
  });

  const mealTabs = [
    { key: "breakfast", label: "Breakfast", icon: Sun },
    { key: "lunch", label: "Lunch", icon: Clock },
    { key: "dinner", label: "Dinner", icon: Moon },
    { key: "on_demand", label: "On Demand", icon: ChevronRight },
  ] as const;

  const totalItems = getTotalItems();

  return (
    <>
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Utensils className="text-primary text-2xl" />
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-primary">Monday2Friday</h1>
                <span className="text-xs text-muted-foreground">Cloud Kitchen Home Made</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <Link href="/orders">
                    <Button variant="outline" data-testid="button-my-orders">
                      My Orders
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      await apiRequest("POST", "/api/auth/logout");
                      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
                      window.location.reload();
                    }}
                    data-testid="button-logout"
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link href="/login">
                  <Button variant="outline" data-testid="button-login">
                    Sign In
                  </Button>
                </Link>
              )}
              <Link href="/kitchen">
                <Button variant="secondary" data-testid="link-kitchen">
                  <ChefHat className="mr-2 h-4 w-4" />
                  Kitchen
                </Button>
              </Link>
              <Button
                size="lg"
                className="relative"
                onClick={() => setIsCartOpen(true)}
                data-testid="button-cart"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Cart
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-6 w-6 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Meal Time Tabs */}
      <div className="menu-sticky bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8 py-4">
            {mealTabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setSelectedMeal(key)}
                className={`px-4 py-2 font-medium transition-colors rounded-t-lg ${
                  selectedMeal === key
                    ? "text-primary border-b-2 border-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`tab-${key}`}
              >
                <Icon className="mr-2 h-4 w-4 inline" />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Menu Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            {selectedMeal === "breakfast" && "Fresh Breakfast"}
            {selectedMeal === "lunch" && "Hearty Lunch"}
            {selectedMeal === "dinner" && "Evening Delights"}
            {selectedMeal === "on_demand" && "Custom On-Demand Orders"}
          </h2>
          <p className="text-muted-foreground">
            {selectedMeal === "breakfast" && "Start your day with our traditional South Indian breakfast"}
            {selectedMeal === "lunch" && "Delicious biryanis, curries and rice varieties for your midday meal"}
            {selectedMeal === "dinner" && "End your day with our special dinner menu featuring biryanis, grills and more"}
            {selectedMeal === "on_demand" && "Order exactly what you crave - freshly prepared according to your preferences"}
          </p>
        </div>

        {selectedMeal === "on_demand" ? (
          <OnDemandForm />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card rounded-xl border border-border p-4 animate-pulse">
                <div className="w-full h-48 bg-muted rounded-t-xl mb-4"></div>
                <div className="h-6 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded mb-3"></div>
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-muted rounded w-16"></div>
                  <div className="h-10 bg-muted rounded w-24"></div>
                </div>
              </div>
            ))}
          </div>
        ) : categories && categories.length > 0 ? (
          categories.map((category) => (
            <MenuSection key={category.id} category={category} />
          ))
        ) : (
          <div className="text-center py-12" data-testid="empty-menu">
            <ChefHat className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No items available</h3>
            <p className="text-muted-foreground">
              We're currently updating our menu. Please check back later.
            </p>
          </div>
        )}
      </main>

      {/* Floating Cart Button */}
      <div className="cart-float">
        <Button
          onClick={() => setIsCartOpen(true)}
          className="p-4 rounded-full shadow-lg hover:scale-105 transition-all relative"
          data-testid="button-cart"
        >
          <ShoppingCart className="h-6 w-6" />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground rounded-full w-6 h-6 text-xs font-bold flex items-center justify-center" data-testid="cart-badge">
              {totalItems}
            </span>
          )}
        </Button>
      </div>

      {/* Modals */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </>
  );
}

export default function Home() {
  return (
    <CartProvider>
      <HomeContent />
    </CartProvider>
  );
}
