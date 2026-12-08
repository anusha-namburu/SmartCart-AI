import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.savedBasket.delete({
      where: { id },
    });
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /api/baskets/[id] error:", err);
    return NextResponse.json(
      { error: "Saved basket not found or could not be deleted" },
      { status: 404 }
    );
  }
}