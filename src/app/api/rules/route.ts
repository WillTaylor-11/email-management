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

    const rules = await prisma.customRule.findMany({
      where: { userId: session.userId },
      orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(rules);
  } catch (error) {
    console.error("Error fetching rules:", error);
    return NextResponse.json(
      { error: "Failed to fetch rules" },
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
    const { name, description, conditions, actions, priority, isActive } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Rule name is required" },
        { status: 400 }
      );
    }

    if (!conditions || !Array.isArray(conditions)) {
      return NextResponse.json(
        { error: "Conditions must be an array" },
        { status: 400 }
      );
    }

    if (!actions || !Array.isArray(actions)) {
      return NextResponse.json(
        { error: "Actions must be an array" },
        { status: 400 }
      );
    }

    const rule = await prisma.customRule.create({
      data: {
        userId: session.userId,
        name,
        description: description || null,
        conditions: JSON.stringify(conditions),
        actions: JSON.stringify(actions),
        priority: typeof priority === "number" ? priority : 0,
        isActive: typeof isActive === "boolean" ? isActive : true,
      },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    console.error("Error creating rule:", error);
    return NextResponse.json(
      { error: "Failed to create rule" },
      { status: 500 }
    );
  }
}
