import { createFileRoute } from '@tanstack/react-router';
import pool from './db';

// API response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Trip types
export interface Trip {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  start_date: Date;
  end_date: Date;
  budget?: number;
  status: 'planning' | 'upcoming' | 'active' | 'completed';
  cover_image?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateTripRequest {
  name: string;
  description?: string;
  start_date: string;
  end_date: string;
  budget?: number;
}

// Stop types
export interface Stop {
  id: string;
  trip_id: string;
  city_id: string;
  arrival_date?: Date;
  departure_date?: Date;
  notes?: string;
  order_index: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateStopRequest {
  trip_id: string;
  city_id: string;
  arrival_date?: string;
  departure_date?: string;
  notes?: string;
  order_index: number;
}

// Activity types
export interface Activity {
  id: string;
  stop_id: string;
  name: string;
  type: 'Sightseeing' | 'Food' | 'Adventure' | 'Culture' | 'Nature';
  duration: string;
  cost?: number;
  rating?: number;
  description?: string;
  scheduled_date?: Date;
  order_index: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateActivityRequest {
  stop_id: string;
  name: string;
  type: Activity['type'];
  duration: string;
  cost?: number;
  rating?: number;
  description?: string;
  scheduled_date?: string;
  order_index: number;
}

// City types
export interface City {
  id: string;
  name: string;
  country: string;
  region: string;
  cost_index: number; // 1-5
  popularity: number; // 1-100
  image: string;
  blurb: string;
  created_at: Date;
  updated_at: Date;
}

// API utility functions
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`/api${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Request failed',
        message: data.message,
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Database query helpers
export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function insert(table: string, data: Record<string, any>): Promise<string> {
  const keys = Object.keys(data);
  const placeholders = keys.map(() => '?').join(', ');
  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
  
  const [result] = await pool.execute(sql, Object.values(data));
  return (result as any).insertId;
}

export async function update(table: string, id: string, data: Record<string, any>): Promise<boolean> {
  const keys = Object.keys(data);
  const setClause = keys.map(key => `${key} = ?`).join(', ');
  const sql = `UPDATE ${table} SET ${setClause} WHERE id = ?`;
  
  const [result] = await pool.execute(sql, [...Object.values(data), id]);
  return (result as any).affectedRows > 0;
}

export async function remove(table: string, id: string): Promise<boolean> {
  const sql = `DELETE FROM ${table} WHERE id = ?`;
  const [result] = await pool.execute(sql, [id]);
  return (result as any).affectedRows > 0;
}
