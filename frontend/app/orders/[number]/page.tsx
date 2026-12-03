import { OrderView } from "@/components/OrderView";

export const metadata = { title: "Order" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ placed?: string }> }) {
  const [{ number }, { placed }] = await Promise.all([params, searchParams]);
  return <OrderView number={encodeURIComponent(number)} placed={placed === "1"} />;
}
