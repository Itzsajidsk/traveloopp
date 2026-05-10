import { ApiResponse, query } from '@/lib/api';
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

// GET /api/activities/search - Search activities with filters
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
    const cityId = url.searchParams.get('city_id');
    const type = url.searchParams.get('type');
    const maxCost = url.searchParams.get('max_cost');
    const minRating = url.searchParams.get('min_rating');
    const duration = url.searchParams.get('duration');
    const popular = url.searchParams.get('popular');
    const search = url.searchParams.get('search');

    let whereConditions = [];
    let params: any[] = [];

    // Build WHERE clause
    if (cityId) {
      whereConditions.push('at.city_id = ?');
      params.push(cityId);
    }

    if (type) {
      whereConditions.push('at.type = ?');
      params.push(type);
    }

    if (maxCost) {
      whereConditions.push('at.estimated_cost <= ?');
      params.push(parseFloat(maxCost));
    }

    if (minRating) {
      whereConditions.push('at.rating >= ?');
      params.push(parseFloat(minRating));
    }

    if (duration) {
      whereConditions.push('at.duration LIKE ?');
      params.push(`%${duration}%`);
    }

    if (popular === 'true') {
      whereConditions.push('at.is_popular = TRUE');
    }

    if (search) {
      whereConditions.push('(at.name LIKE ? OR at.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const activities = await query(`
      SELECT 
        at.*,
        c.name as city_name,
        c.country as city_country,
        c.image as city_image
      FROM activity_templates at
      JOIN cities c ON at.city_id = c.id
      ${whereClause}
      ORDER BY at.is_popular DESC, at.rating DESC, at.name ASC
    `, params);

    return Response.json({
      success: true,
      data: activities,
    } as ApiResponse);

  } catch (error) {
    console.error('Search activities error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
