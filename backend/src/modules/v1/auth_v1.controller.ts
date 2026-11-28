import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { prisma } from "../../config/prisma.js";
import { hashToken } from "./helpers.js";
import { generateSessionToken, hashSessionToken } from "../../utils/crypto.js";
import { setSessionCookie, clearSessionCookie, sessionExpiry } from "../auth/session.cookie.js";
import * as repo from "../auth/auth.repository.js";
import * as workspaceRepo from "../workspaces/workspaces.repository.js";

const ARGON2_OPTIONS = {
  algorithm: 2 as const,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

let decoyHash: string | null = null;
async function getDecoyHash(): Promise<string> {
  if (!decoyHash) {
    decoyHash = await hash(generateSessionToken(), ARGON2_OPTIONS);
  }
  return decoyHash;
}

async function getRedirectUrlForUser(user: { id: string; role: string }): Promise<string> {
  if (user.role === "ADMIN") {
    return "/admin";
  }
  if (user.role === "BRAND") {
    return "/dashboard";
  }

  // Creator
  const latestApp = await prisma.creatorApplication.findFirst({
    where: { userId: user.id },
    orderBy: { submittedAt: "desc" },
  });

  if (!latestApp) {
    return "/account/application";
  }

  if (latestApp.status === "APPROVED") {
    const profile = await prisma.creatorProfile.findUnique({
      where: { userId: user.id },
    });
    if (profile && profile.registrationState === "ACTIVATED") {
      return "/dashboard";
    }
    return "/dashboard/setup";
  }

  if (latestApp.status === "WAITING_FOR_CAPACITY") {
    return "/account/waiting-room";
  }

  return "/account/application";
}

export async function claimAccount(req: Request, res: Response) {
  const { token, password } = req.body || {};

  if (!token || typeof token !== "string") {
    res.status(400).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Activation token is required.",
      },
    });
    return;
  }

  if (!password || typeof password !== "string" || password.length < 8) {
    res.status(422).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Password must be at least 8 characters long.",
        fields: { password: "Password must be at least 8 characters long." },
      },
    });
    return;
  }

  const tokenHash = hashToken(token);
  const authToken = await prisma.authToken.findFirst({
    where: {
      tokenHash,
      purpose: "CLAIM",
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: { user: true },
  });

  if (!authToken || !authToken.user) {
    res.status(400).json({
      error: {
        code: "INVALID_OR_EXPIRED_TOKEN",
        message: "This activation link is invalid or has expired. Please request a new one.",
      },
    });
    return;
  }

  const passwordHash = await hash(password, ARGON2_OPTIONS);
  const sessionToken = generateSessionToken();

  const user = authToken.user;

  await prisma.$transaction(async (tx) => {
    // 1. Update user password
    await tx.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    // 2. Mark token as used
    await tx.authToken.update({
      where: { id: authToken.id },
      data: { usedAt: new Date() },
    });

    // 3. Ensure workspace exists
    let membership = await tx.workspaceMember.findFirst({
      where: { userId: user.id },
    });
    let workspaceId = membership?.workspaceId;

    if (!workspaceId) {
      const first = user.name.trim().split(/\s+/)[0] ?? user.name.trim();
      const workspace = await workspaceRepo.createWorkspaceWithOwner(
        { name: `${first}'s workspace`, ownerId: user.id },
        tx
      );
      workspaceId = workspace.id;
    }

    // 4. Create session
    await repo.createSession(
      {
        tokenHash: hashSessionToken(sessionToken),
        userId: user.id,
        expiresAt: sessionExpiry(),
        activeWorkspaceId: workspaceId,
        userAgent: (req.headers["user-agent"] as string) || null,
        ipAddress: req.ip || null,
      },
      tx
    );
  });

  setSessionCookie(res, sessionToken);

  const redirectUrl = await getRedirectUrlForUser(user);

  res.status(200).json({
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      redirectUrl,
    },
  });
}

