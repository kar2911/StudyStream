import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { insertUserSchema, loginSchema, insertRecordSchema, insertBookRequestSchema } from "@shared/schema";
import { Request, Response, NextFunction } from "express";

// JWT middleware
interface AuthenticatedRequest extends Request {
  userId?: string;
}

const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  const secret = process.env.JWT_SECRET || 'fallback_secret_key';
  
  jwt.verify(token, secret, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.userId = decoded.userId;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Register endpoint
  app.post("/api/register", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 12);
      
      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      res.status(201).json({ 
        message: "User created successfully",
        user: { id: user._id.toString(), email: user.email, username: user.username, fullName: user.fullName }
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      if (error.errors) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Login endpoint
  app.post("/api/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Generate JWT token
      const secret = process.env.JWT_SECRET || 'fallback_secret_key';
      const token = jwt.sign(
        { userId: user._id.toString(), email: user.email }, 
        secret, 
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: { 
          id: user._id.toString(), 
          email: user.email, 
          username: user.username, 
          fullName: user.fullName,
          role: user.role 
        }
      });
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.errors) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get current user
  app.get("/api/me", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        role: user.role
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get records for logged-in user
  app.get("/api/records", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const search = req.query.search as string;
      const records = await storage.getRecordsByUserId(req.userId!, search);
      res.json(records);
    } catch (error) {
      console.error("Get records error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create a new record
  app.post("/api/records", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const validatedData = insertRecordSchema.parse(req.body);
      const record = await storage.createRecord({
        ...validatedData,
        userId: req.userId!,
      });
      res.status(201).json(record);
    } catch (error: any) {
      console.error("Create record error:", error);
      if (error.errors) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update a record
  app.put("/api/records/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const validatedData = insertRecordSchema.parse(req.body);
      
      const updatedRecord = await storage.updateRecord(id, req.userId!, validatedData);
      if (!updatedRecord) {
        return res.status(404).json({ message: "Record not found" });
      }
      
      res.json(updatedRecord);
    } catch (error: any) {
      console.error("Update record error:", error);
      if (error.errors) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete a record
  app.delete("/api/records/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteRecord(id, req.userId!);
      
      if (!deleted) {
        return res.status(404).json({ message: "Record not found" });
      }
      
      res.json({ message: "Record deleted successfully" });
    } catch (error) {
      console.error("Delete record error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get stats for logged-in user
  app.get("/api/stats", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const stats = await storage.getRecordStats(req.userId!);
      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // BookRequest endpoints for students
  app.get("/api/book-requests/my", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Only students can access their requests" });
      }
      const requests = await storage.getBookRequestsByStudent(req.userId!);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching student's book requests:", error);
      res.status(500).json({ message: "Failed to fetch book requests" });
    }
  });

  app.post("/api/book-requests", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Only students can create book requests" });
      }
      
      const validatedData = insertBookRequestSchema.parse(req.body);
      const request = await storage.createBookRequest({
        ...validatedData,
        studentId: req.userId!
      });
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating book request:", error);
      res.status(500).json({ message: "Failed to create book request" });
    }
  });

  // BookRequest endpoints for writers
  app.get("/api/book-requests", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user || user.role !== 'writer') {
        return res.status(403).json({ message: "Only writers can view all requests" });
      }
      const requests = await storage.getAllBookRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching all book requests:", error);
      res.status(500).json({ message: "Failed to fetch book requests" });
    }
  });

  app.put("/api/book-requests/:id/status", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user || user.role !== 'writer') {
        return res.status(403).json({ message: "Only writers can update request status" });
      }
      
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['pending', 'accepted', 'rejected', 'completed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const updatedRequest = await storage.updateBookRequestStatus(
        id, 
        status, 
        status === 'accepted' ? req.userId! : undefined
      );
      
      if (!updatedRequest) {
        return res.status(404).json({ message: "Book request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error updating book request status:", error);
      res.status(500).json({ message: "Failed to update book request status" });
    }
  });

  // Get book request stats (for writers dashboard)
  app.get("/api/book-requests/stats", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user || user.role !== 'writer') {
        return res.status(403).json({ message: "Only writers can view request stats" });
      }
      const stats = await storage.getBookRequestStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching book request stats:", error);
      res.status(500).json({ message: "Failed to fetch book request stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
