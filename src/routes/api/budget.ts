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

// GET /api/budget/categories - Get all budget categories
export async function GET(): Promise<Response> {
  try {
    const categories = await query(`
      SELECT * FROM budget_categories 
      ORDER BY name ASC
    `);

    return Response.json({
      success: true,
      data: categories,
    } as ApiResponse);

  } catch (error) {
    console.error('Get budget categories error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// GET /api/budget/trip/$tripId - Get budget breakdown for specific trip
export async function GET_TRIP_BUDGET(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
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

    const budgetBreakdown = await query(`
      SELECT 
        bb.*,
        bc.name as category_name,
        bc.description as category_description,
        bc.icon as category_icon,
        bc.color as category_color
      FROM trip_budget_breakdown bb
      JOIN budget_categories bc ON bb.category_id = bc.id
      WHERE bb.trip_id = ?
      ORDER BY bc.name ASC
    `, [params.tripId]);

    // Calculate totals
    const totals = await queryOne(`
      SELECT 
        SUM(estimated_cost) as total_estimated,
        SUM(actual_cost) as total_actual,
        t.budget as trip_budget
      FROM trip_budget_breakdown bb
      JOIN trips t ON bb.trip_id = t.id
      WHERE bb.trip_id = ?
    `, [params.tripId]);

    return Response.json({
      success: true,
      data: {
        breakdown: budgetBreakdown,
        totals: totals || { total_estimated: 0, total_actual: 0, trip_budget: 0 },
      },
    } as ApiResponse);

  } catch (error) {
    console.error('Get trip budget error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// POST /api/budget/trip/$tripId - Create or update budget breakdown
export async function POST_TRIP_BUDGET(request: Request, { params }: { params: { tripId: string } }): Promise<Response> {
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
    const { category_id, estimated_cost, actual_cost, notes } = body;

    // Validate input
    if (!category_id) {
      return Response.json({
        success: false,
        error: 'Missing required field: category_id',
      } as ApiResponse, { status: 400 });
    }

    // Check if budget breakdown already exists for this category
    const existing = await queryOne(`
      SELECT id FROM trip_budget_breakdown 
      WHERE trip_id = ? AND category_id = ?
    `, [params.tripId, category_id]);

    if (existing) {
      // Update existing
      const updateData: any = {};
      if (estimated_cost !== undefined) updateData.estimated_cost = estimated_cost;
      if (actual_cost !== undefined) updateData.actual_cost = actual_cost;
      if (notes !== undefined) updateData.notes = notes;
      updateData.updated_at = new Date();

      await update('trip_budget_breakdown', existing.id, updateData);
    } else {
      // Create new
      const budgetId = uuidv4();
      await insert('trip_budget_breakdown', {
        id: budgetId,
        trip_id: params.tripId,
        category_id,
        estimated_cost: estimated_cost || 0,
        actual_cost: actual_cost || 0,
        notes,
      });
    }

    return Response.json({
      success: true,
      message: 'Budget breakdown updated successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Create/update trip budget error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
