import type { NextApiRequest, NextApiResponse } from "next";
import { promises as fs } from "fs";
import path from "path";

import { getWeddingAggregateById, type WeddingAggregate, updateWeddingAggregate } from "../../../lib/db";
import { serverLogger } from "../../../lib/logger-server";
import { normalizeUploadPath as normalizeAssetPath } from "../../../lib/wedding-data";

const UPLOAD_PREFIX = "/uploads/";

type WeddingSnapshot = {
  heroImage: string;
  groomImage: string;
  brideImage: string;
  gallery: string[];
  loveStory: Array<{ image: string }>;
  bankqrinfo: {
    qrImage: string | null;
    groomQrImage: string | null;
    brideQrImage: string | null;
  } | null;
};

type WeddingEventInput = {
  type: string;
  title: string;
  dateTime: string;
  lunarDate: string;
  locationName: string;
  locationUrl: string;
};

type LoveStoryInput = {
  title: string;
  eventDate: string;
  description: string;
  image: string;
  order: number;
};

type UpdateWeddingBody = {
  id: number;
  saveSource?: "manual" | "upload";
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
  loveStory: LoveStoryInput[];
  weddingEvents?: WeddingEventInput[];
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

function normalizeUploadPath(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed.startsWith(UPLOAD_PREFIX)) return null;
  return trimmed;
}

function collectUploadPaths(snapshot: WeddingSnapshot | null): Set<string> {
  const paths = new Set<string>();
  if (!snapshot) return paths;

  const addIfUpload = (value: unknown) => {
    const normalized = normalizeUploadPath(value);
    if (normalized) paths.add(normalized);
  };

  addIfUpload(snapshot.heroImage);
  addIfUpload(snapshot.groomImage);
  addIfUpload(snapshot.brideImage);

  snapshot.gallery.forEach((item) => addIfUpload(item));
  snapshot.loveStory.forEach((item) => addIfUpload(item.image));

  if (snapshot.bankqrinfo) {
    addIfUpload(snapshot.bankqrinfo.qrImage);
    addIfUpload(snapshot.bankqrinfo.groomQrImage);
    addIfUpload(snapshot.bankqrinfo.brideQrImage);
  }

  return paths;
}

function aggregateToSnapshot(aggregate: WeddingAggregate | null): WeddingSnapshot | null {
  if (!aggregate) return null;
  return {
    heroImage: aggregate.wedding.heroImage,
    groomImage: aggregate.wedding.groomImage,
    brideImage: aggregate.wedding.brideImage,
    gallery: Array.isArray(aggregate.wedding.gallery)
      ? aggregate.wedding.gallery.filter((item): item is string => typeof item === "string")
      : [],
    loveStory: aggregate.loveStory.map((item) => ({ image: item.image })),
    bankqrinfo: aggregate.bankqrinfo
      ? {
          qrImage: aggregate.bankqrinfo.qrImage,
          groomQrImage: aggregate.bankqrinfo.groomQrImage,
          brideQrImage: aggregate.bankqrinfo.brideQrImage,
        }
      : null,
  };
}

