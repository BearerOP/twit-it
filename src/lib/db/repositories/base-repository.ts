import { PrismaClient } from '@prisma/client'
import { prisma } from '../prisma'

/**
 * Base Repository Class
 * Provides common CRUD operations for all repositories
 */
export abstract class BaseRepository<T> {
  protected db: PrismaClient

  constructor() {
    this.db = prisma
  }

  /**
   * Get the Prisma model delegate for this repository
   * Each repository must implement this to return the correct model
   */
  protected abstract getModel(): any

  /**
   * Find a single record by ID
   */
  async findById(id: string): Promise<T | null> {
    try {
      return await this.getModel().findUnique({
        where: { id },
      })
    } catch (error) {
      console.error(`Error finding ${this.constructor.name} by ID:`, error)
      throw error
    }
  }

  /**
   * Find all records with optional filters
   */
  async findAll(options?: {
    where?: any
    orderBy?: any
    skip?: number
    take?: number
  }): Promise<T[]> {
    try {
      return await this.getModel().findMany(options)
    } catch (error) {
      console.error(`Error finding all ${this.constructor.name}:`, error)
      throw error
    }
  }

  /**
   * Create a new record
   */
  async create(data: any): Promise<T> {
    try {
      return await this.getModel().create({
        data,
      })
    } catch (error) {
      console.error(`Error creating ${this.constructor.name}:`, error)
      throw error
    }
  }

  /**
   * Update a record by ID
   */
  async update(id: string, data: any): Promise<T> {
    try {
      return await this.getModel().update({
        where: { id },
        data,
      })
    } catch (error) {
      console.error(`Error updating ${this.constructor.name}:`, error)
      throw error
    }
  }

  /**
   * Delete a record by ID
   */
  async delete(id: string): Promise<T> {
    try {
      return await this.getModel().delete({
        where: { id },
      })
    } catch (error) {
      console.error(`Error deleting ${this.constructor.name}:`, error)
      throw error
    }
  }

  /**
   * Count records with optional filters
   */
  async count(where?: any): Promise<number> {
    try {
      return await this.getModel().count({ where })
    } catch (error) {
      console.error(`Error counting ${this.constructor.name}:`, error)
      throw error
    }
  }

  /**
   * Check if a record exists
   */
  async exists(id: string): Promise<boolean> {
    const count = await this.count({ id })
    return count > 0
  }
}
