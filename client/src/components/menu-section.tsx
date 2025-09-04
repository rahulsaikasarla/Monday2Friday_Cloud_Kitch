import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CircleDot } from "lucide-react";
import type { CategoryWithItems } from "@shared/schema";

interface MenuSectionProps {
  category: CategoryWithItems;
}

export default function MenuSection({ category }: MenuSectionProps) {
  const { addToCart } = useCart();

  if (!category.menuItems || category.menuItems.length === 0) {
    return null;
  }

  const handleAddToCart = (item: any) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      category: category.name,
    });
  };

  return (
    <div className="mb-12">
      <h3 className="text-2xl font-semibold text-foreground mb-6 flex items-center">
        <CircleDot className="text-primary mr-3 h-6 w-6" />
        {category.name}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {category.menuItems.map((item) => (
          <Card key={item.id} className="hover-scale overflow-hidden">
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-48 object-cover"
                data-testid={`img-${item.id}`}
              />
            )}
            <CardContent className="p-4">
              <h4 className="text-lg font-semibold text-foreground mb-2" data-testid={`text-item-name-${item.id}`}>
                {item.name}
              </h4>
              <p className="text-muted-foreground text-sm mb-3" data-testid={`text-item-description-${item.id}`}>
                {item.description}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-primary" data-testid={`text-item-price-${item.id}`}>
                  ₹{parseFloat(item.price).toFixed(0)}
                </span>
                <Button
                  onClick={() => handleAddToCart(item)}
                  className="hover:bg-primary/90 transition-colors"
                  data-testid={`button-add-to-cart-${item.id}`}
                >
                  Add to Cart
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