async function cleanupRemovedUploads(removedPaths: Set<string>) {
  if (!removedPaths.size) return;

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  let fileNames: string[] = [];
  try {
    fileNames = await fs.readdir(uploadsDir);
  } catch {
    return;
  }

  for (const uploadPath of removedPaths) {
    const relative = uploadPath.slice(UPLOAD_PREFIX.length);
    const fullPath = path.join(uploadsDir, relative);

    const match = relative.match(/^(.*)-orig\.(jpg|jpeg|png|webp|avif)$/i);
    if (!match) {
      await fs.unlink(fullPath).catch(() => undefined);
      continue;
    }

    const base = match[1];
    const variantCandidates = fileNames.filter(
      (name) => name === relative || name.startsWith(`${base}-w`) || name.startsWith(`${base}-orig.`)
    );

    await Promise.all(
      variantCandidates.map((name) => fs.unlink(path.join(uploadsDir, name)).catch(() => undefined))
    );
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeDateOnly(value: string): string | null {
  const trimmed = value.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null;
}

function normalizeDateTimeLocal(value: string): string | null {
  const trimmed = value.trim();
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed) ? trimmed.slice(0, 16) : null;
}

function isReadonlyDatabaseError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error || "");
  const normalized = message.toLowerCase();
  return normalized.includes("readonly") || normalized.includes("read-only");
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const id = req.query.id ? Number(req.query.id) : null;
      await serverLogger.apiRequest(`/api/admin/wedding?id=${id}`, "GET");

      if (!id) {
        return res.status(400).json({ message: "Missing wedding ID" });
      }

      const aggregate = await getWeddingAggregateById(id);
      if (!aggregate) {
        return res.status(404).json({ message: "Wedding not found" });
      }

      const wedding = aggregate.wedding;
      const gallery = Array.isArray(wedding.gallery)
        ? wedding.gallery.filter((item): item is string => typeof item === "string")
        : [];

      const adminWedding = {
        id: wedding.id,
        brideName: wedding.brideName,
        brideBio: wedding.brideBio,
        groomName: wedding.groomName,
        groomBio: wedding.groomBio,
        weddingDate: String(wedding.weddingDate).slice(0, 10),
        location: wedding.location,
        heroImage: normalizeAssetPath(wedding.heroImage),
        groomImage: normalizeAssetPath(wedding.groomImage),
        brideImage: normalizeAssetPath(wedding.brideImage),
        bankQrGroomBankName: aggregate.bankqrinfo?.groomBankName || aggregate.bankqrinfo?.bankName || "",
        bankQrGroomAccountNumber: aggregate.bankqrinfo?.groomAccountNumber || aggregate.bankqrinfo?.accountNumber || "",
        bankQrGroomOwnerName: aggregate.bankqrinfo?.groomOwnerName || wedding.groomName,
        bankQrGroomImage: normalizeAssetPath(aggregate.bankqrinfo?.groomQrImage || aggregate.bankqrinfo?.qrImage || ""),
        bankQrBrideBankName: aggregate.bankqrinfo?.brideBankName || aggregate.bankqrinfo?.bankName || "",
        bankQrBrideAccountNumber: aggregate.bankqrinfo?.brideAccountNumber || aggregate.bankqrinfo?.accountNumber || "",
        bankQrBrideOwnerName: aggregate.bankqrinfo?.brideOwnerName || wedding.brideName,
        bankQrBrideImage: normalizeAssetPath(aggregate.bankqrinfo?.brideQrImage || aggregate.bankqrinfo?.qrImage || ""),
        gallery: gallery.map((item) => normalizeAssetPath(item)),
        loveStory: aggregate.loveStory.map((item) => ({
          id: item.id,
          title: item.title,
          eventDate: String(item.eventDate).slice(0, 10),
          description: item.description,
          image: normalizeAssetPath(item.image),
          order: item.order,
        })),
        weddingEvents: aggregate.weddingEvents.map((ev) => ({
          type: ev.type,
          title: ev.title,
          dateTime: String(ev.dateTime).replace(" ", "T").slice(0, 16),
          lunarDate: ev.lunarDate,
          locationName: ev.locationName,
          locationUrl: ev.locationUrl,
        })),
      };

      await serverLogger.apiResponse("/api/admin/wedding", 200, 0);
      return res.status(200).json({ ok: true, wedding: adminWedding });
    } catch (error) {
      await serverLogger.error("API_WEDDING", "Error fetching wedding", error);
      return res.status(500).json({ message: "Failed to fetch wedding" });
    }
  }

  if (req.method !== "PUT") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const body = req.body as UpdateWeddingBody;

  if (
    !Number.isInteger(body.id) ||
    !isNonEmptyString(body.brideName) ||
    !isNonEmptyString(body.groomName) ||
    !isNonEmptyString(body.weddingDate) ||
    !isNonEmptyString(body.location) ||
    !isNonEmptyString(body.heroImage) ||
    !isNonEmptyString(body.groomImage) ||
    !isNonEmptyString(body.brideImage) ||
    !Array.isArray(body.gallery) ||
    !Array.isArray(body.loveStory)
  ) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  if (!normalizeDateOnly(body.weddingDate)) {
    return res.status(400).json({ message: "Invalid weddingDate." });
  }

  const normalizedLoveStory = body.loveStory
    .map((item, index) => ({
      title: typeof item.title === "string" ? item.title.trim() : "",
      eventDate: typeof item.eventDate === "string" ? item.eventDate.trim() : "",
      description: typeof item.description === "string" ? item.description.trim() : "",
      image: normalizeAssetPath(typeof item.image === "string" ? item.image : ""),
      order: Number.isInteger(item.order) ? item.order : index + 1,
    }))
    .filter((item) => item.title && normalizeDateOnly(item.eventDate) && item.description);

  const normalizedEvents = Array.isArray(body.weddingEvents)
    ? body.weddingEvents
        .map((item) => ({
          type: String(item.type || "").trim(),
          title: String(item.title || "").trim(),
          dateTime: normalizeDateTimeLocal(String(item.dateTime || "")),
          lunarDate: String(item.lunarDate || "").trim(),
          locationName: String(item.locationName || "").trim(),
          locationUrl: String(item.locationUrl || "").trim(),
        }))
        .filter((item) => item.type && item.dateTime)
        .map((item) => ({ ...item, dateTime: item.dateTime as string }))
    : [];

  const normalizedGallery = body.gallery
    .filter((item): item is string => typeof item === "string")
    .map((item) => normalizeAssetPath(item))
    .filter(Boolean);

  const MIN_GALLERY_SIZE = 6;
  const MAX_GALLERY_SIZE = 20;
  if (normalizedGallery.length < MIN_GALLERY_SIZE || normalizedGallery.length > MAX_GALLERY_SIZE) {
    return res.status(400).json({ message: `Gallery must contain between ${MIN_GALLERY_SIZE} and ${MAX_GALLERY_SIZE} images.` });
  }

  try {
    const beforeUpdate = aggregateToSnapshot(await getWeddingAggregateById(body.id));

    await updateWeddingAggregate({
      id: body.id,
      brideName: body.brideName,
      brideBio: typeof body.brideBio === "string" ? body.brideBio : "",
      groomName: body.groomName,
      groomBio: typeof body.groomBio === "string" ? body.groomBio : "",
      weddingDate: body.weddingDate,
      location: body.location,
      heroImage: normalizeAssetPath(body.heroImage),
      groomImage: normalizeAssetPath(body.groomImage),
      brideImage: normalizeAssetPath(body.brideImage),
      gallery: normalizedGallery,
      loveStory: normalizedLoveStory,
      weddingEvents: normalizedEvents,
      bankQrInfo: body.bankQrInfo,
    });

    const afterUpdate = aggregateToSnapshot(await getWeddingAggregateById(body.id));

    const oldPaths = collectUploadPaths(beforeUpdate);
    const newPaths = collectUploadPaths(afterUpdate);
    const removed = new Set<string>();
    oldPaths.forEach((item) => {
      if (!newPaths.has(item)) removed.add(item);
    });

    await cleanupRemovedUploads(removed);

    await serverLogger.info("API_WEDDING", "Wedding updated successfully", {
      weddingId: body.id,
      saveSource: body.saveSource || "unknown",
      removedUploadCount: removed.size,
    });
    await serverLogger.apiResponse("/api/admin/wedding", 200, 0);

    return res.status(200).json({ message: "Wedding updated successfully." });
  } catch (error) {
    await serverLogger.error("API_WEDDING", "Failed to update wedding", error, { weddingId: body?.id });

    if (isReadonlyDatabaseError(error)) {
      return res.status(503).json({
        code: "DB_READONLY",
        message: "Database is currently read-only on server. Please fix DB permission and retry.",
      });
    }

    return res.status(500).json({ message: "Failed to update wedding." });
  }
}
