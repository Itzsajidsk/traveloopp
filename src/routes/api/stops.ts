import { ApiResponse, Stop, CreateStopRequest, query, queryOne, insert, update, remove } from '@/lib/api';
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

// GET /api/stops - Get stops for user's trips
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
    const tripId = url.searchParams.get('trip_id');

    let stops: Stop[];

    if (tripId) {
      // Get stops for specific trip
      stops = await query<Stop>(`
        SELECT s.* FROM stops s
        JOIN trips t ON s.trip_id = t.id
        WHERE s.trip_id = ? AND t.user_id = ?
        ORDER BY s.order_index ASC
      `, [tripId, userId]);
    } else {
      // Get all stops for user
      stops = await query<Stop>(`
        SELECT s.* FROM stops s
        JOIN trips t ON s.trip_id = t.id
        WHERE t.user_id = ?
        ORDER BY t.start_date ASC, s.order_index ASC
      `, [userId]);
    }

    return Response.json({
      success: true,
      data: stops,
    } as ApiResponse);

  } catch (error) {
    console.error('Get stops error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}

// POST /api/stops - Create new stop
export async function POST(request: Request): Promise<Response> {
  try {
    const userId = verifyToken(request);
    if (!userId) {
      return Response.json({
        success: false,
        error: 'Unauthorized',
      } as ApiResponse, { status: 401 });
    }

    const body: CreateStopRequest = await request.json();
    const { trip_id, city_id, arrival_date, departure_date, notes, order_index } = body;

    // Validate input
    if (!trip_id || !city_id) {
      return Response.json({
        success: false,
        error: 'Missing required fields: trip_id, city_id',
      } as ApiResponse, { status: 400 });
    }

    // Verify user owns the trip
    const tripCheck = await queryOne('SELECT id FROM trips WHERE id = ? AND user_id = ?', [trip_id, userId]);
    if (!tripCheck) {
      return Response.json({
        success: false,
        error: 'Trip not found or access denied',
      } as ApiResponse, { status: 404 });
    }

    // Verify city exists
    const cityCheck = await queryOne('SELECT id FROM cities WHERE id = ?', [city_id]);
    if (!cityCheck) {
      return Response.json({
        success: false,
        error: 'City not found',
      } as ApiResponse, { status: 404 });
    }

    // Validate dates if both are provided
    if (arrival_date && departure_date) {
      const arrival = new Date(arrival_date);
      const departure = new Date(departure_date);
      if (departure < arrival) {
        return Response.json({
          success: false,
          error: 'Departure date must be after arrival date',
        } as ApiResponse, { status: 400 });
      }
    }

    // Create stop
    const stopId = uuidv4();
    
    await insert('stops', {
      id: stopId,
      trip_id,
      city_id,
      arrival_date: arrival_date ? new Date(arrival_date) : null,
      departure_date: departure_date ? new Date(departure_date) : null,
      notes,
      order_index: order_index || 0,
    });

    const stop = await queryOne<Stop>('SELECT * FROM stops WHERE id = ?', [stopId]);

    return Response.json({
      success: true,
      data: stop,
      message: 'Stop created successfully',
    } as ApiResponse);

  } catch (error) {
    console.error('Create stop error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
