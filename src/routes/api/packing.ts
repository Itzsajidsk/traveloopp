import { ApiResponse, query, queryOne, insert, update, remove } from '@/lib/api';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';

// Middleware to verify JWT token
function verifyToken(request: Request): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

// GET /api/packing/trip/$tripId - Get packing list for specific trip
export async function GET_TRIP_PACKING(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    // Verify user owns the trip
    const tripCheck = await queryOne(`
      SELECT id FROM trips WHERE id = ? AND user_id = ?
    `, [params.tripId, userId]);

    if (!tripCheck) {
      return Response.json({
        success: false,
        error: 'Trip not found or access denied',
      } as ApiResponse, { status: 404 });
    }

    const packingItems = await query(`
      SELECT * FROM packing_lists 
      WHERE trip_id = ? 
      ORDER BY category ASC, order_index ASC
    `, [params.tripId]);

    // Group by category
    const groupedItems = packingItems.reduce((acc: any, item: any) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {});

    return Response.json({
      success: true,
      data: {
        items: packingItems,
        grouped: groupedItems,
      },
    } as ApiResponse);

  } catch (error) {
    console.error('Get packing list error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// POST /api/packing/trip/$tripId - Add packing item
export async function POST_TRIP_PACKING(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    // Verify user owns the trip
    const tripCheck = await queryOne(`
      SELECT id FROM trips WHERE id = ? AND user_id = ?
    `, [params.tripId, userId]);

    if (!tripCheck) {
      return Response.json({
        success: false,
        error: 'Trip not found or access denied',
      } as ApiResponse, { status: 404 });
    }

    const body = await request.json();
    const { name, description, quantity, category } = body;

    // Validate input
    if (!name) {
      return Response.json({
        success: false,
        error: 'Missing required field: name',
      } as ApiResponse, { status: 400 });
    }

    // Get the highest order index for this trip and category
    const maxOrder = await queryOne(`
      SELECT MAX(order_index) as max_order 
      FROM packing_lists 
      WHERE trip_id = ? AND category = ?
    `, [params.tripId, category || 'General']);

    const packingId = uuidv4();
    await insert('packing_lists', {
      id: packingId,
      trip_id: params.tripId,
      name,
      description,
      quantity: quantity || 1,
      category: category || 'General',
      order_index: (maxOrder?.max_order || 0) + 1,
    });

    const newItem = await queryOne(`
      SELECT * FROM packing_lists WHERE id = ?
    `, [packingId]);

    return Response.json({
      success: true,
      data: newItem,
      message: 'Packing item added successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Add packing item error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// PUT /api/packing/item/$itemId - Update packing item
export async function PUT_PACKING_ITEM(request: Request, { params }: { params: { itemId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    // Verify user owns the packing item
    const itemCheck = await queryOne(`
      SELECT pl.id FROM packing_lists pl
      JOIN trips t ON pl.trip_id = t.id
      WHERE pl.id = ? AND t.user_id = ?
    `, [params.itemId, userId]);

    if (!itemCheck) {
      return Response.json({
        success: false,
        error: 'Packing item not found or access denied',
      } as ApiResponse, { status: 404 });
    }

    const body = await request.json();
    const { name, description, quantity, category, is_checked, order_index } = body;

    // Build update object with only provided fields
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (quantity !== undefined) updateData.quantity = quantity;
    if (category !== undefined) updateData.category = category;
    if (is_checked !== undefined) updateData.is_checked = is_checked;
    if (order_index !== undefined) updateData.order_index = order_index;
    updateData.updated_at = new Date();

    const success = await update('packing_lists', params.itemId, updateData);

    if (!success) {
      return Response.json({
        success: false,
        error: 'Failed to update packing item',
      } as ApiResponse, { status: 500 });
    }

    const updatedItem = await queryOne(`
      SELECT * FROM packing_lists WHERE id = ?
    `, [params.itemId]);

    return Response.json({
      success: true,
      data: updatedItem,
      message: 'Packing item updated successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Update packing item error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// DELETE /api/packing/item/$itemId - Delete packing item
export async function DELETE_PACKING_ITEM(request: Request, { params }: { params: { itemId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    // Verify user owns the packing item
    const itemCheck = await queryOne(`
      SELECT pl.id FROM packing_lists pl
      JOIN trips t ON pl.trip_id = t.id
      WHERE pl.id = ? AND t.user_id = ?
    `, [params.itemId, userId]);

    if (!itemCheck) {
      return Response.json({
        success: false,
        error: 'Packing item not found or access denied',
      } as ApiResponse, { status: 404 });
    }

    const success = await remove('packing_lists', params.itemId);

    if (!success) {
      return Response.json({
        success: false,
        error: 'Failed to delete packing item',
      } as ApiResponse, { status: 500 });
    }

    return Response.json({
      success: true,
      message: 'Packing item deleted successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Delete packing item error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
