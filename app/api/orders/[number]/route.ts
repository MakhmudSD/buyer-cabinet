import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrder } from "../../../../lib/order-repo";
import {
  getDemoState,
  resolveState,
  scenarios,
} from "../../../../lib/demo-states";
import { getDemoSession } from "../../../../lib/demo-repo";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;
  const state = new URL(request.url).searchParams.get("state");
  if (state !== null && !Object.hasOwn(scenarios, state))
    return NextResponse.json(
      { error: "Неизвестное демо-состояние." },
      { status: 400 },
    );
  const result = await getOrder(number);
  if (!result)
    return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
  const sessionHeader = request.headers.get("X-Demo-Session");
  let session = null;
  if (sessionHeader !== null) {
    const id = z.uuid().safeParse(sessionHeader);
    if (!id.success)
      return NextResponse.json(
        { error: "Некорректный идентификатор сессии." },
        { status: 400 },
      );
    try {
      session = await getDemoSession(number, id.data);
      if (!session)
        return NextResponse.json(
          { error: "Демо-сессия не найдена." },
          { status: 404 },
        );
    } catch {
      return NextResponse.json(
        { error: "Не удалось прочитать демо-сессию." },
        { status: 503 },
      );
    }
  }
  return NextResponse.json(
    {
      ...result,
      view: getDemoState(
        result.order,
        session?.state ?? resolveState(state ?? undefined),
      ),
      ...(session ? { session } : {}),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
