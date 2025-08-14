import { type User, type InsertUser, type Record, type InsertRecord, type BookRequest, type InsertBookRequest } from "@shared/schema";
import { connectToDatabase } from "./db";
import { ObjectId } from "mongodb";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<InsertUser, 'confirmPassword'>): Promise<User>;
  
  // Record methods (keep for backward compatibility)
  getRecordsByUserId(userId: string, search?: string): Promise<Record[]>;
  getRecord(id: string, userId: string): Promise<Record | undefined>;
  createRecord(record: InsertRecord & { userId: string }): Promise<Record>;
  updateRecord(id: string, userId: string, updates: Partial<InsertRecord>): Promise<Record | undefined>;
  deleteRecord(id: string, userId: string): Promise<boolean>;
  getRecordStats(userId: string): Promise<{
    totalRecords: number;
    thisWeek: number;
    categories: number;
  }>;

  // BookRequest methods
  getBookRequestsByStudent(studentId: string): Promise<BookRequest[]>;
  getAllBookRequests(): Promise<BookRequest[]>;
  getBookRequest(id: string): Promise<BookRequest | undefined>;
  createBookRequest(request: InsertBookRequest & { studentId: string }): Promise<BookRequest>;
  updateBookRequestStatus(id: string, status: BookRequest['status'], writerId?: string): Promise<BookRequest | undefined>;
  getBookRequestStats(): Promise<{
    total: number;
    pending: number;
    accepted: number;
    completed: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const db = await connectToDatabase();
    const user = await db.collection<User>('users').findOne({ _id: new ObjectId(id) });
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const db = await connectToDatabase();
    const user = await db.collection<User>('users').findOne({ email });
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const db = await connectToDatabase();
    const user = await db.collection<User>('users').findOne({ username });
    return user || undefined;
  }

  async createUser(insertUser: Omit<InsertUser, 'confirmPassword'>): Promise<User> {
    const db = await connectToDatabase();
    const newUser = {
      ...insertUser,
      createdAt: new Date(),
    };
    
    const result = await db.collection<Omit<User, '_id'>>('users').insertOne(newUser);
    const user = await db.collection<User>('users').findOne({ _id: result.insertedId });
    
    if (!user) {
      throw new Error('Failed to create user');
    }
    
    return user;
  }

  async getRecordsByUserId(userId: string, search?: string): Promise<Record[]> {
    const db = await connectToDatabase();
    let query: any = { userId: new ObjectId(userId) };
    
    if (search) {
      query = {
        ...query,
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ]
      };
    }
    
    const records = await db.collection<Record>('records')
      .find(query)
      .sort({ updatedAt: -1 })
      .toArray();
    
    return records;
  }

  async getRecord(id: string, userId: string): Promise<Record | undefined> {
    const db = await connectToDatabase();
    const record = await db.collection<Record>('records').findOne({
      _id: new ObjectId(id),
      userId: new ObjectId(userId)
    });
    return record || undefined;
  }

  async createRecord(record: InsertRecord & { userId: string }): Promise<Record> {
    const db = await connectToDatabase();
    const now = new Date();
    const newRecord = {
      ...record,
      userId: new ObjectId(record.userId),
      createdAt: now,
      updatedAt: now,
    };
    
    const result = await db.collection<Omit<Record, '_id'>>('records').insertOne(newRecord);
    const createdRecord = await db.collection<Record>('records').findOne({ _id: result.insertedId });
    
    if (!createdRecord) {
      throw new Error('Failed to create record');
    }
    
    return createdRecord;
  }

  async updateRecord(id: string, userId: string, updates: Partial<InsertRecord>): Promise<Record | undefined> {
    const db = await connectToDatabase();
    const result = await db.collection<Record>('records').findOneAndUpdate(
      { _id: new ObjectId(id), userId: new ObjectId(userId) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    
    return result || undefined;
  }

  async deleteRecord(id: string, userId: string): Promise<boolean> {
    const db = await connectToDatabase();
    const result = await db.collection<Record>('records').deleteOne({
      _id: new ObjectId(id),
      userId: new ObjectId(userId)
    });
    
    return result.deletedCount > 0;
  }

  async getRecordStats(userId: string): Promise<{
    totalRecords: number;
    thisWeek: number;
    categories: number;
  }> {
    const db = await connectToDatabase();
    const userObjectId = new ObjectId(userId);
    
    const allRecords = await db.collection<Record>('records')
      .find({ userId: userObjectId })
      .toArray();

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const thisWeekRecords = allRecords.filter(
      record => record.createdAt >= oneWeekAgo
    );

    const uniqueCategories = new Set(
      allRecords
        .filter(record => record.category)
        .map(record => record.category)
    );

    return {
      totalRecords: allRecords.length,
      thisWeek: thisWeekRecords.length,
      categories: uniqueCategories.size,
    };
  }

  // BookRequest methods
  async getBookRequestsByStudent(studentId: string): Promise<BookRequest[]> {
    const db = await connectToDatabase();
    const requests = await db.collection<BookRequest>('bookRequests')
      .find({ studentId: new ObjectId(studentId) })
      .sort({ createdAt: -1 })
      .toArray();
    return requests;
  }

  async getAllBookRequests(): Promise<BookRequest[]> {
    const db = await connectToDatabase();
    const requests = await db.collection<BookRequest>('bookRequests')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return requests;
  }

  async getBookRequest(id: string): Promise<BookRequest | undefined> {
    const db = await connectToDatabase();
    const request = await db.collection<BookRequest>('bookRequests').findOne({ _id: new ObjectId(id) });
    return request || undefined;
  }

  async createBookRequest(request: InsertBookRequest & { studentId: string }): Promise<BookRequest> {
    const db = await connectToDatabase();
    const now = new Date();
    const newRequest = {
      ...request,
      studentId: new ObjectId(request.studentId),
      status: 'pending' as const,
      createdAt: now,
      updatedAt: now,
    };
    
    const result = await db.collection<Omit<BookRequest, '_id'>>('bookRequests').insertOne(newRequest);
    const createdRequest = await db.collection<BookRequest>('bookRequests').findOne({ _id: result.insertedId });
    
    if (!createdRequest) {
      throw new Error('Failed to create book request');
    }
    
    return createdRequest;
  }

  async updateBookRequestStatus(id: string, status: BookRequest['status'], writerId?: string): Promise<BookRequest | undefined> {
    const db = await connectToDatabase();
    const updateData: any = { 
      status, 
      updatedAt: new Date() 
    };
    
    if (writerId) {
      updateData.writerId = new ObjectId(writerId);
    }
    
    const result = await db.collection<BookRequest>('bookRequests').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' }
    );
    
    return result || undefined;
  }

  async getBookRequestStats(): Promise<{ total: number; pending: number; accepted: number; completed: number; }> {
    const db = await connectToDatabase();
    const total = await db.collection<BookRequest>('bookRequests').countDocuments({});
    const pending = await db.collection<BookRequest>('bookRequests').countDocuments({ status: 'pending' });
    const accepted = await db.collection<BookRequest>('bookRequests').countDocuments({ status: 'accepted' });
    const completed = await db.collection<BookRequest>('bookRequests').countDocuments({ status: 'completed' });
    
    return { total, pending, accepted, completed };
  }
}

export const storage = new DatabaseStorage();
