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

    const reports = await prisma.report.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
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
    const { type, config, name: reportName } = body;

    const validTypes = ["email-volume", "label-distribution", "rule-activity"];
    if (!type || !validTypes.includes(type)) {
      return NextResponse.json(
        {
          error: `Invalid report type. Must be one of: ${validTypes.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (!config?.dateRange?.start || !config?.dateRange?.end) {
      return NextResponse.json(
        { error: "Date range (start and end) is required in config" },
        { status: 400 }
      );
    }

    const startDate = new Date(config.dateRange.start);
    const endDate = new Date(config.dateRange.end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid date format in date range" },
        { status: 400 }
      );
    }

    if (startDate > endDate) {
      return NextResponse.json(
        { error: "Start date must be before end date" },
        { status: 400 }
      );
    }

    // Generate report data based on type
    let reportData: Record<string, unknown> = {};

    switch (type) {
      case "email-volume": {
        reportData = {
          type: "email-volume",
          dateRange: { start: config.dateRange.start, end: config.dateRange.end },
          summary: {
            totalEmails: 0,
            received: 0,
            sent: 0,
            avgPerDay: 0,
          },
          dailyBreakdown: [],
        };
        break;
      }
      case "label-distribution": {
        reportData = {
          type: "label-distribution",
          dateRange: { start: config.dateRange.start, end: config.dateRange.end },
          summary: {
            totalLabels: 0,
            topLabel: null,
            unlabeledEmails: 0,
          },
          distribution: [],
        };
        break;
      }
      case "rule-activity": {
        const rules = await prisma.customRule.findMany({
          where: { userId: session.userId },
          select: { id: true, name: true, isActive: true },
        });

        reportData = {
          type: "rule-activity",
          dateRange: { start: config.dateRange.start, end: config.dateRange.end },
          summary: {
            totalRules: rules.length,
            activeRules: rules.filter((r) => r.isActive).length,
            totalExecutions: 0,
          },
          ruleBreakdown: rules.map((rule) => ({
            ruleId: rule.id,
            ruleName: rule.name,
            isActive: rule.isActive,
            executions: 0,
            lastExecuted: null,
          })),
        };
        break;
      }
    }

    // Save the report
    const report = await prisma.report.create({
      data: {
        userId: session.userId,
        name: reportName || `${type} report`,
        type,
        config: JSON.stringify(config),
        data: JSON.stringify(reportData),
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Error generating report:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}
