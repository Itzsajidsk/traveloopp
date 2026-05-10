import { createFileRoute } from "@tanstack/react-router";
import { GET_TRIP_PACKING, POST_TRIP_PACKING } from './packing';

export const Route = createFileRoute("/api/packing/trip/$tripId")({
  component: () => null,
});

export async function GET(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
  return GET_TRIP_PACKING(request, { params });
}

export async function POST(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
  return POST_TRIP_PACKING(request, { params });
}
