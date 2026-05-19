export type Profile = {
  id: string;
  role: 'donor' | 'ngo';
  full_name: string;
  org_name: string;
  location: string;
  verified: boolean;
};

export type FoodListing = {
  id: string;
  donor_id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expiry_date: string;
  status: 'available' | 'claimed' | 'picked_up' | 'expired';
  urgent: boolean;
  location: string;
  notes?: string;
  photos?: string[];
  created_at?: string;
};

export type PickupRequest = {
  id: string;
  listing_id: string;
  ngo_id: string;
  donor_id: string;
  pickup_date: string;
  pickup_time: string;
  status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
  message?: string;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  text: string;
  read: boolean;
  created_at: string;
};
