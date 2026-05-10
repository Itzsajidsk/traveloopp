import { createFileRoute } from "@tanstack/react-router";
import { GET_TRIP_BUDGET, POST_TRIP_BUDGET } from './budget';

export const Route = createFileRoute("/api/budget/trip/$tripId")({
  component: () => null,
});

export async function GET(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
  return GET_TRIP_BUDGET(request, { params });
}

export async function POST(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
  return POST_TRIP_BUDGET(request, { params });
}
