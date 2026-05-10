import { createFileRoute } from "@tanstack/react-router";
import { POST_LOGIN } from './auth';

export const Route = createFileRoute("/api/auth/login")({
  component: () => null,
});

export async function POST(request: Request): Promise<Response> {
  return POST_LOGIN(request);
}
