import { notFound } from "next/navigation";
import { OrderCabinet } from "../../../components/OrderCabinet";
import { getOrder } from "../../../lib/order-repo";
import { resolveState } from "../../../lib/demo-states";

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
}) {
  const { number } = await params;
  const { state } = await searchParams;
  const result = await getOrder(number);
  if (!result) notFound();
  return (
    <OrderCabinet
      order={result.order}
      state={resolveState(typeof state === "string" ? state : undefined)}
    />
  );
}
