import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: session.accessToken as string });
    const gmail = google.gmail({ version: "v1", auth });

    const response = await gmail.users.labels.list({ userId: "me" });
    const labels = response.data.labels || [];

    // Fetch detailed info for each label
    const detailedLabels = await Promise.all(
      labels.map(async (label) => {
        try {
          const detail = await gmail.users.labels.get({
            userId: "me",
            id: label.id!,
          });
          return {
            id: detail.data.id,
            name: detail.data.name,
            type: detail.data.type,
            messageListVisibility: detail.data.messageListVisibility,
            labelListVisibility: detail.data.labelListVisibility,
            messagesTotal: detail.data.messagesTotal,
            messagesUnread: detail.data.messagesUnread,
          };
        } catch {
          return {
            id: label.id,
            name: label.name,
            type: label.type,
          };
        }
      })
    );

    return NextResponse.json(detailedLabels);
  } catch (error) {
    console.error("Error fetching labels:", error);
    return NextResponse.json(
      { error: "Failed to fetch labels" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: session.accessToken as string });
    const gmail = google.gmail({ version: "v1", auth });

    const body = await request.json();
    const { name, labelListVisibility, messageListVisibility } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Label name is required" },
        { status: 400 }
      );
    }

    const response = await gmail.users.labels.create({
      userId: "me",
      requestBody: {
        name,
        labelListVisibility: labelListVisibility || "labelShow",
        messageListVisibility: messageListVisibility || "show",
      },
    });

    return NextResponse.json({
      id: response.data.id,
      name: response.data.name,
      type: response.data.type,
      messageListVisibility: response.data.messageListVisibility,
      labelListVisibility: response.data.labelListVisibility,
    });
  } catch (error) {
    console.error("Error creating label:", error);
    return NextResponse.json(
      { error: "Failed to create label" },
      { status: 500 }
    );
  }
}
