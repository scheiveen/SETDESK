import { Loader as Spinner } from "@/components/loader";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ReviewRoom, type Review } from "@/components/review-room";
import { addComment, approve } from "./actions";

export const metadata: Metadata = { title: "Revisão · SETDESK", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Loader({ params }: { params: PageProps<"/r/[token]">["params"] }) {
  const { token } = await params;
  if (!UUID.test(token)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_review", { p_token: token });
  if (!data) notFound();
  return (
    <ReviewRoom
      mode="client"
      review={data as unknown as Review}
      onComment={addComment.bind(null, token)}
      onApprove={approve.bind(null, token)}
    />
  );
}

export default function ReviewPage({ params }: PageProps<"/r/[token]">) {
  return (
    <Suspense fallback={<Spinner />}>
      <Loader params={params} />
    </Suspense>
  );
}
