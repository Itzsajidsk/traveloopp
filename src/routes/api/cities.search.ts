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

// GET /api/cities/search - Search cities with filters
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
    const region = url.searchParams.get('region');
    const country = url.searchParams.get('country');
    const maxCostIndex = url.searchParams.get('max_cost_index');
    const minPopularity = url.searchParams.get('min_popularity');
    const search = url.searchParams.get('search');

    let whereConditions = [];
    let params: any[] = [];

    // Build WHERE clause
    if (region) {
      whereConditions.push('region = ?');
      params.push(region);
    }

    if (country) {
      whereConditions.push('country = ?');
      params.push(country);
    }

    if (maxCostIndex) {
      whereConditions.push('cost_index <= ?');
      params.push(parseInt(maxCostIndex));
    }

    if (minPopularity) {
      whereConditions.push('popularity >= ?');
      params.push(parseInt(minPopularity));
    }

    if (search) {
      whereConditions.push('(name LIKE ? OR country LIKE ? OR blurb LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const cities = await query(`
      SELECT * FROM cities 
      ${whereClause}
      ORDER BY popularity DESC, name ASC
    `, params);

    return Response.json({
      success: true,
      data: cities,
    } as ApiResponse);

  } catch (error) {
    console.error('Search cities error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
