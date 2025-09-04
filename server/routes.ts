import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./customAuth";
import { insertCustomerSchema, insertOrderSchema, insertOrderItemSchema } from "@shared/schema";
import { z } from "zod";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes are now handled in customAuth.ts

  // User's orders
  app.get("/api/user/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const allOrders = await storage.getOrders();
      const userOrders = allOrders.filter(order => order.userId === userId);
      res.json(userOrders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user orders" });
    }
  });
  // Get all categories with items
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategoriesWithItems();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Get categories by meal type
  app.get("/api/categories/:mealType", async (req, res) => {
    try {
      const { mealType } = req.params;
      if (!["breakfast", "lunch", "dinner", "on_demand"].includes(mealType)) {
        return res.status(400).json({ error: "Invalid meal type" });
      }
      const categories = await storage.getCategoriesByMealType(mealType);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Get all menu items
  app.get("/api/menu-items", async (req, res) => {
    try {
      const items = await storage.getMenuItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch menu items" });
    }
  });

  // Create a new order (with optional auth)
  app.post("/api/orders", async (req: any, res) => {
    try {
      const orderSchema = z.object({
        customer: insertCustomerSchema,
        order: insertOrderSchema.omit({ customerId: true, userId: true }),
        items: z.array(insertOrderItemSchema.omit({ orderId: true })),
      });

      const validated = orderSchema.parse(req.body);
      const userId = req.session?.userId;

      // Create or find customer
      let customer = await storage.getCustomerByPhone(validated.customer.phone);
      if (!customer) {
        customer = await storage.createCustomer({
          ...validated.customer,
          userId: userId || null,
        });
      }

      // Create order
      const order = await storage.createOrder({
        ...validated.order,
        customerId: customer.id,
        userId: userId || null,
      });

      // Create order items
      const orderItems = await Promise.all(
        validated.items.map(item =>
          storage.createOrderItem({
            ...item,
            orderId: order.id,
          })
        )
      );

      const fullOrder = await storage.getOrder(order.id);
      res.status(201).json(fullOrder);
    } catch (error) {
      console.error("Order creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid order data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ error: "Payment service not configured" });
      }
      
      const { orderId, amount } = req.body;
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "inr",
        metadata: {
          orderId: orderId,
        },
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Confirm payment completion
  app.post("/api/confirm-payment", async (req, res) => {
    try {
      const { orderId, paymentIntentId, paymentMethod } = req.body;
      
      // Update order with payment information
      await storage.updateOrderPayment(orderId, {
        paymentStatus: "completed",
        paymentMethod: paymentMethod,
        paymentIntentId: paymentIntentId,
      });
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to confirm payment" });
    }
  });

  // Get single order
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Get all orders (for kitchen dashboard)
  app.get("/api/orders", async (req, res) => {
    try {
      const { status } = req.query;
      let orders;
      
      if (status && typeof status === "string") {
        orders = await storage.getOrdersByStatus(status);
      } else {
        orders = await storage.getOrders();
      }
      
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["pending", "preparing", "ready", "delivered", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const updatedOrder = await storage.updateOrderStatus(id, status);
      if (!updatedOrder) {
        return res.status(404).json({ error: "Order not found" });
      }

      const fullOrder = await storage.getOrder(id);
      res.json(fullOrder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order status" });
    }
  });

  // Get order statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getOrderStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
