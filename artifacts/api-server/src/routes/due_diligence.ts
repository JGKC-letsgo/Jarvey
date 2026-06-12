import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, dueDiligenceRoomsTable, dueDiligenceItemsTable, activityLogTable } from "@workspace/db";
import {
  CreateDueDiligenceRoomBody,
  GetDueDiligenceRoomParams,
  UpdateDueDiligenceRoomParams,
  UpdateDueDiligenceRoomBody,
  ListDueDiligenceItemsParams,
  CreateDueDiligenceItemParams,
  CreateDueDiligenceItemBody,
  UpdateDueDiligenceItemParams,
  UpdateDueDiligenceItemBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getRoomWithCounts(roomId: number) {
  const [room] = await db.select().from(dueDiligenceRoomsTable).where(eq(dueDiligenceRoomsTable.id, roomId));
  if (!room) return null;
  const items = await db.select().from(dueDiligenceItemsTable).where(eq(dueDiligenceItemsTable.roomId, roomId));
  const completedItems = items.filter((i) => i.status === "approved").length;
  return {
    ...room,
    createdAt: room.createdAt.toISOString(),
    description: room.description ?? null,
    totalItems: items.length,
    completedItems,
  };
}

router.get("/due-diligence-rooms", async (_req, res): Promise<void> => {
  const rooms = await db.select().from(dueDiligenceRoomsTable).orderBy(dueDiligenceRoomsTable.createdAt);

  const result = await Promise.all(
    rooms.map(async (r) => {
      const items = await db.select({ id: dueDiligenceItemsTable.id, status: dueDiligenceItemsTable.status }).from(dueDiligenceItemsTable).where(eq(dueDiligenceItemsTable.roomId, r.id));
      return {
        ...r,
        createdAt: r.createdAt.toISOString(),
        description: r.description ?? null,
        totalItems: items.length,
        completedItems: items.filter((i) => i.status === "approved").length,
      };
    })
  );

  res.json(result);
});

router.post("/due-diligence-rooms", async (req, res): Promise<void> => {
  const parsed = CreateDueDiligenceRoomBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [room] = await db.insert(dueDiligenceRoomsTable).values(parsed.data).returning();

  const defaultItems = [
    { category: "Corporate", title: "Certificate of Incorporation / Articles of Organization", priority: "high" },
    { category: "Corporate", title: "Corporate bylaws / Operating Agreement", priority: "high" },
    { category: "Corporate", title: "Board minutes and resolutions (last 3 years)", priority: "medium" },
    { category: "Corporate", title: "Cap table and equity ownership structure", priority: "high" },
    { category: "Financial", title: "Audited financial statements (last 3 years)", priority: "high" },
    { category: "Financial", title: "Current balance sheet and income statement", priority: "high" },
    { category: "Financial", title: "Accounts receivable and payable aging reports", priority: "medium" },
    { category: "Financial", title: "Tax returns (last 3 years)", priority: "high" },
    { category: "Legal", title: "All material contracts and agreements", priority: "high" },
    { category: "Legal", title: "Litigation history and pending disputes", priority: "high" },
    { category: "Legal", title: "Regulatory licenses and permits", priority: "medium" },
    { category: "IP", title: "Patent portfolio and applications", priority: "high" },
    { category: "IP", title: "Trademark registrations and applications", priority: "medium" },
    { category: "IP", title: "Software licenses and third-party IP", priority: "high" },
    { category: "Employment", title: "Key employee agreements and equity grants", priority: "high" },
    { category: "Employment", title: "Employee benefit plans and policies", priority: "medium" },
    { category: "Real Estate", title: "Lease agreements for all properties", priority: "medium" },
    { category: "Environmental", title: "Environmental compliance certificates", priority: "low" },
    { category: "Tax", title: "Tax compliance certificates and IRS correspondence", priority: "medium" },
  ];

  await db.insert(dueDiligenceItemsTable).values(
    defaultItems.map((item) => ({ roomId: room.id, ...item, status: "pending" }))
  );

  await db.insert(activityLogTable).values({
    type: "dd_updated",
    description: `Due diligence room "${room.name}" created for deal "${room.dealName}"`,
  });

  res.status(201).json({
    ...room,
    createdAt: room.createdAt.toISOString(),
    description: room.description ?? null,
    totalItems: defaultItems.length,
    completedItems: 0,
  });
});

router.get("/due-diligence-rooms/:roomId", async (req, res): Promise<void> => {
  const params = GetDueDiligenceRoomParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [room] = await db.select().from(dueDiligenceRoomsTable).where(eq(dueDiligenceRoomsTable.id, params.data.roomId));
  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  const items = await db.select().from(dueDiligenceItemsTable).where(eq(dueDiligenceItemsTable.roomId, params.data.roomId));

  res.json({
    ...room,
    createdAt: room.createdAt.toISOString(),
    description: room.description ?? null,
    totalItems: items.length,
    completedItems: items.filter((i) => i.status === "approved").length,
    items: items.map((i) => ({
      ...i,
      description: i.description ?? null,
      documentId: i.documentId ?? null,
      notes: i.notes ?? null,
    })),
  });
});

router.patch("/due-diligence-rooms/:roomId", async (req, res): Promise<void> => {
  const params = UpdateDueDiligenceRoomParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDueDiligenceRoomBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [room] = await db
    .update(dueDiligenceRoomsTable)
    .set(parsed.data)
    .where(eq(dueDiligenceRoomsTable.id, params.data.roomId))
    .returning();

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  const items = await db.select({ id: dueDiligenceItemsTable.id, status: dueDiligenceItemsTable.status }).from(dueDiligenceItemsTable).where(eq(dueDiligenceItemsTable.roomId, room.id));

  res.json({
    ...room,
    createdAt: room.createdAt.toISOString(),
    description: room.description ?? null,
    totalItems: items.length,
    completedItems: items.filter((i) => i.status === "approved").length,
  });
});

router.get("/due-diligence-rooms/:roomId/items", async (req, res): Promise<void> => {
  const params = ListDueDiligenceItemsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const items = await db.select().from(dueDiligenceItemsTable).where(eq(dueDiligenceItemsTable.roomId, params.data.roomId));

  res.json(
    items.map((i) => ({
      ...i,
      description: i.description ?? null,
      documentId: i.documentId ?? null,
      notes: i.notes ?? null,
    }))
  );
});

router.post("/due-diligence-rooms/:roomId/items", async (req, res): Promise<void> => {
  const params = CreateDueDiligenceItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateDueDiligenceItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db
    .insert(dueDiligenceItemsTable)
    .values({ roomId: params.data.roomId, status: "pending", ...parsed.data })
    .returning();

  res.status(201).json({
    ...item,
    description: item.description ?? null,
    documentId: item.documentId ?? null,
    notes: item.notes ?? null,
  });
});

router.patch("/due-diligence-rooms/:roomId/items/:itemId", async (req, res): Promise<void> => {
  const params = UpdateDueDiligenceItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDueDiligenceItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db
    .update(dueDiligenceItemsTable)
    .set(parsed.data)
    .where(eq(dueDiligenceItemsTable.id, params.data.itemId))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  await db.insert(activityLogTable).values({
    type: "dd_updated",
    description: `Due diligence item "${item.title}" marked as ${item.status}`,
  });

  res.json({
    ...item,
    description: item.description ?? null,
    documentId: item.documentId ?? null,
    notes: item.notes ?? null,
  });
});

export default router;
