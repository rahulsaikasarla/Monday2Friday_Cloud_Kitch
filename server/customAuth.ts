import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import crypto from "crypto";
import twilio from "twilio";

// Initialize Twilio client
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send SMS via Twilio
async function sendSMS(to: string, message: string): Promise<void> {
  if (!twilioClient) {
    console.log("Twilio not configured, skipping SMS send");
    return;
  }
  
  try {
    // Ensure phone number is in E.164 format
    let formattedNumber = to;
    if (!formattedNumber.startsWith('+')) {
      // Assume Indian number if no country code
      if (formattedNumber.length === 10) {
        formattedNumber = '+91' + formattedNumber;
      } else {
        formattedNumber = '+' + formattedNumber;
      }
    }
    
    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedNumber
    });
    console.log(`SMS sent successfully to ${formattedNumber}`);
  } catch (error) {
    console.error("Failed to send SMS:", error);
    throw error;
  }
}

// Session middleware
export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl,
    },
  });
}

// Authentication middleware
export const isAuthenticated: RequestHandler = async (req: any, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const user = await storage.getUser(req.session.userId);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  req.user = user;
  next();
};

// Setup authentication routes
export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  // Send OTP
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { identifier, type } = req.body;
      
      if (!identifier || !type) {
        return res.status(400).json({ error: "Missing identifier or type" });
      }
      
      // Generate OTP
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      
      // Store OTP
      await storage.createOTP({
        identifier,
        otp,
        expiresAt,
      });
      
      // Send OTP based on type
      const isPhone = type === 'phone' || (!identifier.includes('@') && /^\+?\d+$/.test(identifier));
      
      if (isPhone) {
        // Send SMS
        try {
          const message = `Your Monday2Friday verification code is: ${otp}. Valid for 10 minutes.`;
          await sendSMS(identifier, message);
          console.log(`SMS OTP sent to ${identifier}`);
        } catch (error) {
          console.error(`Failed to send SMS to ${identifier}, falling back to console log`);
          console.log(`OTP for ${identifier}: ${otp}`);
        }
      } else {
        // For email, we'll still log to console since email setup requires additional configuration
        console.log(`Email OTP for ${identifier}: ${otp}`);
        // In production, you would send an actual email here
      }
      
      res.json({ 
        success: true, 
        message: `OTP sent to ${identifier}`,
        // Remove this line in production:
        devOtp: process.env.NODE_ENV === "development" ? otp : undefined
      });
      
    } catch (error) {
      console.error("Error sending OTP:", error);
      res.status(500).json({ error: "Failed to send OTP" });
    }
  });

  // Verify OTP
  app.post("/api/auth/verify-otp", async (req: any, res) => {
    try {
      const { identifier, otp } = req.body;
      
      if (!identifier || !otp) {
        return res.status(400).json({ error: "Missing identifier or OTP" });
      }
      
      // Verify OTP
      const otpRecord = await storage.getOTP(identifier, otp);
      if (!otpRecord) {
        return res.status(400).json({ error: "Invalid or expired OTP" });
      }
      
      // Mark OTP as verified
      await storage.markOTPVerified(otpRecord.id);
      
      // Find or create user
      let user;
      const isEmail = identifier.includes("@");
      
      if (isEmail) {
        user = await storage.getUserByEmail(identifier);
        if (!user) {
          user = await storage.createUser({ 
            email: identifier,
            name: identifier.split("@")[0],
          });
        }
      } else {
        user = await storage.getUserByPhone(identifier);
        if (!user) {
          user = await storage.createUser({ 
            phone: identifier,
            name: `User ${identifier}`,
          });
        }
      }
      
      // Set session
      req.session.userId = user.id;
      req.session.save();
      
      res.json({ 
        success: true,
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          name: user.name,
        }
      });
      
    } catch (error) {
      console.error("Error verifying OTP:", error);
      res.status(500).json({ error: "Failed to verify OTP" });
    }
  });

  // Get current user
  app.get("/api/auth/user", async (req: any, res) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    res.json({
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
    });
  });

  // Logout
  app.post("/api/auth/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });
  
  // Cleanup expired OTPs periodically
  setInterval(async () => {
    try {
      await storage.cleanupExpiredOTPs();
    } catch (error) {
      console.error("Error cleaning up expired OTPs:", error);
    }
  }, 60 * 60 * 1000); // Every hour
}