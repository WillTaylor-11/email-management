import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { webhookConfigId, payload } = body;

    if (!webhookConfigId || !payload) {
      return NextResponse.json(
        { error: "webhookConfigId and payload are required" },
        { status: 400 }
      );
    }

    // Fetch webhook configuration
    const webhookConfig = await prisma.webhookConfig.findFirst({
      where: {
        id: webhookConfigId === "test" ? undefined : webhookConfigId,
        userId: session.userId,
      },
    });

    // For test notifications, create a log entry even without a saved config
    const notification = await prisma.notification.create({
      data: {
        userId: session.userId,
        type: payload.type || "test",
        payload: JSON.stringify(payload),
        status: "pending",
      },
    });

    // Attempt to send webhook if config exists
    if (webhookConfig?.url) {
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };

        // Add custom headers from config
        if (webhookConfig.headers) {
          const customHeaders = JSON.parse(webhookConfig.headers) as Record<string, string>;
          Object.entries(customHeaders).forEach(([key, value]) => {
            headers[key] = value;
          });
        }

        const webhookResponse = await fetch(webhookConfig.url, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });

        await prisma.notification.update({
          where: { id: notification.id },
          data: {
            status: webhookResponse.ok ? "sent" : "failed",
            sentAt: webhookResponse.ok ? new Date() : undefined,
          },
        });

        if (!webhookResponse.ok) {
          return NextResponse.json(
            {
              notification,
              webhookStatus: "failed",
              statusCode: webhookResponse.status,
            },
            { status: 207 }
          );
        }
      } catch (webhookError) {
        console.error("Webhook delivery failed:", webhookError);
        await prisma.notification.update({
          where: { id: notification.id },
          data: { status: "failed" },
        });

        return NextResponse.json(
          { notification, webhookStatus: "failed" },
          { status: 207 }
        );
      }
    }

    return NextResponse.json({
      notification,
      webhookStatus: webhookConfig ? "sent" : "no_config",
    });
  } catch (error) {
    console.error("Error sending notification:", error);
    return NextResponse.json(
      { error: "Failed to send notification" },
      { status: 500 }
    );
  }
}
