import jwt from "jsonwebtoken";

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }

  return secret;
}

export function getJwtIssuer(): string {
  return process.env.JWT_ISSUER || "inventorypro-api";
}

export function getJwtAudience(): string {
  return process.env.JWT_AUDIENCE || "inventorypro-mobile";
}

export function createAccessToken(userId: string): string {
  return jwt.sign({}, getJwtSecret(), {
    algorithm: "HS256",
    subject: userId,
    expiresIn: "15m",
    issuer: getJwtIssuer(),
    audience: getJwtAudience(),
  });
}
