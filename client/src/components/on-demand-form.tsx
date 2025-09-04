import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Clock, ChefHat } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";

const onDemandSchema = z.object({
  dishType: z.enum(["veg", "non_veg"]),
  dishName: z.string().min(3, "Please describe what you want to eat"),
  dishDescription: z.string().min(10, "Please provide more details about the dish"),
  spiceLevel: z.enum(["no_spice", "less_spicy", "medium_spicy", "more_spicy", "extra_spicy"]),
  saltPreference: z.enum(["with_salt", "without_salt", "less_salt"]),
  ingredients: z.array(z.string()).optional(),
  additionalNotes: z.string().optional(),
  quantity: z.number().min(1).default(1),
});

type OnDemandFormData = z.infer<typeof onDemandSchema>;

const availableIngredients = [
  "Onions",
  "Tomatoes", 
  "Garlic",
  "Ginger",
  "Green Chillies",
  "Coriander",
  "Curry Leaves",
  "Cashews",
  "Paneer",
  "Mushrooms",
  "Bell Peppers",
  "Corn",
  "Peas",
  "Potatoes",
  "Carrots",
];

export default function OnDemandForm() {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [dishType, setDishType] = useState<"veg" | "non_veg">("veg");
  
  const form = useForm<OnDemandFormData>({
    resolver: zodResolver(onDemandSchema),
    defaultValues: {
      dishType: "veg",
      dishName: "",
      dishDescription: "",
      spiceLevel: "medium_spicy",
      saltPreference: "with_salt",
      ingredients: [],
      additionalNotes: "",
      quantity: 1,
    },
  });

  const onSubmit = (data: OnDemandFormData) => {
    const basePrice = data.dishType === "veg" ? 249 : 499;
    const customOrder = {
      id: `custom-${Date.now()}`,
      name: `Custom ${data.dishType === "veg" ? "Veg" : "Non-Veg"}: ${data.dishName}`,
      price: basePrice,
      category: "On Demand",
      details: {
        type: data.dishType,
        description: data.dishDescription,
        spiceLevel: data.spiceLevel,
        saltPreference: data.saltPreference,
        ingredients: selectedIngredients,
        additionalNotes: data.additionalNotes,
      },
    };

    addToCart(customOrder);
    
    toast({
      title: "Custom order added to cart!",
      description: "Your custom dish will be prepared fresh. Cooking time: 2 hours",
    });
    
    form.reset();
    setSelectedIngredients([]);
  };

  const handleIngredientToggle = (ingredient: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((i) => i !== ingredient)
        : [...prev, ingredient]
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <ChefHat className="mr-3 h-6 w-6 text-primary" />
            Custom Order - Fresh Cooked On Demand
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6 bg-primary/10 border-primary/20">
            <Clock className="h-4 w-4 text-primary" />
            <AlertDescription className="text-foreground">
              <strong>Please Note:</strong> On-demand orders require 2 hours preparation time as we cook everything fresh according to your preferences.
            </AlertDescription>
          </Alert>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="dishType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dish Type *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value) => {
                          field.onChange(value);
                          setDishType(value as "veg" | "non_veg");
                        }}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-4"
                      >
                        <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors">
                          <RadioGroupItem value="veg" id="veg" />
                          <FormLabel htmlFor="veg" className="font-normal cursor-pointer flex-1">
                            <div>
                              <div className="font-semibold text-green-600">Vegetarian</div>
                              <div className="text-sm text-muted-foreground">Starting from ₹249</div>
                            </div>
                          </FormLabel>
                        </div>
                        <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors">
                          <RadioGroupItem value="non_veg" id="non_veg" />
                          <FormLabel htmlFor="non_veg" className="font-normal cursor-pointer flex-1">
                            <div>
                              <div className="font-semibold text-red-600">Non-Vegetarian</div>
                              <div className="text-sm text-muted-foreground">Starting from ₹499</div>
                            </div>
                          </FormLabel>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dishName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What would you like to eat? *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Vegetable Pulao, Chicken Curry, Paneer Tikka..."
                        {...field}
                        data-testid="input-dish-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dishDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Describe your dish in detail *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Please describe how you want your dish prepared, any specific cooking style, taste preferences, etc."
                        rows={4}
                        {...field}
                        data-testid="input-dish-description"
                      />
                    </FormControl>
                    <FormDescription>
                      The more details you provide, the better we can prepare your dish
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="spiceLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Spice Level *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 md:grid-cols-5 gap-4"
                      >
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="no_spice" id="no_spice" />
                          <FormLabel htmlFor="no_spice" className="font-normal cursor-pointer">
                            No Spice
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="less_spicy" id="less_spicy" />
                          <FormLabel htmlFor="less_spicy" className="font-normal cursor-pointer">
                            Less Spicy
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="medium_spicy" id="medium_spicy" />
                          <FormLabel htmlFor="medium_spicy" className="font-normal cursor-pointer">
                            Medium Spicy
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="more_spicy" id="more_spicy" />
                          <FormLabel htmlFor="more_spicy" className="font-normal cursor-pointer">
                            More Spicy
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="extra_spicy" id="extra_spicy" />
                          <FormLabel htmlFor="extra_spicy" className="font-normal cursor-pointer">
                            Extra Spicy
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="saltPreference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salt Preference *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-3 gap-4"
                      >
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="with_salt" id="with_salt" />
                          <FormLabel htmlFor="with_salt" className="font-normal cursor-pointer">
                            With Salt
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="less_salt" id="less_salt" />
                          <FormLabel htmlFor="less_salt" className="font-normal cursor-pointer">
                            Less Salt
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <RadioGroupItem value="without_salt" id="without_salt" />
                          <FormLabel htmlFor="without_salt" className="font-normal cursor-pointer">
                            Without Salt
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormItem>
                <FormLabel>Choose Additional Ingredients</FormLabel>
                <FormDescription>
                  Select any specific ingredients you want to add to your dish
                </FormDescription>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mt-2">
                  {availableIngredients.map((ingredient) => (
                    <FormItem
                      key={ingredient}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={ingredient}
                        checked={selectedIngredients.includes(ingredient)}
                        onCheckedChange={() => handleIngredientToggle(ingredient)}
                      />
                      <FormLabel
                        htmlFor={ingredient}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {ingredient}
                      </FormLabel>
                    </FormItem>
                  ))}
                </div>
              </FormItem>

              <FormField
                control={form.control}
                name="additionalNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any other specific instructions or preferences..."
                        rows={3}
                        {...field}
                        data-testid="input-additional-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-t pt-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-lg font-semibold text-foreground">
                      {dishType === "veg" ? "Vegetarian" : "Non-Vegetarian"} Base Price
                    </p>
                    <p className="text-sm text-muted-foreground">Custom preparation charge</p>
                  </div>
                  <p className="text-2xl font-bold text-primary">
                    ₹{dishType === "veg" ? "249" : "499"}
                  </p>
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  data-testid="button-add-custom-order"
                >
                  <ChefHat className="mr-2 h-5 w-5" />
                  Add Custom Order to Cart
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}