export async function claimResend(req: Request, res: Response) {
  const { email } = req.body || {};

  if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(422).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Please provide a valid email address.",
      },
    });
    return;
  }

  const trimmedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: trimmedEmail },
  });

  if (user) {
    const rawToken = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

    await prisma.$transaction(async (tx) => {
      // Invalidate previous open claim tokens
      await tx.authToken.updateMany({
        where: { userId: user.id, purpose: "CLAIM", usedAt: null },
        data: { usedAt: new Date() },
      });

      await tx.authToken.create({
        data: {
          userId: user.id,
          purpose: "CLAIM",
          tokenHash,
          expiresAt,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: "CLAIM_EMAIL_RESENT",
          payload: {
            userId: user.id,
            email: user.email,
            claimToken: rawToken,
          },
          status: "PENDING",
        },
      });
    });
  }

  // Always return 200 for enumeration protection
  res.status(200).json({
    data: {
      success: true,
      message: "If an account exists with this email, a new activation link has been sent.",
    },
  });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body || {};

  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Email and password are required.",
      },
    });
    return;
  }

  const trimmedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: trimmedEmail },
  });

  let valid = false;
  if (user && user.passwordHash !== "pending_claim") {
    valid = await verify(user.passwordHash, password);
  } else {
    await verify(await getDecoyHash(), password);
  }

  if (user && user.passwordHash === "pending_claim") {
    res.status(403).json({
      error: {
        code: "ACCOUNT_NOT_CLAIMED",
        message: "Please activate your account using the claim link sent to your email.",
      },
    });
    return;
  }

  if (!user || !valid) {
    res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "That email or password is not correct.",
      },
    });
    return;
  }

  const membership = await workspaceRepo.findFirstMembership(user.id);
  const sessionToken = generateSessionToken();

  await repo.createSession({
    tokenHash: hashSessionToken(sessionToken),
    userId: user.id,
    expiresAt: sessionExpiry(),
    activeWorkspaceId: membership?.workspaceId ?? null,
    userAgent: (req.headers["user-agent"] as string) || null,
    ipAddress: req.ip || null,
  });

  setSessionCookie(res, sessionToken);

  const redirectUrl = await getRedirectUrlForUser(user);

  res.status(200).json({
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      redirectUrl,
    },
  });
}

export async function getSession(req: Request, res: Response) {
  if (!req.auth) {
    res.status(200).json({
      data: {
        authenticated: false,
        user: null,
      },
    });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.auth.userId },
  });

  if (!user) {
    clearSessionCookie(res);
    res.status(200).json({
      data: {
        authenticated: false,
        user: null,
      },
    });
    return;
  }

  const redirectUrl = await getRedirectUrlForUser(user);

  res.status(200).json({
    data: {
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      redirectUrl,
    },
  });
}

export async function logout(req: Request, res: Response) {
  if (req.auth?.sessionId) {
    await repo.deleteSessionById(req.auth.sessionId).catch(() => {});
  }
  clearSessionCookie(res);
  res.status(200).json({
    data: {
      success: true,
      message: "Successfully signed out.",
    },
  });
}

export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body || {};
  if (!email || typeof email !== "string") {
    res.status(400).json({
      error: {
        code: "INVALID_EMAIL",
        message: "Email is required.",
      },
    });
    return;
  }

  const trimmedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: trimmedEmail },
  });

  if (user) {
    const rawToken = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    await prisma.$transaction(async (tx) => {
      await tx.authToken.updateMany({
        where: { userId: user.id, purpose: "PASSWORD_RESET", usedAt: null },
        data: { usedAt: new Date() },
      });

      await tx.authToken.create({
        data: {
          userId: user.id,
          purpose: "PASSWORD_RESET",
          tokenHash,
          expiresAt,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: "PASSWORD_RESET",
          payload: {
            userId: user.id,
            email: user.email,
            resetToken: rawToken,
          },
          status: "PENDING",
        },
      });
    });
  }

  // Always 200 for enumeration protection
  res.status(200).json({
    data: {
      success: true,
      message: "If an account exists for that email, we have sent a reset link.",
    },
  });
}

export async function resetPassword(req: Request, res: Response) {
  const { token, password } = req.body || {};

  if (!token || typeof token !== "string") {
    res.status(400).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Reset token is required.",
      },
    });
    return;
  }

  if (!password || typeof password !== "string" || password.length < 8) {
    res.status(422).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Password must be at least 8 characters long.",
        fields: { password: "Password must be at least 8 characters long." },
      },
    });
    return;
  }

  const tokenHash = hashToken(token);
  const authToken = await prisma.authToken.findFirst({
    where: {
      tokenHash,
      purpose: "PASSWORD_RESET",
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: { user: true },
  });

  if (!authToken) {
    res.status(410).json({
      error: {
        code: "TOKEN_EXPIRED",
        message: "This reset link has expired or was already used. Request a new one.",
      },
    });
    return;
  }

  const newHash = await hash(password, ARGON2_OPTIONS);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: authToken.userId },
      data: { passwordHash: newHash },
    });

    await tx.authToken.update({
      where: { id: authToken.id },
      data: { usedAt: new Date() },
    });

    // Revoke all existing sessions for this user
    await tx.session.deleteMany({
      where: { userId: authToken.userId },
    });
  });

  res.status(200).json({
    data: {
      success: true,
      message: "Password has been successfully updated. Please log in with your new password.",
    },
  });
}
