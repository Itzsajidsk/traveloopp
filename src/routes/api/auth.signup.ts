import { createFileRoute } from "@tanstack/react-router";
import { POST_SIGNUP } from './auth';

export const Route = createFileRoute("/api/auth/signup")({
  component: () => null,
});

export async function POST(request: Request): Promise<Response> {
  return POST_SIGNUP(request);
}
