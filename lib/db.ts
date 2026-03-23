import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

import { dbQuery, withTransaction } from "./mysql";

export type WeddingRow = {
  id: number;
  brideName: string;
  groomName: string;
  groomBio: string;
  brideBio: string;
  weddingDate: string;
  location: string;
  heroImage: string;
  groomImage: string;
  brideImage: string;
  gallery: unknown;
  createdAt: string;
  updatedAt: string;
};

export type LoveStoryRow = {
  id: number;
  weddingId: number;
  title: string;
  eventDate: string;
  description: string;
  image: string;
  order: number;
};

export type WeddingEventRow = {
  id: number;
  weddingId: number;
  type: string;
  title: string;
  dateTime: string;
  lunarDate: string;
  locationName: string;
  locationUrl: string;
};

export type BankQrInfoRow = {
  id: number;
  weddingId: number;
  bankName: string;
  accountNumber: string;
  ownerName: string;
  qrImage: string | null;
  groomBankName: string | null;
  groomAccountNumber: string | null;
  groomOwnerName: string | null;
  groomQrImage: string | null;
  brideBankName: string | null;
  brideAccountNumber: string | null;
  brideOwnerName: string | null;
  brideQrImage: string | null;
};

export type FriendMessageRow = {
  id: number;
  weddingId: number | null;
  name: string;
  message: string;
  createdAt: string;
};

export type WeddingAggregate = {
  wedding: WeddingRow;
  loveStory: LoveStoryRow[];
  weddingEvents: WeddingEventRow[];
  bankqrinfo: BankQrInfoRow | null;
};

export type WeddingUpdateInput = {
  id: number;
  brideName: string;
  brideBio: string;
  groomName: string;
  groomBio: string;
  weddingDate: string;
  location: string;
  heroImage: string;
  groomImage: string;
  brideImage: string;
  gallery: string[];
  loveStory: Array<{
    title: string;
    eventDate: string;
    description: string;
    image: string;
    order: number;
  }>;
  weddingEvents: Array<{
    type: string;
    title: string;
    dateTime: string;
    lunarDate: string;
    locationName: string;
    locationUrl: string;
  }>;
  bankQrInfo?: {
    groomBankName?: string;
    groomAccountNumber?: string;
    groomOwnerName?: string;
    groomQrImage?: string;
    brideBankName?: string;
    brideAccountNumber?: string;
    brideOwnerName?: string;
    brideQrImage?: string;
  };
};

function parseGallery(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function normalizeDateOnly(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  return trimmed;
}

function normalizeDateTimeLocal(value: string): string | null {
  const trimmed = value.trim();
  const m = trimmed.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?$/);
  if (!m) return null;
  return `${m[1]} ${m[2]}:00`;
}

function toDateTimeLocal(value: string): string {
  const normalized = value.replace(" ", "T");
  return normalized.length >= 16 ? normalized.slice(0, 16) : normalized;
}

async function getLoveStoryByWeddingId(weddingId: number): Promise<LoveStoryRow[]> {
  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, weddingId, title, eventDate, description, image, `order` FROM lovestoryevent WHERE weddingId = ? ORDER BY `order` ASC",
    [weddingId]
  );
  return rows as unknown as LoveStoryRow[];
}

async function getWeddingEventsByWeddingId(weddingId: number): Promise<WeddingEventRow[]> {
  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, weddingId, type, title, dateTime, lunarDate, locationName, locationUrl FROM weddingevent WHERE weddingId = ? ORDER BY dateTime ASC",
    [weddingId]
  );
  return (rows as unknown as WeddingEventRow[]).map((item) => ({
    ...item,
    dateTime: toDateTimeLocal(String(item.dateTime)),
  }));
}

async function getBankQrByWeddingId(weddingId: number): Promise<BankQrInfoRow | null> {
  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, weddingId, bankName, accountNumber, ownerName, qrImage, groomBankName, groomAccountNumber, groomOwnerName, groomQrImage, brideBankName, brideAccountNumber, brideOwnerName, brideQrImage FROM bankqrinfo WHERE weddingId = ? LIMIT 1",
    [weddingId]
  );
  const first = rows[0] as unknown as BankQrInfoRow | undefined;
  return first || null;
}

