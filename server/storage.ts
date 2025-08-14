import { users, records, type User, type InsertUser, type Record, type InsertRecord } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<InsertUser, 'confirmPassword'>): Promise<User>;
  
  // Record methods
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
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: Omit<InsertUser, 'confirmPassword'>): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getRecordsByUserId(userId: string, search?: string): Promise<Record[]> {
    let query = db.select().from(records).where(eq(records.userId, userId));
    
    if (search) {
      query = db.select().from(records).where(
        and(
          eq(records.userId, userId),
          or(
            ilike(records.title, `%${search}%`),
            ilike(records.content, `%${search}%`),
            ilike(records.category, `%${search}%`)
          )
        )
      );
    }
    
    return await query.orderBy(desc(records.updatedAt));
  }

  async getRecord(id: string, userId: string): Promise<Record | undefined> {
    const [record] = await db
      .select()
      .from(records)
      .where(and(eq(records.id, id), eq(records.userId, userId)));
    return record || undefined;
  }

  async createRecord(record: InsertRecord & { userId: string }): Promise<Record> {
    const [newRecord] = await db
      .insert(records)
      .values(record)
      .returning();
    return newRecord;
  }

  async updateRecord(id: string, userId: string, updates: Partial<InsertRecord>): Promise<Record | undefined> {
    const [updatedRecord] = await db
      .update(records)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(records.id, id), eq(records.userId, userId)))
      .returning();
    return updatedRecord || undefined;
  }

  async deleteRecord(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(records)
      .where(and(eq(records.id, id), eq(records.userId, userId)));
    return result.rowCount > 0;
  }

  async getRecordStats(userId: string): Promise<{
    totalRecords: number;
    thisWeek: number;
    categories: number;
  }> {
    const allRecords = await db
      .select()
      .from(records)
      .where(eq(records.userId, userId));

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
}

export const storage = new DatabaseStorage();
