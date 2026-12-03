"use server";

export async function callExtension(
  raw: string,
): Promise<"connected" | "wrong" | "invalid"> {
  if (typeof raw !== "string") return "invalid";
  const extension = raw.trim();
  if (!/^[0-9]{3}$/.test(extension)) return "invalid";
  return extension === "384" ? "connected" : "wrong";
}