export async function getLatestWeddingAggregate(): Promise<WeddingAggregate | null> {
  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, brideName, groomName, groomBio, brideBio, weddingDate, location, heroImage, groomImage, brideImage, gallery, createdAt, updatedAt FROM wedding ORDER BY createdAt DESC LIMIT 1"
  );
  const wedding = rows[0] as unknown as WeddingRow | undefined;
  if (!wedding) return null;

  return {
    wedding: {
      ...wedding,
      gallery: parseGallery(wedding.gallery),
      weddingDate: String(wedding.weddingDate).slice(0, 10),
    },
    loveStory: await getLoveStoryByWeddingId(wedding.id),
    weddingEvents: await getWeddingEventsByWeddingId(wedding.id),
    bankqrinfo: await getBankQrByWeddingId(wedding.id),
  };
}

export async function getWeddingAggregateById(id: number): Promise<WeddingAggregate | null> {
  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, brideName, groomName, groomBio, brideBio, weddingDate, location, heroImage, groomImage, brideImage, gallery, createdAt, updatedAt FROM wedding WHERE id = ? LIMIT 1",
    [id]
  );
  const wedding = rows[0] as unknown as WeddingRow | undefined;
  if (!wedding) return null;

  return {
    wedding: {
      ...wedding,
      gallery: parseGallery(wedding.gallery),
      weddingDate: String(wedding.weddingDate).slice(0, 10),
    },
    loveStory: await getLoveStoryByWeddingId(wedding.id),
    weddingEvents: await getWeddingEventsByWeddingId(wedding.id),
    bankqrinfo: await getBankQrByWeddingId(wedding.id),
  };
}

export async function listFriendMessages(limit = 50): Promise<FriendMessageRow[]> {
  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, weddingId, name, message, createdAt FROM friendmessage ORDER BY createdAt DESC LIMIT ?",
    [limit]
  );
  return rows as unknown as FriendMessageRow[];
}

export async function createFriendMessage(input: { name: string; message: string; weddingId?: number | null }): Promise<FriendMessageRow> {
  const result = await dbQuery<ResultSetHeader>(
    "INSERT INTO friendmessage (weddingId, name, message, createdAt) VALUES (?, ?, ?, NOW())",
    [input.weddingId ?? null, input.name, input.message]
  );

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, weddingId, name, message, createdAt FROM friendmessage WHERE id = ? LIMIT 1",
    [result.insertId]
  );

  return rows[0] as unknown as FriendMessageRow;
}

