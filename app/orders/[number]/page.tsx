import { notFound } from 'next/navigation';
import { OrderCabinet } from '../../../components/OrderCabinet';
import { trainingOrder } from '../../../lib/order';
import { resolveState } from '../../../lib/demo-states';

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ state?: string | string[] }> }) {
  const { number } = await params;
  const { state } = await searchParams;
  if (number !== trainingOrder.number) notFound();
  return <OrderCabinet order={trainingOrder} state={resolveState(typeof state === 'string' ? state : undefined)}/>;
}
