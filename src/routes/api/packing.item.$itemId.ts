import { createFileRoute } from "@tanstack/react-router";
import { PUT_PACKING_ITEM, DELETE_PACKING_ITEM } from './packing';

export const Route = createFileRoute("/api/packing/item/$itemId")({
  component: () => null,
});

export async function PUT(request: Request, { params }: { params: { itemId: string } }): Promise<Response> {
  return PUT_PACKING_ITEM(request, { params });
}

export async function DELETE(request: Request, { params }: { params: { itemId: string } }): Promise<Response> {
  return DELETE_PACKING_ITEM(request, { params });
}