async function upsertBankQrInfo(conn: PoolConnection, weddingId: number, bankQrInfo?: WeddingUpdateInput["bankQrInfo"]) {
  if (!bankQrInfo) return;

  const groomBankName = (bankQrInfo.groomBankName || "").trim();
  const groomAccountNumber = (bankQrInfo.groomAccountNumber || "").trim();
  const groomOwnerName = (bankQrInfo.groomOwnerName || "").trim();
  const groomQrImage = (bankQrInfo.groomQrImage || "").trim() || null;

  const brideBankName = (bankQrInfo.brideBankName || "").trim();
  const brideAccountNumber = (bankQrInfo.brideAccountNumber || "").trim();
  const brideOwnerName = (bankQrInfo.brideOwnerName || "").trim();
  const brideQrImage = (bankQrInfo.brideQrImage || "").trim() || null;

  const existingRows = await conn.query<RowDataPacket[]>("SELECT * FROM bankqrinfo WHERE weddingId = ? LIMIT 1", [weddingId]);
  const existing = (existingRows[0][0] as unknown as BankQrInfoRow | undefined) || null;

  const mergedBankName = groomBankName || brideBankName || existing?.bankName || "";
  const mergedAccountNumber = groomAccountNumber || brideAccountNumber || existing?.accountNumber || "";
  const mergedOwnerName = groomOwnerName || brideOwnerName || existing?.ownerName || "";

  if (existing) {
    await conn.query(
      "UPDATE bankqrinfo SET bankName=?, accountNumber=?, ownerName=?, qrImage=?, groomBankName=?, groomAccountNumber=?, groomOwnerName=?, groomQrImage=?, brideBankName=?, brideAccountNumber=?, brideOwnerName=?, brideQrImage=? WHERE weddingId = ?",
      [
        mergedBankName,
        mergedAccountNumber,
        mergedOwnerName,
        groomQrImage || brideQrImage || existing.qrImage,
        groomBankName,
        groomAccountNumber,
        groomOwnerName,
        groomQrImage,
        brideBankName,
        brideAccountNumber,
        brideOwnerName,
        brideQrImage,
        weddingId,
      ]
    );
    return;
  }

  await conn.query(
    "INSERT INTO bankqrinfo (weddingId, bankName, accountNumber, ownerName, qrImage, groomBankName, groomAccountNumber, groomOwnerName, groomQrImage, brideBankName, brideAccountNumber, brideOwnerName, brideQrImage) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      weddingId,
      mergedBankName,
      mergedAccountNumber,
      mergedOwnerName,
      groomQrImage || brideQrImage,
      groomBankName,
      groomAccountNumber,
      groomOwnerName,
      groomQrImage,
      brideBankName,
      brideAccountNumber,
      brideOwnerName,
      brideQrImage,
    ]
  );
}

export async function updateWeddingAggregate(input: WeddingUpdateInput): Promise<void> {
  const normalizedWeddingDate = normalizeDateOnly(input.weddingDate);
  if (!normalizedWeddingDate) {
    throw new Error("Invalid weddingDate");
  }

  const validLoveStory = input.loveStory
    .map((item, index) => ({
      title: item.title.trim(),
      eventDate: normalizeDateOnly(item.eventDate),
      description: item.description.trim(),
      image: item.image,
      order: item.order || index + 1,
    }))
    .filter((item) => item.title && item.description && item.eventDate);

  const validEvents = input.weddingEvents
    .map((item) => ({
      type: item.type,
      title: item.title.trim() || item.type,
      dateTime: normalizeDateTimeLocal(item.dateTime),
      lunarDate: item.lunarDate.trim(),
      locationName: item.locationName.trim(),
      locationUrl: item.locationUrl.trim(),
    }))
    .filter((item) => item.type && item.dateTime);

  await withTransaction(async (conn) => {
    await conn.query(
      "UPDATE wedding SET brideName=?, brideBio=?, groomName=?, groomBio=?, weddingDate=?, location=?, heroImage=?, groomImage=?, brideImage=?, gallery=?, updatedAt=NOW() WHERE id = ?",
      [
        input.brideName.trim(),
        input.brideBio.trim(),
        input.groomName.trim(),
        input.groomBio.trim(),
        normalizedWeddingDate,
        input.location.trim(),
        input.heroImage,
        input.groomImage,
        input.brideImage,
        JSON.stringify(input.gallery),
        input.id,
      ]
    );

    await upsertBankQrInfo(conn, input.id, input.bankQrInfo);

    await conn.query("DELETE FROM lovestoryevent WHERE weddingId = ?", [input.id]);
    for (const item of validLoveStory) {
      await conn.query(
        "INSERT INTO lovestoryevent (weddingId, title, eventDate, description, image, `order`) VALUES (?, ?, ?, ?, ?, ?)",
        [input.id, item.title, item.eventDate, item.description, item.image || "/images/gallery-1.jpg", item.order]
      );
    }

    await conn.query("DELETE FROM weddingevent WHERE weddingId = ?", [input.id]);
    for (const item of validEvents) {
      await conn.query(
        "INSERT INTO weddingevent (weddingId, type, title, dateTime, lunarDate, locationName, locationUrl) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [input.id, item.type, item.title, item.dateTime, item.lunarDate, item.locationName, item.locationUrl]
      );
    }
  });
}
