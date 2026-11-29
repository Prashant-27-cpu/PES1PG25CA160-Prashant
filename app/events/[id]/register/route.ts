import { NextRequest } from "next/server";
import { POST as createRegistration } from "@/app/api/registrations/route";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const registrationRequest = new NextRequest(request.url, {
    method: "POST",
    headers: request.headers,
    body: JSON.stringify({ eventId: id }),
  });

  return createRegistration(registrationRequest);
}