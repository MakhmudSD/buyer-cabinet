import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveState, scenarios } from "../../../../../lib/demo-states";
import { demoActions, TransitionError } from "../../../../../lib/demo-actions";
import { applyDemoAction } from "../../../../../lib/demo-repo";
import { trainingOrder } from "../../../../../lib/order";

const payload = z.object({
  sessionId: z.uuid(),
  state: z.string().refine((state) => Object.hasOwn(scenarios, state)),
});
const actionSchema = z.enum(demoActions);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ number: string; action: string }> },
) {
  const { number, action } = await params;
  if (number !== trainingOrder.number)
    return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
  const parsedAction = actionSchema.safeParse(action);
  if (!parsedAction.success)
    return NextResponse.json(
      { error: "Действие не найдено." },
      { status: 404 },
    );
  const key = z.uuid().safeParse(request.headers.get("Idempotency-Key"));
  const input = payload.safeParse(await request.json().catch(() => null));
  if (!key.success || !input.success)
    return NextResponse.json(
      { error: "Некорректные данные запроса." },
      { status: 400 },
    );
  try {
    const result = await applyDemoAction({
      orderNumber: number,
      sessionId: input.data.sessionId,
      key: key.data,
      state: resolveState(input.data.state),
      action: parsedAction.data,
    });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof TransitionError)
      return NextResponse.json({ error: error.message }, { status: 409 });
    console.error("Demo action database unavailable");
    return NextResponse.json(
      { error: "Не удалось сохранить действие. Попробуйте ещё раз." },
      { status: 503 },
    );
  }
}
