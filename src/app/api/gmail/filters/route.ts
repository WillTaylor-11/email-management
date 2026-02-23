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

    const response = await gmail.users.settings.filters.list({
      userId: "me",
    });

    const filters = (response.data.filter || []).map((filter) => ({
      id: filter.id,
      criteria: {
        from: filter.criteria?.from,
        to: filter.criteria?.to,
        subject: filter.criteria?.subject,
        query: filter.criteria?.query,
        hasAttachment: filter.criteria?.hasAttachment,
      },
      action: {
        addLabelIds: filter.action?.addLabelIds,
        removeLabelIds: filter.action?.removeLabelIds,
        forward: filter.action?.forward,
      },
    }));

    return NextResponse.json(filters);
  } catch (error) {
    console.error("Error fetching filters:", error);
    return NextResponse.json(
      { error: "Failed to fetch filters" },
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
    const { criteria, action } = body;

    if (!criteria || !action) {
      return NextResponse.json(
        { error: "Both criteria and action are required" },
        { status: 400 }
      );
    }

    const response = await gmail.users.settings.filters.create({
      userId: "me",
      requestBody: {
        criteria: {
          from: criteria.from || undefined,
          to: criteria.to || undefined,
          subject: criteria.subject || undefined,
          query: criteria.query || undefined,
          hasAttachment: criteria.hasAttachment || undefined,
        },
        action: {
          addLabelIds: action.addLabelIds || undefined,
          removeLabelIds: action.removeLabelIds || undefined,
          forward: action.forward || undefined,
        },
      },
    });

    return NextResponse.json({
      id: response.data.id,
      criteria: {
        from: response.data.criteria?.from,
        to: response.data.criteria?.to,
        subject: response.data.criteria?.subject,
        query: response.data.criteria?.query,
        hasAttachment: response.data.criteria?.hasAttachment,
      },
      action: {
        addLabelIds: response.data.action?.addLabelIds,
        removeLabelIds: response.data.action?.removeLabelIds,
        forward: response.data.action?.forward,
      },
    });
  } catch (error) {
    console.error("Error creating filter:", error);
    return NextResponse.json(
      { error: "Failed to create filter" },
      { status: 500 }
    );
  }
}
