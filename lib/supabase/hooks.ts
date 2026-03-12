"use client"

import { useEffect, useState, useCallback } from 'react'
import { createClient } from './client'
import type { RealtimeChannel } from '@supabase/supabase-js'

export type UserRole = 'kisan' | 'vyapari' | 'driver'

export interface Profile {
  id: string
  full_name: string
  phone: string
  role: UserRole
  village: string
  upi_id: string | null
  created_at: string
  updated_at: string
}

export interface Harvest {
  id: string
  farmer_id: string
  crop_type: string
  quantity_kg: number
  price_per_kg: number
  description: string | null
  image_url: string | null
  location: string
  available_from: string
  status: 'available' | 'reserved' | 'sold'
  created_at: string
  updated_at: string
  synced: boolean
  // Joined data
  farmer?: Profile
}

export interface Order {
  id: string
  harvest_id: string
  buyer_id: string
  quantity_kg: number
  total_amount: number
  status: 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled'
  payment_method: 'upi' | 'cod'
  payment_status: 'pending' | 'partial' | 'completed'
  created_at: string
  updated_at: string
  // Joined data
  harvest?: Harvest
  buyer?: Profile
}

export interface BulkBuyGroup {
  id: string
  harvest_id: string
  organizer_id: string
  target_quantity_kg: number
  current_quantity_kg: number
  deadline: string
  status: 'open' | 'filled' | 'closed' | 'cancelled'
  created_at: string
  // Joined data
  harvest?: Harvest
  organizer?: Profile
  participants?: BulkBuyParticipant[]
}

export interface BulkBuyParticipant {
  id: string
  group_id: string
  buyer_id: string
  quantity_kg: number
  joined_at: string
  buyer?: Profile
}

export interface TruckBooking {
  id: string
  driver_id: string
  route_from: string
  route_to: string
  departure_time: string
  capacity_kg: number
  booked_kg: number
  price_per_kg: number
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  created_at: string
  // Joined data
  driver?: Profile
}

// Hook to get current user and profile
export function useUser() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setProfile(profile)
      }

      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      setUser(session?.user ?? null)
      
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        setProfile(profile)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = useCallback(async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }, [])

  return { user, profile, loading, signOut }
}

// Hook to get harvests with real-time updates
export function useHarvests(filters?: { status?: string; crop_type?: string; farmer_id?: string }) {
  const [harvests, setHarvests] = useState<Harvest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    let channel: RealtimeChannel

    const fetchHarvests = async () => {
      let query = supabase
        .from('harvests')
        .select(`
          *,
          farmer:profiles!harvests_farmer_id_fkey(*)
        `)
        .order('created_at', { ascending: false })

      if (filters?.status) {
        query = query.eq('status', filters.status)
      }
      if (filters?.crop_type) {
        query = query.eq('crop_type', filters.crop_type)
      }
      if (filters?.farmer_id) {
        query = query.eq('farmer_id', filters.farmer_id)
      }

      const { data, error } = await query

      if (error) {
        setError(error.message)
      } else {
        setHarvests(data || [])
      }
      setLoading(false)
    }

    fetchHarvests()

    // Set up real-time subscription
    channel = supabase
      .channel('harvests-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'harvests' },
        () => {
          fetchHarvests()
        }
      )
      .subscribe()

    return () => {
      channel?.unsubscribe()
    }
  }, [filters?.status, filters?.crop_type, filters?.farmer_id])

  return { harvests, loading, error }
}

// Hook to get orders with real-time updates
export function useOrders(filters?: { buyer_id?: string; status?: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    let channel: RealtimeChannel

    const fetchOrders = async () => {
      let query = supabase
        .from('orders')
        .select(`
          *,
          harvest:harvests(*,farmer:profiles!harvests_farmer_id_fkey(*)),
          buyer:profiles!orders_buyer_id_fkey(*)
        `)
        .order('created_at', { ascending: false })

      if (filters?.buyer_id) {
        query = query.eq('buyer_id', filters.buyer_id)
      }
      if (filters?.status) {
        query = query.eq('status', filters.status)
      }

      const { data, error } = await query

      if (error) {
        setError(error.message)
      } else {
        setOrders(data || [])
      }
      setLoading(false)
    }

    fetchOrders()

    channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          fetchOrders()
        }
      )
      .subscribe()

    return () => {
      channel?.unsubscribe()
    }
  }, [filters?.buyer_id, filters?.status])

  return { orders, loading, error }
}

// Hook to get bulk buy groups
export function useBulkBuyGroups(filters?: { status?: string }) {
  const [groups, setGroups] = useState<BulkBuyGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    let channel: RealtimeChannel

    const fetchGroups = async () => {
      let query = supabase
        .from('bulk_buy_groups')
        .select(`
          *,
          harvest:harvests(*,farmer:profiles!harvests_farmer_id_fkey(*)),
          organizer:profiles!bulk_buy_groups_organizer_id_fkey(*),
          participants:bulk_buy_participants(*, buyer:profiles!bulk_buy_participants_buyer_id_fkey(*))
        `)
        .order('deadline', { ascending: true })

      if (filters?.status) {
        query = query.eq('status', filters.status)
      }

      const { data, error } = await query

      if (error) {
        setError(error.message)
      } else {
        setGroups(data || [])
      }
      setLoading(false)
    }

    fetchGroups()

    channel = supabase
      .channel('bulk-buy-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bulk_buy_groups' },
        () => {
          fetchGroups()
        }
      )
      .subscribe()

    return () => {
      channel?.unsubscribe()
    }
  }, [filters?.status])

  return { groups, loading, error }
}

// Hook to get truck bookings
export function useTruckBookings(filters?: { driver_id?: string; status?: string }) {
  const [bookings, setBookings] = useState<TruckBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    let channel: RealtimeChannel

    const fetchBookings = async () => {
      let query = supabase
        .from('truck_bookings')
        .select(`
          *,
          driver:profiles!truck_bookings_driver_id_fkey(*)
        `)
        .order('departure_time', { ascending: true })

      if (filters?.driver_id) {
        query = query.eq('driver_id', filters.driver_id)
      }
      if (filters?.status) {
        query = query.eq('status', filters.status)
      }

      const { data, error } = await query

      if (error) {
        setError(error.message)
      } else {
        setBookings(data || [])
      }
      setLoading(false)
    }

    fetchBookings()

    channel = supabase
      .channel('truck-bookings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'truck_bookings' },
        () => {
          fetchBookings()
        }
      )
      .subscribe()

    return () => {
      channel?.unsubscribe()
    }
  }, [filters?.driver_id, filters?.status])

  return { bookings, loading, error }
}
