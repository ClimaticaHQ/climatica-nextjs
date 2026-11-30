import "server-only";

import { createHmac, randomBytes } from "node:crypto";

// * a salt per process: no one can rebuild the IP by hashing every address, and it dies with the process
const SALT = randomBytes(32);

export function hashClientIp(ip: string) {
  return createHmac("sha256", SALT).update(ip).digest("hex");
}
