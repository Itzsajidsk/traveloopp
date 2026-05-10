import { ApiResponse, Activity, query, queryOne, insert, update, remove } from '@/lib/api';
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

// GET /api/activities - Get activities for user's trips
export async function GET(request: Request): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    const url = new URL(request.url);
    const stopId = url.searchParams.get('stop_id');
    const tripId = url.searchParams.get('trip_id');

    let activities: Activity[];

    if (stopId) {
      // Get activities for specific stop
      activities = await query<Activity>(`
        SELECT a.* FROM activities a
        JOIN stops s ON a.stop_id = s.id
        JOIN trips t ON s.trip_id = t.id
        WHERE a.stop_id = ? AND t.user_id = ?
        ORDER BY a.order_index ASC
      `, [stopId, userId]);
    } else if (tripId) {
      // Get activities for specific trip
      activities = await query<Activity>(`
        SELECT a.* FROM activities a
        JOIN stops s ON a.stop_id = s.id
        JOIN trips t ON s.trip_id = t.id
        WHERE s.trip_id = ? AND t.user_id = ?
        ORDER BY s.order_index ASC, a.order_index ASC
      `, [tripId, userId]);
    } else {
      // Get all activities for user
      activities = await query<Activity>(`
        SELECT a.* FROM activities a
        JOIN stops s ON a.stop_id = s.id
        JOIN trips t ON s.trip_id = t.id
        WHERE t.user_id = ?
        ORDER BY t.start_date ASC, s.order_index ASC, a.order_index ASC
      `, [userId]);
    }

    return Response.json({
      success: true,
      data: activities,
    } as ApiResponse);

  } catch (error) {
    console.error('Get activities error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// POST /api/activities - Create new activity
export async function POST(request: Request): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    const body = await request.json();
    const { stop_id, name, type, duration, cost, rating, description, scheduled_date, order_index } = body;

    // Validate input
    if (!stop_id || !name || !type || !duration) {
      return Response.json({
        success: false,
        error: 'Missing required fields: stop_id, name, type, duration',
      } as ApiResponse, { status: 400 });
    }

    // Validate type
    const validTypes = ['Sightseeing', 'Food', 'Adventure', 'Culture', 'Nature'];
    if (!validTypes.includes(type)) {
      return Response.json({
        success: false,
        error: 'Invalid activity type',
      } as ApiResponse, { status: 400 });
    }

    // Verify user owns the stop
    const stopCheck = await queryOne(`
      SELECT s.id FROM stops s
      JOIN trips t ON s.trip_id = t.id
      WHERE s.id = ? AND t.user_id = ?
    `, [stop_id, userId]);

    if (!stopCheck) {
      return Response.json({
        success: false,
        error: 'Stop not found or access denied',
      } as ApiResponse, { status: 404 });
    }

    // Create activity
    const activityId = uuidv4();
    
    await insert('activities', {
      id: activityId,
      stop_id,
      name,
      type,
      duration,
      cost,
      rating,
      description,
      scheduled_date: scheduled_date ? new Date(scheduled_date) : null,
      order_index: order_index || 0,
    });

    const activity = await queryOne<Activity>('SELECT * FROM activities WHERE id = ?', [activityId]);

    return Response.json({
      success: true,
      data: activity,
      message: 'Activity created successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Create activity error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
