import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Utensils, Clock, MapPin, ChefHat } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Hero Section */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pt-20 pb-12 text-center">
            <h1 className="text-5xl sm:text-6xl font-bold text-foreground mb-4">
              Monday2Friday
            </h1>
            <p className="text-2xl text-primary font-semibold mb-6">
              Cloud Kitchen Home Made
            </p>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Enjoy delicious homemade meals delivered to your door. From traditional South Indian breakfast to hearty lunches and dinners.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login">
                <Button
                  size="lg"
                  className="text-lg px-8 py-6"
                  data-testid="button-login"
                >
                  Sign In to Order
                </Button>
              </Link>
              <Link href="/">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6" data-testid="button-browse-menu">
                  Browse Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Utensils className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Fresh Ingredients</h3>
              <p className="text-muted-foreground">
                All meals prepared with fresh, quality ingredients daily
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Timely Delivery</h3>
              <p className="text-muted-foreground">
                Hot meals delivered on time, Monday through Friday
              </p>
            </div>
            <div className="text-center p-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChefHat className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Custom Orders</h3>
              <p className="text-muted-foreground">
                Order exactly what you want with our on-demand service
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Preview */}
      <div className="py-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Popular Items</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card rounded-lg p-6 text-center">
              <h3 className="text-xl font-semibold mb-2">Breakfast</h3>
              <p className="text-muted-foreground">
                Idly, Dosa, Vada, Poori & more traditional favorites
              </p>
            </div>
            <div className="bg-card rounded-lg p-6 text-center">
              <h3 className="text-xl font-semibold mb-2">Lunch</h3>
              <p className="text-muted-foreground">
                Biryanis, Rice varieties, Curries & wholesome meals
              </p>
            </div>
            <div className="bg-card rounded-lg p-6 text-center">
              <h3 className="text-xl font-semibold mb-2">Dinner</h3>
              <p className="text-muted-foreground">
                Special biryanis, Grilled items & evening delights
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 bg-background border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-muted-foreground">
              © 2025 Monday2Friday - Cloud Kitchen Home Made
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Operating Monday through Friday | Fresh meals daily
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}