export type AuthMode = "login" | "register" | "forgot" | "reset";

export type UserProfile = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  profile_image_url?: string | null;
  role: string;
  status: string;
  is_active: boolean;
  is_verified: boolean;
  created_at?: string | null;
};

export type DashboardOverview = {
  role?: string;
  total_users?: number;
  total_suppliers?: number;
  total_agents?: number;
  total_customers?: number;
  total_bookings?: number;
  total_revenue?: number;
  total_products?: number;
  total_commission?: number;
  upcoming_bookings?: number;
  completed_bookings?: number;
  message?: string;
};

export type RoleOption = {
  id?: number;
  key: string;
  label: string;
};

export type ActivityItem = {
  title: string;
  description: string;
};

export type NotificationItem = {
  title?: string;
  message?: string;
};

export type SystemSettings = {
  id: number;
  company_name: string;
  support_email: string;
  mail_to?: string | null;
  mail_cc?: string | null;
  mail_bcc?: string | null;
  timezone: string;
  currency: string;
  bookings_enabled: boolean;
  maintenance_mode: boolean;
  desktop_notifications: boolean;
  email_notifications: boolean;
};

export type EmailTemplate = {
  id: number;
  key: string;
  name: string;
  subject: string;
  text_body: string;
  html_body: string;
  is_active: boolean;
};

export type UserSettings = {
  id: number;
  user_id: number;
  display_name: string;
  phone?: string | null;
  profile_image_url?: string | null;
  timezone: string;
  language: string;
  theme: string;
  email_notifications: boolean;
  booking_notifications: boolean;
};

export type RolePermission = {
  id: number;
  role_key: string;
  role_label: string;
  can_view_dashboard: boolean;
  can_view_users: boolean;
  can_update_users: boolean;
  can_manage_roles: boolean;
  can_manage_permissions: boolean;
  can_manage_settings: boolean;
};

export type ModulePermission = {
  id: number;
  role_key: string;
  role_label: string;
  module_key: string;
  module_label: string;
  can_get: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
};

export type ApiEnvelope<T> = {
  status: boolean;
  data: T;
  message?: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: UserProfile;
};

export type FormState = {
  name: string;
  email: string;
  phone: string;
  password: string;
  resetToken: string;
  role: string;
};

export type Toast = {
  id: number;
  message: string;
  type: "success" | "error" | "info";
};
