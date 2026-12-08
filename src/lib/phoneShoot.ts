import { z } from "zod";
import { db } from "./db";

// "Film on my phone" (Build My Video's Footage step on a computer): each scene shows a QR code for
// /film/<shoot id>?s=<scene>. The phone needs no sign-in: the long random id is the key, so it
// only works for SHOOT_HOURS, and takes land in the creator's Vault, where the computer picks them up.
export const SHOOT_HOURS = 6;
export const MAX_TAKES = 120;
export const PHONE_FOLDER = "📱 Phone takes";

export const ShootScene = z.object({
  label: z.string().trim().max(80).default(""),
  line: z.string().trim().max(600).default(""),
  say: z.string().trim().max(600).default(""),
  shot: z.string().trim().max(600).default(""),
  secs: z.number().min(0).max(300).default(0),
  talk: z.boolean().default(false),
});
export type ShootScene = z.infer<typeof ShootScene>;
export const ShootScenes = z.array(ShootScene).min(1).max(30);

export function parseShootScenes(value: unknown): ShootScene[] {
  const parsed = ShootScenes.safeParse(value);
  return parsed.success ? parsed.data : [];
}

/** A shoot that hasn't expired, or null. */
export async function liveShoot(id: string) {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(id)) return null;
  const shoot = await db.phoneShoot.findUnique({ where: { id } });
  return shoot && shoot.expiresAt > new Date() ? shoot : null;
}
