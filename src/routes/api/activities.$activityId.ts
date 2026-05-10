import { ApiResponse, Activity, queryOne, update, remove, query } from '@/lib/api';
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

// GET /api/activities/$activityId - Get specific activity
export async function GET(request: Request, { params }: { params: { activityId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    const activity = await queryOne<Activity>(`
      SELECT a.* FROM activities a
      JOIN stops s ON a.stop_id = s.id
      JOIN trips t ON s.trip_id = t.id
      WHERE a.id = ? AND t.user_id = ?
    `, [params.activityId, userId]);

    if (!activity) {
      return Response.json({
        success: false,
        error: 'Activity not found',
      } as ApiResponse, { status: 404 });
    }

    return Response.json({
      success: true,
      data: activity,
    } as ApiResponse);

  } catch (error) {
    console.error('Get activity error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// PUT /api/activities/$activityId - Update activity
export async function PUT(request: Request, { params }: { params: { activityId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    // Check if activity exists and user owns it
    const existingActivity = await queryOne<Activity>(`
      SELECT a.* FROM activities a
      JOIN stops s ON a.stop_id = s.id
      JOIN trips t ON s.trip_id = t.id
      WHERE a.id = ? AND t.user_id = ?
    `, [params.activityId, userId]);

    if (!existingActivity) {
      return Response.json({
        success: false,
        error: 'Activity not found',
      } as ApiResponse, { status: 404 });
    }

    const body = await request.json();
    const { name, type, duration, cost, rating, description, scheduled_date, order_index } = body;

    // Build update object with only provided fields
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (type !== undefined) {
      const validTypes = ['Sightseeing', 'Food', 'Adventure', 'Culture', 'Nature'];
      if (!validTypes.includes(type)) {
        return Response.json({
          success: false,
          error: 'Invalid activity type',
        } as ApiResponse, { status: 400 });
      }
      updateData.type = type;
    }
    if (duration !== undefined) updateData.duration = duration;
    if (cost !== undefined) updateData.cost = cost;
    if (rating !== undefined) updateData.rating = rating;
    if (description !== undefined) updateData.description = description;
    if (scheduled_date !== undefined) updateData.scheduled_date = scheduled_date ? new Date(scheduled_date) : null;
    if (order_index !== undefined) updateData.order_index = order_index;

    updateData.updated_at = new Date();

    const success = await update('activities', params.activityId, updateData);

    if (!success) {
      return Response.json({
        success: false,
        error: 'Failed to update activity',
      } as ApiResponse, { status: 500 });
    }

    const updatedActivity = await queryOne<Activity>('SELECT * FROM activities WHERE id = ?', [params.activityId]);

    return Response.json({
      success: true,
      data: updatedActivity,
      message: 'Activity updated successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Update activity error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// DELETE /api/activities/$activityId - Delete activity
export async function DELETE(request: Request, { params }: { params: { activityId: string } }): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    // Check if activity exists and user owns it
    const existingActivity = await queryOne<Activity>(`
      SELECT a.* FROM activities a
      JOIN stops s ON a.stop_id = s.id
      JOIN trips t ON s.trip_id = t.id
      WHERE a.id = ? AND t.user_id = ?
    `, [params.activityId, userId]);

    if (!existingActivity) {
      return Response.json({
        success: false,
        error: 'Activity not found',
      } as ApiResponse, { status: 404 });
    }

    const success = await remove('activities', params.activityId);

    if (!success) {
      return Response.json({
        success: false,
        error: 'Failed to delete activity',
      } as ApiResponse, { status: 500 });
    }

    return Response.json({
      success: true,
      message: 'Activity deleted successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Delete activity error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
