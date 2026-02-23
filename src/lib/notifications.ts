import { createHmac } from "crypto";
import { PrismaClient } from "@/generated/prisma/client";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface WebhookConfig {
  url: string;
  secret?: string;
  headers?: Record<string, string>;
}

export interface WebhookResponse {
  success: boolean;
  statusCode: number;
  response: string;
}

export type NotificationStatus = "sent" | "failed" | "pending";

// ─── Webhook Notification ────────────────────────────────────────────────────

/**
 * Generates an HMAC-SHA256 signature of the payload using the provided secret.
 */
function generateSignature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/**
 * Sends a webhook notification to the specified URL with the given payload.
 * If a secret is provided, includes an HMAC-SHA256 signature in the
 * X-Webhook-Signature header.
 */
export async function sendWebhookNotification(
  webhookConfig: WebhookConfig,
  payload: object
): Promise<WebhookResponse> {
  const body = JSON.stringify(payload);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...webhookConfig.headers,
  };

  if (webhookConfig.secret) {
    headers["X-Webhook-Signature"] = generateSignature(
      body,
      webhookConfig.secret
    );
  }

  try {
    const response = await fetch(webhookConfig.url, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(10_000),
    });

    const responseText = await response.text();

    return {
      success: response.ok,
      statusCode: response.status,
      response: responseText,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    return {
      success: false,
      statusCode: 0,
      response: message,
    };
  }
}

// ─── Notification Logging ────────────────────────────────────────────────────

/**
 * Logs a notification record to the database.
 */
export async function logNotification(
  prisma: PrismaClient,
  userId: string,
  ruleId: string | null,
  type: string,
  status: NotificationStatus,
  payload: object,
  response?: string
): Promise<void> {
  await prisma.notification.create({
    data: {
      userId,
      ruleId,
      type,
      status,
      payload: JSON.stringify(payload),
      response: response ?? null,
    },
  });
}

// ─── Dispatch Notifications ──────────────────────────────────────────────────

/**
 * Finds all active webhook configurations for a user, sends the payload to
 * each one, and logs the results.
 */
export async function dispatchNotification(
  prisma: PrismaClient,
  userId: string,
  payload: object,
  ruleId?: string
): Promise<void> {
  const webhookConfigs = await prisma.webhookConfig.findMany({
    where: {
      userId,
      isActive: true,
    },
  });

  if (webhookConfigs.length === 0) {
    return;
  }

  const results = await Promise.allSettled(
    webhookConfigs.map(async (config) => {
      const webhookConfig: WebhookConfig = {
        url: config.url,
        secret: config.secret ?? undefined,
        headers: config.headers
          ? (JSON.parse(config.headers as string) as Record<string, string>)
          : undefined,
      };

      const result = await sendWebhookNotification(webhookConfig, payload);

      const status: NotificationStatus = result.success ? "sent" : "failed";

      await logNotification(
        prisma,
        userId,
        ruleId ?? null,
        "webhook",
        status,
        payload,
        result.response
      );

      return result;
    })
  );

  // Log any unexpected errors from Promise.allSettled
  for (const result of results) {
    if (result.status === "rejected") {
      console.error(
        "[notifications] Unexpected error dispatching webhook:",
        result.reason
      );
    }
  }
}
