import { db } from "./db";
import { 
  groups, groupMembers, events, users,
  type Group, type GroupMember, type Event, type User 
} from "@shared/schema";
import { eq, and, desc, count, sql, gte, lte } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  // Group ops
  createGroup(name: string, userId: string): Promise<Group>;
  joinGroup(joinCode: string, userId: string): Promise<Group | null>;
  leaveGroup(userId: string): Promise<void>;
  getCurrentGroup(userId: string): Promise<Group | null>;
  getGroupMembers(groupId: number): Promise<{user: User, weeklyCount: number}[]>;
  getGroupMemberCount(groupId: number): Promise<number>;
  
  // Event ops
  createEvent(userId: string, groupId: number, weekId: string): Promise<void>;
  getWeeklyHistory(userId: string): Promise<{weekId: string, count: number}[]>;
  getUserWeeklyCount(userId: string, weekId: string): Promise<number>;
  updateProfile(userId: string, firstName: string, lastName: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createGroup(name: string, userId: string): Promise<Group> {
    // Generate a random 6-character alphanumeric join code
    const joinCode = randomBytes(3).toString("hex").toUpperCase();
    
    const [group] = await db.insert(groups).values({
      name,
      joinCode,
    }).returning();
    
    await db.insert(groupMembers).values({
      groupId: group.id,
      userId,
    });
    
    return group;
  }

  async joinGroup(joinCode: string, userId: string): Promise<Group | null> {
    const [group] = await db.select().from(groups).where(eq(groups.joinCode, joinCode));
    if (!group) return null;

    const memCount = await this.getGroupMemberCount(group.id);
    if (memCount >= 10) {
      throw new Error("Group is full (max 10 members)");
    }

    // Insert user into group
    await db.insert(groupMembers).values({
      groupId: group.id,
      userId,
    }).onConflictDoNothing(); // ignore if already joined

    return group;
  }

  async leaveGroup(userId: string): Promise<void> {
    await db.delete(groupMembers).where(eq(groupMembers.userId, userId));
  }

  async getCurrentGroup(userId: string): Promise<Group | null> {
    const mems = await db.select().from(groupMembers).where(eq(groupMembers.userId, userId));
    if (mems.length === 0) return null;
    
    const [group] = await db.select().from(groups).where(eq(groups.id, mems[0].groupId));
    return group || null;
  }

  async getGroupMembers(groupId: number): Promise<{user: User, weeklyCount: number}[]> {
    const mems = await db.select().from(groupMembers).where(eq(groupMembers.groupId, groupId));
    const currentWeekId = getWeekId(new Date());

    const result = [];
    for (const mem of mems) {
      const [user] = await db.select().from(users).where(eq(users.id, mem.userId));
      const weeklyCount = await this.getUserWeeklyCount(mem.userId, currentWeekId);
      if (user) {
        result.push({ user, weeklyCount });
      }
    }
    return result;
  }

  async getGroupMemberCount(groupId: number): Promise<number> {
    const [{ value }] = await db.select({ value: count() }).from(groupMembers).where(eq(groupMembers.groupId, groupId));
    return value;
  }

  async createEvent(userId: string, groupId: number, weekId: string): Promise<void> {
    await db.insert(events).values({
      userId,
      groupId,
      weekId,
      type: "instagram",
    });
  }

  async getWeeklyHistory(userId: string): Promise<{weekId: string, count: number}[]> {
    const evts = await db.select({
      weekId: events.weekId,
      count: count(),
    })
    .from(events)
    .where(eq(events.userId, userId))
    .groupBy(events.weekId)
    .orderBy(desc(events.weekId))
    .limit(8);
    
    return evts;
  }

  async getUserWeeklyCount(userId: string, weekId: string): Promise<number> {
    const [{ value }] = await db.select({ value: count() })
      .from(events)
      .where(and(eq(events.userId, userId), eq(events.weekId, weekId)));
    return value;
  }

  async updateProfile(userId: string, firstName: string, lastName: string): Promise<void> {
    await db.update(users)
      .set({ firstName, lastName })
      .where(eq(users.id, userId));
  }
}

export const storage = new DatabaseStorage();

export function getWeekId(date: Date): string {
  // Asia/Kolkata timezone offset is UTC+5:30. Let's just use local server time and adjust to Monday start.
  const d = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  d.setHours(0, 0, 0, 0);
  // Adjust to Monday
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); 
  d.setDate(diff);
  // Return YYYY-MM-DD
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
