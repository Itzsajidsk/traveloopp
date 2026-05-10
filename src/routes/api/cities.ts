import { ApiResponse, City, query } from '@/lib/api';

// GET /api/cities - Get all cities
export async function GET(): Promise<Response> {
  try {
    const cities = await query<City>(`
      SELECT * FROM cities 
      ORDER BY popularity DESC, name ASC
    `);

    return Response.json({
      success: true,
      data: cities,
    } as ApiResponse);

  } catch (error) {
    console.error('Get cities error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error',
    } as ApiResponse, { status: 500 });
  }
}
