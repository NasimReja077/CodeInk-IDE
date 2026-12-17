import ImageKit, { toFile } from "@imagekit/nodejs";
import { config } from "../config/config.js";
import ApiError from "../utils/ApiError.js";

let client;
const getClient = () => (client ??= new ImageKit({ privateKey: config.imagekit.privateKey }));

/**
 * Uploads an image buffer to ImageKit.
 * @returns {{ url: string, fileId: string }}
 */
export async function uploadFile({
  buffer,
  fileName,
  mimeType,
  folder = config.imagekit.folder,
  tags = [],
}) {
  try {
    const file = await toFile(buffer, fileName, mimeType ? { type: mimeType } : undefined);
    const result = await getClient().files.upload({
      file,
      fileName,
      folder,
      tags,
      useUniqueFileName: true,
    });
    return { url: result.url, fileId: result.fileId };
  } catch (error) {
    console.error("ImageKit upload failed:", {
      fileName,
      status: error.status ?? "unknown",
      message: error.message,
    });
    if (error instanceof ImageKit.AuthenticationError) {
      console.error("ImageKit rejected IMAGEKIT_PRIVATE_KEY. Check the imagekit secret.");
    }
    throw new ApiError(502, "Could not upload the image right now. Please try again.");
  }
}

/** Best effort: a failed delete must never fail the request. */
export async function deleteFile(fileId) {
  if (!fileId) return;
  try {
    await getClient().files.delete(fileId);
  } catch (error) {
    if (error instanceof ImageKit.NotFoundError) return;
    console.error("ImageKit delete failed:", { fileId, message: error.message });
  }
}
