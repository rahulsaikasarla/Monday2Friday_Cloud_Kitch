import {
  categories,
  menuItems,
  customers,
  orders,
  orderItems,
  users,
  otps,
  type Category,
  type MenuItem,
  type Customer,
  type Order,
  type OrderItem,
  type User,
  type UpsertUser,
  type OTP,
  type InsertOTP,
  type InsertCategory,
  type InsertMenuItem,
  type InsertCustomer,
  type InsertOrder,
  type InsertOrderItem,
  type MenuItemWithCategory,
  type OrderWithDetails,
  type CategoryWithItems,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: Partial<UpsertUser>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User | undefined>;
  updateUserStripeInfo(userId: string, info: { stripeCustomerId: string, stripeSubscriptionId: string }): Promise<User | undefined>;
  
  // OTP operations
  createOTP(otp: InsertOTP): Promise<OTP>;
  getOTP(identifier: string, otp: string): Promise<OTP | undefined>;
  markOTPVerified(id: string): Promise<void>;
  cleanupExpiredOTPs(): Promise<void>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoriesWithItems(): Promise<CategoryWithItems[]>;
  getCategoriesByMealType(mealType: string): Promise<CategoryWithItems[]>;
  
  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  
  // Customers
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomerByPhone(phone: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  
  // Orders
  getOrders(): Promise<OrderWithDetails[]>;
  getOrder(id: string): Promise<OrderWithDetails | undefined>;
  getOrdersByStatus(status: string): Promise<OrderWithDetails[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  updateOrderPayment(id: string, payment: { paymentStatus: string; paymentMethod: string; paymentIntentId: string; }): Promise<Order | undefined>;
  
  // Order Items
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  
  // Statistics
  getOrderStats(): Promise<{
    pendingOrders: number;
    inProgressOrders: number;
    completedToday: number;
    todayRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async createUser(userData: Partial<UpsertUser>): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, info: { stripeCustomerId: string, stripeSubscriptionId: string }): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId: info.stripeCustomerId,
        stripeSubscriptionId: info.stripeSubscriptionId,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }
  
  // OTP operations
  async createOTP(otpData: InsertOTP): Promise<OTP> {
    const [otp] = await db.insert(otps).values(otpData).returning();
    return otp;
  }

  async getOTP(identifier: string, otpCode: string): Promise<OTP | undefined> {
    const [otp] = await db
      .select()
      .from(otps)
      .where(and(
        eq(otps.identifier, identifier),
        eq(otps.otp, otpCode),
        eq(otps.verified, 0),
        sql`${otps.expiresAt} > now()`
      ));
    return otp;
  }

  async markOTPVerified(id: string): Promise<void> {
    await db
      .update(otps)
      .set({ verified: 1 })
      .where(eq(otps.id, id));
  }

  async cleanupExpiredOTPs(): Promise<void> {
    await db
      .delete(otps)
      .where(sql`${otps.expiresAt} < now()`);
  }
  
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.displayOrder);
  }

  async getCategoriesWithItems(): Promise<CategoryWithItems[]> {
    return await db.query.categories.findMany({
      with: {
        menuItems: {
          orderBy: (menuItems, { asc }) => [asc(menuItems.displayOrder)],
          where: eq(menuItems.isAvailable, 1),
        },
      },
      orderBy: (categories, { asc }) => [asc(categories.displayOrder)],
    });
  }

  async getCategoriesByMealType(mealType: string): Promise<CategoryWithItems[]> {
    return await db.query.categories.findMany({
      where: eq(categories.mealType, mealType as any),
      with: {
        menuItems: {
          orderBy: (menuItems, { asc }) => [asc(menuItems.displayOrder)],
          where: eq(menuItems.isAvailable, 1),
        },
      },
      orderBy: (categories, { asc }) => [asc(categories.displayOrder)],
    });
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems).orderBy(menuItems.displayOrder);
  }

  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item || undefined;
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values({
      ...item,
      price: item.price.toString(),
    }).returning();
    return newItem;
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.phone, phone));
    return customer || undefined;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async getOrders(): Promise<OrderWithDetails[]> {
    return await db.query.orders.findMany({
      with: {
        customer: true,
        orderItems: {
          with: {
            menuItem: true,
          },
        },
      },
      orderBy: (orders, { desc }) => [desc(orders.createdAt)],
    });
  }

  async getOrder(id: string): Promise<OrderWithDetails | undefined> {
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        customer: true,
        orderItems: {
          with: {
            menuItem: true,
          },
        },
      },
    });
    return order || undefined;
  }

  async getOrdersByStatus(status: string): Promise<OrderWithDetails[]> {
    return await db.query.orders.findMany({
      where: eq(orders.status, status as any),
      with: {
        customer: true,
        orderItems: {
          with: {
            menuItem: true,
          },
        },
      },
      orderBy: (orders, { asc }) => [asc(orders.createdAt)],
    });
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values({
      ...order,
      totalAmount: order.totalAmount.toString(),
    }).returning();
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder || undefined;
  }

  async updateOrderPayment(id: string, payment: { paymentStatus: string; paymentMethod: string; paymentIntentId: string; }): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ 
        paymentStatus: payment.paymentStatus as any,
        paymentMethod: payment.paymentMethod as any,
        paymentIntentId: payment.paymentIntentId,
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder || undefined;
  }

  async createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem> {
    const [newOrderItem] = await db.insert(orderItems).values({
      ...orderItem,
      price: orderItem.price.toString(),
    }).returning();
    return newOrderItem;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async getOrderStats(): Promise<{
    pendingOrders: number;
    inProgressOrders: number;
    completedToday: number;
    todayRevenue: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [pendingCount] = await db
      .select({ count: sql`count(*)` })
      .from(orders)
      .where(eq(orders.status, "pending"));

    const [inProgressCount] = await db
      .select({ count: sql`count(*)` })
      .from(orders)
      .where(eq(orders.status, "preparing"));

    const [completedCount] = await db
      .select({ count: sql`count(*)` })
      .from(orders)
      .where(and(
        eq(orders.status, "delivered"),
        sql`${orders.createdAt} >= ${today.toISOString()}`
      ));

    const [revenueResult] = await db
      .select({ total: sql`coalesce(sum(${orders.totalAmount}), 0)` })
      .from(orders)
      .where(and(
        eq(orders.status, "delivered"),
        sql`${orders.createdAt} >= ${today.toISOString()}`
      ));

    return {
      pendingOrders: Number(pendingCount?.count || 0),
      inProgressOrders: Number(inProgressCount?.count || 0),
      completedToday: Number(completedCount?.count || 0),
      todayRevenue: Number(revenueResult?.total || 0),
    };
  }
}

export const storage = new DatabaseStorage();
