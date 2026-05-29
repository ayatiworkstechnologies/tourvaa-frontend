"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Bell,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import Sidebar, { type DashboardSection } from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import StatCard from "@/components/dashboard/StatCard";
import RecentBooking from "@/components/dashboard/RecentBooking";
import type {
  ActivityItem,
  DashboardOverview,
  EmailTemplate,
  FormState,
  ModulePermission,
  NotificationItem,
  RoleOption,
  SystemSettings,
  UserProfile,
  UserSettings,
} from "@/types/app";

type DashboardScreenProps = {
  activities: ActivityItem[];
  emailTemplates: EmailTemplate[];
  modulePermissions: ModulePermission[];
  notifications: NotificationItem[];
  onCreateModulePermission: (data: Omit<ModulePermission, "id">) => Promise<void>;
  onCreateEmailTemplate: (data: Omit<EmailTemplate, "id">) => Promise<void>;
  onCreateRole: (data: Omit<RoleOption, "id">) => Promise<void>;
  onCreateUser: (data: FormState) => Promise<void>;
  onDeleteModulePermission: (permissionId: number) => Promise<void>;
  onDeleteRole: (roleId: number) => Promise<void>;
  onDeleteUser: (userId: number) => Promise<void>;
  onLogout: () => void;
  onNotify: (message: string, type?: "success" | "error" | "info") => void;
  onUpdateModulePermissions: (updates: ModulePermission[]) => Promise<void>;
  onUpdateEmailTemplate: (
    templateKey: string,
    updates: Pick<
      EmailTemplate,
      "subject" | "text_body" | "html_body" | "is_active"
    >
  ) => Promise<void>;
  onUpdateRole: (roleId: number, data: Pick<RoleOption, "label">) => Promise<void>;
  onUpdateSettings: (updates: Omit<SystemSettings, "id">) => Promise<void>;
  onUploadProfileImage: (file: File) => Promise<string>;
  onUpdateUserSettings: (
    updates: Omit<UserSettings, "id" | "user_id">
  ) => Promise<void>;
  onUpdateUser: (
    userId: number,
    updates: Partial<
      Pick<UserProfile, "status" | "is_active" | "is_verified" | "name" | "phone">
    >
  ) => Promise<void>;
  overview: DashboardOverview | null;
  roles: RoleOption[];
  settings: SystemSettings | null;
  user: UserProfile;
  userSettings: UserSettings | null;
  users: UserProfile[];
  usersRestricted: boolean;
};

const sectionTitles: Record<DashboardSection, string> = {
  home: "Dashboard",
  users: "Users",
  roles: "Roles",
  permissions: "Permissions",
  settings: "General Settings",
  emailTemplates: "Email Templates",
  profile: "Profile Settings",
};

type CrudMode = "create" | "edit" | "view";

type CrudModalState<T> = {
  mode: CrudMode | null;
  record: T | null;
};

export default function DashboardScreen({
  activities,
  emailTemplates,
  modulePermissions,
  notifications,
  onCreateModulePermission,
  onCreateEmailTemplate,
  onCreateRole,
  onCreateUser,
  onDeleteModulePermission,
  onDeleteRole,
  onDeleteUser,
  onLogout,
  onNotify,
  onUpdateModulePermissions,
  onUpdateEmailTemplate,
  onUpdateRole,
  onUpdateSettings,
  onUploadProfileImage,
  onUpdateUserSettings,
  onUpdateUser,
  overview,
  roles,
  settings,
  user,
  userSettings,
  users,
  usersRestricted,
}: DashboardScreenProps) {
  const [activeSection, setActiveSection] = useState<DashboardSection>("home");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [userModal, setUserModal] = useState<CrudModalState<UserProfile>>({
    mode: null,
    record: null,
  });
  const [roleModal, setRoleModal] = useState<CrudModalState<RoleOption>>({
    mode: null,
    record: null,
  });
  const [emailTemplateModalOpen, setEmailTemplateModalOpen] = useState(false);
  const canVerifyUsers = user.role === "super_admin" || user.role === "admin";

  const statCards = useMemo(
    () => [
      {
        title: "Total Bookings",
        value: String(overview?.total_bookings ?? 0),
        active: true,
        color: "purple" as const,
      },
      {
        title: "Total Users",
        value: String(overview?.total_users ?? overview?.total_customers ?? 0),
        color: "pink" as const,
      },
      {
        title: "Suppliers",
        value: String(overview?.total_suppliers ?? overview?.total_products ?? 0),
        color: "green" as const,
      },
      {
        title: "Revenue",
        value: `$${overview?.total_revenue ?? overview?.total_commission ?? 0}`,
        color: "green" as const,
      },
    ],
    [overview]
  );

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return users;
    }

    return users.filter((item) =>
      [item.name, item.email, item.role, item.status]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [searchQuery, users]);

  function handleSectionChange(section: DashboardSection) {
    setActiveSection(section);
  }

  async function updateAccount(
    userId: number,
    updates: Partial<
      Pick<UserProfile, "status" | "is_active" | "is_verified" | "name" | "phone">
    >
  ) {
    setUpdatingUserId(userId);

    try {
      await onUpdateUser(userId, updates);
    } finally {
      setUpdatingUserId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f6fa]">
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close menu overlay"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/35 lg:hidden"
        />
      )}

      <Sidebar
        activeSection={activeSection}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSectionChange={handleSectionChange}
      />

      <section className="min-h-screen lg:pl-[230px]">
        <Topbar
          notifications={notifications}
          title={sectionTitles[activeSection]}
          searchQuery={searchQuery}
          userImageUrl={user.profile_image_url}
          userName={user.name}
          onLogout={onLogout}
          onMenuClick={() => setMobileSidebarOpen(true)}
          onSearchChange={setSearchQuery}
          onSettingsClick={() => setActiveSection("profile")}
        />

        <div className="px-4 py-6 sm:px-5 lg:px-8 lg:py-8">
          {activeSection === "home" && (
            <>
          <div className="mb-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm font-medium text-[#6546d9]">
                {user.role.replace("_", " ")}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-[#292738] sm:text-2xl">
                Welcome, {user.name}
              </h2>
              <p className="mt-2 text-sm text-[#777386]">
                {overview?.message ?? "Backend dashboard data loaded"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-[#4b485b] md:justify-end">
              <Bell size={18} className="text-[#6546d9]" />
              <span>Status: {user.status}</span>
              <StatusBadge
                active={user.is_verified}
                offLabel="Not verified"
                onLabel="Verified"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card, index) => (
              <StatCard key={card.title} {...card} delay={index * 0.05} />
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#292738]">
                  Recent Activities
                </h3>
                <Activity size={18} className="text-[#6546d9]" />
              </div>

              <div className="space-y-4">
                {activities.length ? (
                  activities.map((item, index) => (
                    <div
                      key={`${item.title}-${index}`}
                      className="rounded-md border border-slate-200 p-4"
                    >
                      <p className="text-sm font-semibold text-[#292738]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-[#777386]">
                        {item.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#777386]">
                    No recent activities from backend.
                  </p>
                )}
              </div>
            </section>

            <RecentBooking onAction={onNotify} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#292738]">
                  Backend Roles
                </h3>
                <ShieldCheck size={18} className="text-[#6546d9]" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {roles.map((role) => (
                  <div
                    key={role.key}
                    className="rounded-md border border-slate-200 px-3 py-3"
                  >
                    <p className="text-sm font-semibold text-[#292738]">
                      {role.label}
                    </p>
                    <p className="mt-1 text-xs text-[#777386]">{role.key}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#292738]">
                  Notifications
                </h3>
                <Bell size={18} className="text-[#6546d9]" />
              </div>

              {notifications.length ? (
                <div className="space-y-3">
                  {notifications.map((item, index) => (
                    <div
                      key={`${item.title ?? "notification"}-${index}`}
                      className="rounded-md border border-slate-200 p-4"
                    >
                      <p className="text-sm font-semibold text-[#292738]">
                        {item.title ?? "Notification"}
                      </p>
                      <p className="mt-1 text-sm text-[#777386]">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#777386]">
                  Backend returned no notifications yet.
                </p>
              )}
            </section>
          </div>
            </>
          )}

          {activeSection === "users" && (
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-5 grid gap-4 xl:grid-cols-[1fr_auto]">
              <div>
                <h3 className="text-lg font-semibold text-[#292738]">
                  User Verification
                </h3>
                <p className="mt-1 text-sm text-[#777386]">
                  Review pending accounts, verify users, and control active access.
                </p>
              </div>

              <div className="grid gap-3 text-center sm:grid-cols-3 xl:grid-cols-[repeat(3,minmax(80px,1fr))_auto]">
                <MiniStat label="Pending" value={users.filter((item) => item.status === "pending").length} />
                <MiniStat label="Verified" value={users.filter((item) => item.is_verified).length} />
                <MiniStat label="Inactive" value={users.filter((item) => !item.is_active).length} />
                <button
                  type="button"
                  onClick={() => setUserModal({ mode: "create", record: null })}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#6546d9] px-4 text-sm font-semibold text-white transition hover:bg-[#5638c4]"
                >
                  <Plus size={17} />
                  Add User
                </button>
              </div>
            </div>

            {usersRestricted ? (
              <p className="rounded-md bg-[#fff8e6] px-4 py-3 text-sm text-[#8b6414]">
                `/api/users/` is restricted for this role. Login as super_admin,
                admin, or sub_admin to view user records.
              </p>
            ) : filteredUsers.length ? (
              <>
              <div className="grid gap-3 md:hidden">
                {filteredUsers.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-md border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-semibold text-[#292738]">
                          {item.name}
                        </h4>
                        <p className="mt-1 truncate text-sm text-[#777386]">
                          {item.email}
                        </p>
                        <p className="mt-1 text-xs font-semibold uppercase text-[#6546d9]">
                          {item.role}
                        </p>
                      </div>
                      <StatusBadge
                        active={item.status === "approved"}
                        offLabel={item.status}
                        onLabel="approved"
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <StatusBadge
                        active={item.is_verified}
                        offLabel="not verified"
                        onLabel="verified"
                      />
                      <StatusBadge
                        active={item.is_active}
                        offLabel="inactive"
                        onLabel="active"
                      />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setUserModal({ mode: "view", record: item })}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-semibold text-[#4b4858] transition hover:border-[#6546d9] hover:text-[#6546d9]"
                      >
                        <Eye size={14} />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserModal({ mode: "edit", record: item })}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-semibold text-[#4b4858] transition hover:border-[#6546d9] hover:text-[#6546d9]"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={
                          !canVerifyUsers ||
                          updatingUserId === item.id ||
                          (item.status === "approved" && item.is_verified)
                        }
                        onClick={() =>
                          updateAccount(item.id, {
                            status: "approved",
                            is_verified: true,
                            is_active: true,
                          })
                        }
                        className="h-10 rounded-md bg-[#6546d9] px-3 text-xs font-semibold text-white transition hover:bg-[#5638c4] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        disabled={!canVerifyUsers || updatingUserId === item.id}
                        onClick={() =>
                          updateAccount(item.id, {
                            status: "rejected",
                            is_verified: false,
                            is_active: false,
                          })
                        }
                        className="h-10 rounded-md border border-slate-200 px-3 text-xs font-semibold text-[#4b4858] transition hover:border-[#c9234d] hover:text-[#c9234d] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        disabled={!canVerifyUsers || updatingUserId === item.id}
                        onClick={() => onDeleteUser(item.id)}
                        className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-semibold text-[#4b4858] transition hover:border-[#c9234d] hover:text-[#c9234d] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[860px] border-collapse">
                  <thead>
                    <tr className="bg-[#f2f3f5] text-left">
                      <th className="rounded-l-md px-4 py-3 text-xs font-semibold text-[#8d8998]">
                        Name
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-[#8d8998]">
                        Email
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-[#8d8998]">
                        Role
                      </th>
                      <th className="rounded-r-md px-4 py-3 text-xs font-semibold text-[#8d8998]">
                        Status
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-[#8d8998]">
                        Verification
                      </th>
                      <th className="rounded-r-md px-4 py-3 text-xs font-semibold text-[#8d8998]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-100 last:border-b-0"
                      >
                        <td className="px-4 py-4 text-sm font-medium text-[#292738]">
                          {item.name}
                        </td>
                        <td className="px-4 py-4 text-sm text-[#4b4858]">
                          {item.email}
                        </td>
                        <td className="px-4 py-4 text-sm text-[#6546d9]">
                          {item.role}
                        </td>
                        <td className="px-4 py-4 text-sm text-[#4b4858]">
                          <StatusBadge
                            active={item.status === "approved"}
                            offLabel={item.status}
                            onLabel="approved"
                          />
                        </td>
                        <td className="px-4 py-4 text-sm text-[#4b4858]">
                          <StatusBadge
                            active={item.is_verified}
                            offLabel="not verified"
                            onLabel="verified"
                          />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            <IconButton
                              label="View user"
                              onClick={() =>
                                setUserModal({ mode: "view", record: item })
                              }
                            />
                            <IconButton
                              icon="edit"
                              label="Edit user"
                              onClick={() =>
                                setUserModal({ mode: "edit", record: item })
                              }
                            />
                            <button
                              type="button"
                              disabled={
                                !canVerifyUsers ||
                                updatingUserId === item.id ||
                                (item.status === "approved" && item.is_verified)
                              }
                              onClick={() =>
                                updateAccount(item.id, {
                                  status: "approved",
                                  is_verified: true,
                                  is_active: true,
                                })
                              }
                              className="h-9 rounded-md bg-[#6546d9] px-3 text-xs font-semibold text-white transition hover:bg-[#5638c4] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              disabled={!canVerifyUsers || updatingUserId === item.id}
                              onClick={() =>
                                updateAccount(item.id, {
                                  status: "rejected",
                                  is_verified: false,
                                  is_active: false,
                                })
                              }
                              className="h-9 rounded-md border border-slate-200 px-3 text-xs font-semibold text-[#4b4858] transition hover:border-[#c9234d] hover:text-[#c9234d] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              disabled={!canVerifyUsers || updatingUserId === item.id}
                              onClick={() => onDeleteUser(item.id)}
                              className="h-9 rounded-md border border-slate-200 px-3 text-xs font-semibold text-[#4b4858] transition hover:border-[#c9234d] hover:text-[#c9234d] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ) : (
              <p className="text-sm text-[#777386]">
                No users match the current search.
              </p>
            )}
          </section>
          )}

          {activeSection === "roles" && (
            <SectionShell
              icon={ShieldCheck}
              title="Roles"
              description="Create and manage roles available in the admin system."
            >
              <div className="mb-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setRoleModal({ mode: "create", record: null })}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-[#6546d9] px-4 text-sm font-semibold text-white transition hover:bg-[#5638c4]"
                >
                  <Plus size={17} />
                  Add Role
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {roles.map((role) => (
                  <div
                    key={role.key}
                    className="rounded-md border border-slate-200 bg-white px-4 py-4"
                  >
                    <p className="text-sm font-semibold text-[#292738]">
                      {role.label}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-xs text-[#777386]">{role.key}</p>
                      <div className="flex gap-2">
                        <IconButton
                          label="View role"
                          onClick={() => setRoleModal({ mode: "view", record: role })}
                        />
                        <IconButton
                          icon="edit"
                          label="Edit role"
                          onClick={() => setRoleModal({ mode: "edit", record: role })}
                        />
                        {role.id && (
                          <button
                            type="button"
                            onClick={() => onDeleteRole(role.id as number)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#4b4858] transition hover:border-[#c9234d] hover:text-[#c9234d]"
                            title="Delete role"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionShell>
          )}

          {activeSection === "permissions" && (
            <SectionShell
              icon={KeyRound}
              title="Permissions"
              description="Update Get, Create, Update, and Delete access for every role and module."
            >
              {modulePermissions.length ? (
                <ModulePermissionsForm
                  key={modulePermissions.map((item) => item.id).join("-")}
                  onCreate={onCreateModulePermission}
                  onDelete={onDeleteModulePermission}
                  permissions={modulePermissions}
                  roles={roles}
                  onSubmit={onUpdateModulePermissions}
                />
              ) : (
                <p className="rounded-md bg-[#fff8e6] px-4 py-3 text-sm text-[#8b6414]">
                  Permissions are available for super admin and admin accounts.
                </p>
              )}
            </SectionShell>
          )}

          {activeSection === "settings" && (
            <SectionShell
              icon={Settings}
              title={sectionTitles[activeSection]}
              description="Manage system-wide settings for the Tourvaa admin workspace."
            >
              {settings ? (
                <SettingsForm settings={settings} onSubmit={onUpdateSettings} />
              ) : (
                <p className="rounded-md bg-[#fff8e6] px-4 py-3 text-sm text-[#8b6414]">
                  General settings are available for super admin and admin accounts.
                </p>
              )}
            </SectionShell>
          )}

          {activeSection === "emailTemplates" && (
            <SectionShell
              icon={Mail}
              title={sectionTitles[activeSection]}
              description="View and update the emails sent for account creation and password reset."
            >
              <div className="mb-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setEmailTemplateModalOpen(true)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#6546d9] px-4 text-sm font-semibold text-white transition hover:bg-[#5638c4] sm:w-auto"
                >
                  <Plus size={17} />
                  Add Template
                </button>
              </div>
              {emailTemplates.length ? (
                <div className="grid gap-5">
                  {emailTemplates.map((template) => (
                    <EmailTemplateForm
                      key={template.key}
                      template={template}
                      onSubmit={onUpdateEmailTemplate}
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-md bg-[#fff8e6] px-4 py-3 text-sm text-[#8b6414]">
                  Email templates are available for super admin and admin accounts.
                </p>
              )}
            </SectionShell>
          )}

          {activeSection === "profile" && (
            <SectionShell
              icon={UserRound}
              title={sectionTitles[activeSection]}
              description="Manage profile preferences for the logged-in user."
            >
              <div className="mb-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center gap-4">
                  {user.profile_image_url ? (
                    <img
                      src={user.profile_image_url}
                      alt={user.name}
                      className="h-14 w-14 rounded-full object-cover ring-4 ring-[#eef9f8]"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eef9f8] text-[#25a99a]">
                      <span className="text-lg font-bold uppercase">
                        {getInitial(user.name)}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-[#292738]">
                      {user.name}
                    </h3>
                    <p className="text-sm text-[#777386]">{user.email}</p>
                    {user.phone && (
                      <p className="text-sm text-[#777386]">{user.phone}</p>
                    )}
                  </div>
                  <StatusBadge
                    active={user.is_verified}
                    offLabel="not verified"
                    onLabel="verified"
                  />
                </div>
              </div>
              {userSettings ? (
                <UserSettingsForm
                  key={`${userSettings.id}-${userSettings.display_name}-${userSettings.phone ?? ""}-${userSettings.profile_image_url ?? ""}`}
                  settings={userSettings}
                  onUploadProfileImage={onUploadProfileImage}
                  onSubmit={onUpdateUserSettings}
                />
              ) : (
                <p className="rounded-md bg-[#fff8e6] px-4 py-3 text-sm text-[#8b6414]">
                  User settings are loading for this account.
                </p>
              )}
            </SectionShell>
          )}
        </div>
      </section>

      <CrudModal
        mode={userModal.mode}
        title="User"
        onClose={() => setUserModal({ mode: null, record: null })}
      >
        {userModal.mode && (
          <UserCrudForm
            mode={userModal.mode}
            record={userModal.record}
            roles={roles}
            onCancel={() => setUserModal({ mode: null, record: null })}
            onCreate={onCreateUser}
            onUpdate={async (userId, updates) => {
              await onUpdateUser(userId, updates);
              setUserModal({ mode: null, record: null });
            }}
          />
        )}
      </CrudModal>

      <CrudModal
        mode={roleModal.mode}
        title="Role"
        onClose={() => setRoleModal({ mode: null, record: null })}
      >
        {roleModal.mode && (
          <RoleCrudForm
            mode={roleModal.mode}
            record={roleModal.record}
            onCancel={() => setRoleModal({ mode: null, record: null })}
            onCreate={async (data) => {
              await onCreateRole(data);
              setRoleModal({ mode: null, record: null });
            }}
            onUpdate={async (roleId, data) => {
              await onUpdateRole(roleId, data);
              setRoleModal({ mode: null, record: null });
            }}
          />
        )}
      </CrudModal>

      <CrudModal
        mode={emailTemplateModalOpen ? "create" : null}
        title="Email Template"
        onClose={() => setEmailTemplateModalOpen(false)}
      >
        <EmailTemplateCreateForm
          onCancel={() => setEmailTemplateModalOpen(false)}
          onCreate={async (data) => {
            await onCreateEmailTemplate(data);
            setEmailTemplateModalOpen(false);
          }}
        />
      </CrudModal>
    </main>
  );
}

function CrudModal({
  children,
  mode,
  onClose,
  title,
}: {
  children: React.ReactNode;
  mode: CrudMode | null;
  onClose: () => void;
  title: string;
}) {
  if (!mode) {
    return null;
  }

  const actionTitle = mode === "create" ? "Add" : mode === "edit" ? "Edit" : "View";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4">
      <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-5">
          <h3 className="min-w-0 truncate text-base font-semibold text-[#292738] sm:text-lg">
            {actionTitle} {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#4b4858] transition hover:border-[#6546d9] hover:text-[#6546d9]"
            title="Close"
          >
            <X size={17} />
          </button>
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </section>
    </div>
  );
}

function IconButton({
  icon = "view",
  label,
  onClick,
}: {
  icon?: "view" | "edit";
  label: string;
  onClick: () => void;
}) {
  const Icon = icon === "edit" ? Pencil : Eye;

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#4b4858] transition hover:border-[#6546d9] hover:text-[#6546d9]"
      title={label}
    >
      <Icon size={15} />
    </button>
  );
}

function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string | number | boolean | null | undefined;
}) {
  return (
    <div className="rounded-md border border-slate-200 px-3 py-3">
      <p className="text-xs font-semibold uppercase text-[#8d8998]">{label}</p>
      <p className="mt-1 text-sm font-medium capitalize text-[#292738]">
        {String(value ?? "-")}
      </p>
    </div>
  );
}

type UserEditForm = {
  name: string;
  phone: string;
  status: string;
  is_active: boolean;
  is_verified: boolean;
};

function UserCrudForm({
  mode,
  onCancel,
  onCreate,
  onUpdate,
  record,
  roles,
}: {
  mode: CrudMode;
  onCancel: () => void;
  onCreate: (data: FormState) => Promise<void>;
  onUpdate: (
    userId: number,
    updates: Partial<
      Pick<UserProfile, "status" | "is_active" | "is_verified" | "name" | "phone">
    >
  ) => Promise<void>;
  record: UserProfile | null;
  roles: RoleOption[];
}) {
  const [saving, setSaving] = useState(false);
  const isView = mode === "view";

  const createForm = useForm<FormState>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      role: roles[0]?.key ?? "customer",
    },
  });
  const editForm = useForm<UserEditForm>({
    defaultValues: {
      name: record?.name ?? "",
      phone: record?.phone ?? "",
      status: record?.status ?? "pending",
      is_active: record?.is_active ?? true,
      is_verified: record?.is_verified ?? false,
    },
  });

  if (isView && record) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <ReadOnlyField label="Name" value={record.name} />
        <ReadOnlyField label="Email" value={record.email} />
        <ReadOnlyField label="Phone" value={record.phone} />
        <ReadOnlyField label="Role" value={record.role} />
        <ReadOnlyField label="Status" value={record.status} />
        <ReadOnlyField label="Verified" value={record.is_verified} />
      </div>
    );
  }

  async function submitCreate(data: FormState) {
    setSaving(true);
    try {
      await onCreate(data);
      onCancel();
    } finally {
      setSaving(false);
    }
  }

  async function submitEdit(data: UserEditForm) {
    if (!record) {
      return;
    }

    setSaving(true);
    try {
      await onUpdate(record.id, {
        ...data,
        phone: data.phone || null,
      });
    } finally {
      setSaving(false);
    }
  }

  if (mode === "create") {
    return (
      <form onSubmit={createForm.handleSubmit(submitCreate)} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <HookInput label="Name" register={createForm.register("name", { required: true })} />
          <HookInput label="Email" type="email" register={createForm.register("email", { required: true })} />
          <HookPasswordInput label="Password" register={createForm.register("password", { required: true })} />
          <HookInput label="Phone" register={createForm.register("phone")} />
          <HookSelect label="Role" register={createForm.register("role")} options={roles.map((role) => ({ label: role.label, value: role.key }))} />
        </div>
        <FormActions saving={saving} onCancel={onCancel} submitLabel="Create User" />
      </form>
    );
  }

  return (
    <form onSubmit={editForm.handleSubmit(submitEdit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <HookInput label="Name" register={editForm.register("name", { required: true })} />
        <HookInput label="Phone" register={editForm.register("phone")} />
        <HookInput label="Status" register={editForm.register("status", { required: true })} />
        <HookCheckbox label="Active" register={editForm.register("is_active")} />
        <HookCheckbox label="Verified" register={editForm.register("is_verified")} />
      </div>
      <FormActions saving={saving} onCancel={onCancel} submitLabel="Save User" />
    </form>
  );
}

function RoleCrudForm({
  mode,
  onCancel,
  onCreate,
  onUpdate,
  record,
}: {
  mode: CrudMode;
  onCancel: () => void;
  onCreate: (data: Omit<RoleOption, "id">) => Promise<void>;
  onUpdate: (roleId: number, data: Pick<RoleOption, "label">) => Promise<void>;
  record: RoleOption | null;
}) {
  const [saving, setSaving] = useState(false);
  const form = useForm<Omit<RoleOption, "id">>({
    defaultValues: {
      key: record?.key ?? "",
      label: record?.label ?? "",
    },
  });

  if (mode === "view" && record) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <ReadOnlyField label="Role Key" value={record.key} />
        <ReadOnlyField label="Role Label" value={record.label} />
      </div>
    );
  }

  async function submit(data: Omit<RoleOption, "id">) {
    setSaving(true);
    try {
      if (mode === "edit" && record?.id) {
        await onUpdate(record.id, { label: data.label });
      } else {
        await onCreate(data);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <HookInput
          disabled={mode === "edit"}
          label="Role Key"
          register={form.register("key", { required: true })}
        />
        <HookInput
          label="Role Label"
          register={form.register("label", { required: true })}
        />
      </div>
      <FormActions
        saving={saving}
        onCancel={onCancel}
        submitLabel={mode === "edit" ? "Save Role" : "Create Role"}
      />
    </form>
  );
}

function HookInput({
  disabled = false,
  label,
  register,
  type = "text",
}: {
  disabled?: boolean;
  label: string;
  register: UseFormRegisterReturn;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase text-[#8d8998]">
        {label}
      </span>
      <input
        disabled={disabled}
        type={type}
        {...register}
        className="h-11 w-full rounded-md border border-slate-200 px-3 text-sm text-[#292738] outline-none transition focus:border-[#6546d9] disabled:bg-slate-100"
      />
    </label>
  );
}

function HookPasswordInput({
  label,
  register,
}: {
  label: string;
  register: UseFormRegisterReturn;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase text-[#8d8998]">
        {label}
      </span>
      <div className="flex h-11 items-center rounded-md border border-slate-200 px-3 transition focus-within:border-[#6546d9]">
        <input
          type={visible ? "text" : "password"}
          {...register}
          className="w-full text-sm text-[#292738] outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="ml-2 text-[#777386] transition hover:text-[#6546d9]"
          title={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </label>
  );
}

function HookSelect({
  label,
  options,
  register,
}: {
  label: string;
  options: Array<{ label: string; value: string }>;
  register: UseFormRegisterReturn;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase text-[#8d8998]">
        {label}
      </span>
      <select
        {...register}
        className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-[#292738] outline-none transition focus:border-[#6546d9]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function HookTextarea({
  label,
  register,
  rows = 5,
}: {
  label: string;
  register: UseFormRegisterReturn;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase text-[#8d8998]">
        {label}
      </span>
      <textarea
        rows={rows}
        {...register}
        className="w-full resize-y rounded-md border border-slate-200 px-3 py-3 text-sm text-[#292738] outline-none transition focus:border-[#6546d9]"
      />
    </label>
  );
}

function HookCheckbox({
  label,
  register,
}: {
  label: string;
  register: UseFormRegisterReturn;
}) {
  return (
    <label className="flex h-11 items-center justify-between rounded-md border border-slate-200 px-3 text-sm font-semibold text-[#292738]">
      <span>{label}</span>
      <input type="checkbox" {...register} className="h-5 w-5 accent-[#6546d9]" />
    </label>
  );
}

function HookToggle({
  description,
  label,
  register,
}: {
  description: string;
  label: string;
  register: UseFormRegisterReturn;
}) {
  return (
    <label className="flex min-h-24 flex-col items-start justify-between gap-4 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center">
      <span>
        <span className="block text-sm font-semibold text-[#292738]">
          {label}
        </span>
        <span className="mt-1 block text-sm text-[#777386]">{description}</span>
      </span>
      <input type="checkbox" {...register} className="h-5 w-5 shrink-0 accent-[#6546d9]" />
    </label>
  );
}

function FormActions({
  onCancel,
  saving,
  submitLabel,
}: {
  onCancel: () => void;
  saving: boolean;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        className="h-10 rounded-md border border-slate-200 px-4 text-sm font-semibold text-[#4b4858] transition hover:border-[#6546d9] hover:text-[#6546d9]"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        className="h-10 rounded-md bg-[#6546d9] px-4 text-sm font-semibold text-white transition hover:bg-[#5638c4] disabled:opacity-60"
      >
        {saving ? "Saving..." : submitLabel}
      </button>
    </div>
  );
}

function EmailTemplateForm({
  onSubmit,
  template,
}: {
  onSubmit: (
    templateKey: string,
    updates: Pick<
      EmailTemplate,
      "subject" | "text_body" | "html_body" | "is_active"
    >
  ) => Promise<void>;
  template: EmailTemplate;
}) {
  const [saving, setSaving] = useState(false);
  const form = useForm<
    Pick<EmailTemplate, "subject" | "text_body" | "html_body" | "is_active">
  >({
    defaultValues: {
      subject: template.subject,
      text_body: template.text_body,
      html_body: template.html_body,
      is_active: template.is_active,
    },
  });
  const previewValues = useWatch({ control: form.control });
  const previewSubject = renderTemplatePreview(previewValues.subject ?? "");
  const previewText = renderTemplatePreview(previewValues.text_body ?? "");
  const previewHtml = renderTemplatePreview(previewValues.html_body ?? "");

  async function handleSubmit(
    data: Pick<EmailTemplate, "subject" | "text_body" | "html_body" | "is_active">
  ) {
    setSaving(true);

    try {
      await onSubmit(template.key, data);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-[#292738]">
            {template.name}
          </h3>
          <p className="mt-1 text-sm text-[#777386]">
            Template key: {template.key}
          </p>
        </div>
        <HookCheckbox label="Active" register={form.register("is_active")} />
      </div>

      <div className="grid gap-4">
        <HookInput
          label="Subject"
          register={form.register("subject", { required: true })}
        />
        <HookTextarea
          label="Text Body"
          register={form.register("text_body", { required: true })}
          rows={6}
        />
        <HookTextarea
          label="HTML Body"
          register={form.register("html_body", { required: true })}
          rows={10}
        />
      </div>

      <p className="mt-4 rounded-md bg-[#f8f8fb] px-4 py-3 text-xs text-[#777386]">
        Placeholders: {"{app_name}"}, {"{user_name}"}, {"{login_url}"}, {"{reset_url}"}, {"{expires_minutes}"}
      </p>

      <div className="mt-5 grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="rounded-md border border-slate-200 bg-[#fbfbfd] p-4">
          <p className="text-xs font-semibold uppercase text-[#8d8998]">
            Preview
          </p>
          <h4 className="mt-3 text-sm font-semibold text-[#292738]">
            {previewSubject || "Email subject preview"}
          </h4>
          <pre className="mt-3 max-h-64 whitespace-pre-wrap overflow-y-auto text-sm leading-6 text-[#4b4858]">
            {previewText || "Email text preview"}
          </pre>
        </div>

        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-[#fbfbfd] px-4 py-3">
            <p className="text-xs font-semibold uppercase text-[#8d8998]">
              HTML Preview
            </p>
          </div>
          <iframe
            title={`${template.name} email preview`}
            sandbox=""
            srcDoc={previewHtml || "<p>Email HTML preview</p>"}
            className="h-[360px] w-full bg-white"
          />
        </div>
      </div>

      <div className="mt-6 flex">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#6546d9] px-5 text-sm font-semibold text-white transition hover:bg-[#5638c4] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Template"}
        </button>
      </div>
    </form>
  );
}

function EmailTemplateCreateForm({
  onCancel,
  onCreate,
}: {
  onCancel: () => void;
  onCreate: (data: Omit<EmailTemplate, "id">) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const form = useForm<Omit<EmailTemplate, "id">>({
    defaultValues: {
      key: "",
      name: "",
      subject: "",
      text_body: "",
      html_body: "",
      is_active: true,
    },
  });
  const previewValues = useWatch({ control: form.control });
  const previewSubject = renderTemplatePreview(previewValues.subject ?? "");
  const previewText = renderTemplatePreview(previewValues.text_body ?? "");
  const previewHtml = renderTemplatePreview(previewValues.html_body ?? "");

  async function handleSubmit(data: Omit<EmailTemplate, "id">) {
    setSaving(true);

    try {
      await onCreate({
        ...data,
        key: data.key.trim().toLowerCase().replace(/\s+/g, "_"),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <HookInput
          label="Template Key"
          register={form.register("key", { required: true })}
        />
        <HookInput
          label="Template Name"
          register={form.register("name", { required: true })}
        />
      </div>
      <HookInput
        label="Subject"
        register={form.register("subject", { required: true })}
      />
      <HookTextarea
        label="Text Body"
        register={form.register("text_body", { required: true })}
        rows={5}
      />
      <HookTextarea
        label="HTML Body"
        register={form.register("html_body", { required: true })}
        rows={8}
      />
      <HookCheckbox label="Active" register={form.register("is_active")} />

      <div className="grid gap-4 xl:grid-cols-[300px_1fr]">
        <div className="rounded-md border border-slate-200 bg-[#fbfbfd] p-4">
          <p className="text-xs font-semibold uppercase text-[#8d8998]">
            Preview
          </p>
          <h4 className="mt-3 text-sm font-semibold text-[#292738]">
            {previewSubject || "Email subject preview"}
          </h4>
          <pre className="mt-3 max-h-48 whitespace-pre-wrap overflow-y-auto text-sm leading-6 text-[#4b4858]">
            {previewText || "Email text preview"}
          </pre>
        </div>
        <iframe
          title="New email template preview"
          sandbox=""
          srcDoc={previewHtml || "<p>Email HTML preview</p>"}
          className="h-64 w-full rounded-md border border-slate-200 bg-white"
        />
      </div>

      <FormActions
        saving={saving}
        onCancel={onCancel}
        submitLabel="Create Template"
      />
    </form>
  );
}

function renderTemplatePreview(value: string) {
  const sampleValues: Record<string, string> = {
    app_name: "Tourvaa",
    user_name: "Client Name",
    login_url: "https://tourvaa.com/login",
    reset_url: "https://tourvaa.com/reset-password?token=sample",
    expires_minutes: "30",
  };

  return value.replace(/\{(\w+)\}/g, (match, key) => sampleValues[key] ?? match);
}

function getInitial(name?: string | null) {
  return name?.trim().charAt(0) || "U";
}

function SettingsForm({
  onSubmit,
  settings,
}: {
  onSubmit: (updates: Omit<SystemSettings, "id">) => Promise<void>;
  settings: SystemSettings;
}) {
  const [saving, setSaving] = useState(false);
  const form = useForm<Omit<SystemSettings, "id">>({
    defaultValues: {
      company_name: settings.company_name,
      support_email: settings.support_email,
      mail_to: settings.mail_to ?? "",
      mail_cc: settings.mail_cc ?? "",
      mail_bcc: settings.mail_bcc ?? "",
      timezone: settings.timezone,
      currency: settings.currency,
      bookings_enabled: settings.bookings_enabled,
      maintenance_mode: settings.maintenance_mode,
      desktop_notifications: settings.desktop_notifications,
      email_notifications: settings.email_notifications,
    },
  });

  async function handleSubmit(data: Omit<SystemSettings, "id">) {
    setSaving(true);

    try {
      await onSubmit({ ...data, currency: data.currency.toUpperCase() });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <HookInput label="Company Name" register={form.register("company_name", { required: true })} />
        <HookInput label="Support Email" type="email" register={form.register("support_email", { required: true })} />
        <HookInput label="Timezone" register={form.register("timezone", { required: true })} />
        <HookInput label="Currency" register={form.register("currency", { required: true })} />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <HookInput
          label="To Mail"
          register={form.register("mail_to")}
        />
        <HookInput
          label="CC Mail"
          register={form.register("mail_cc")}
        />
        <HookInput
          label="BCC Mail"
          register={form.register("mail_bcc")}
        />
      </div>
      <p className="mt-2 text-xs text-[#777386]">
        Add multiple emails with commas, like admin@tourvaa.com, client@tourvaa.com.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <HookToggle
          description="Allow users and agents to create booking requests."
          label="Bookings Enabled"
          register={form.register("bookings_enabled")}
        />
        <HookToggle
          description="Mark the system as under maintenance for operations."
          label="Maintenance Mode"
          register={form.register("maintenance_mode")}
        />
        <HookToggle
          description="Allow the admin panel to show browser desktop notifications."
          label="Desktop Notifications"
          register={form.register("desktop_notifications")}
        />
        <HookToggle
          description="Allow system-level email notifications for admin workflows."
          label="Email Notifications"
          register={form.register("email_notifications")}
        />
      </div>

      <div className="mt-6 flex">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#6546d9] px-5 text-sm font-semibold text-white transition hover:bg-[#5638c4] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}

function UserSettingsForm({
  onSubmit,
  onUploadProfileImage,
  settings,
}: {
  onUploadProfileImage: (file: File) => Promise<string>;
  onSubmit: (updates: Omit<UserSettings, "id" | "user_id">) => Promise<void>;
  settings: UserSettings;
}) {
  const [saving, setSaving] = useState(false);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState(
    settings.profile_image_url ?? ""
  );
  const form = useForm<Omit<UserSettings, "id" | "user_id">>({
    defaultValues: {
      display_name: settings.display_name,
      phone: settings.phone ?? "",
      profile_image_url: settings.profile_image_url ?? "",
      timezone: settings.timezone,
      language: settings.language,
      theme: settings.theme,
      email_notifications: settings.email_notifications,
      booking_notifications: settings.booking_notifications,
    },
  });
  const { setValue } = form;

  async function handleSubmit(data: Omit<UserSettings, "id" | "user_id">) {
    setSaving(true);

    try {
      let profileImageUrl = data.profile_image_url;

      if (profileImageFile) {
        profileImageUrl = await onUploadProfileImage(profileImageFile);
        setValue("profile_image_url", profileImageUrl);
      }

      await onSubmit({ ...data, profile_image_url: profileImageUrl });
    } finally {
      setSaving(false);
    }
  }

  function handleProfileImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setProfileImageFile(file);

    if (!file) {
      setProfileImagePreview(settings.profile_image_url ?? "");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setProfileImagePreview(previewUrl);
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-md border border-slate-200 bg-[#fbfbfd] p-4">
        {profileImagePreview ? (
          <img
            src={profileImagePreview}
            alt="Profile preview"
            className="h-20 w-20 rounded-full object-cover ring-4 ring-white"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#eef9f8] text-[#25a99a] ring-4 ring-white">
            <span className="text-2xl font-bold uppercase">
              {getInitial(settings.display_name)}
            </span>
          </div>
        )}

        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase text-[#8d8998]">
            Upload Profile Image
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleProfileImageChange}
            className="block w-full text-sm text-[#4b4858] file:mr-4 file:h-10 file:rounded-md file:border-0 file:bg-[#6546d9] file:px-4 file:text-sm file:font-semibold file:text-white"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <HookInput label="Display Name" register={form.register("display_name", { required: true })} />
        <HookInput label="Phone" register={form.register("phone")} />
        <HookInput label="Profile Image URL" register={form.register("profile_image_url")} />
        <HookInput label="Timezone" register={form.register("timezone", { required: true })} />
        <HookSelect
          label="Language"
          register={form.register("language")}
          options={[
            { label: "English", value: "en" },
            { label: "Tamil", value: "ta" },
            { label: "Hindi", value: "hi" },
          ]}
        />
        <HookSelect
          label="Theme"
          register={form.register("theme")}
          options={[
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
            { label: "System", value: "system" },
          ]}
        />
      </div>

      <div className="mt-5 grid gap-4">
        <HookToggle
          description="Receive important account and system updates by email."
          label="Email Notifications"
          register={form.register("email_notifications")}
        />
        <HookToggle
          description="Receive updates about bookings, approvals, and travel activity."
          label="Booking Notifications"
          register={form.register("booking_notifications")}
        />
      </div>

      <div className="mt-6 flex">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#6546d9] px-5 text-sm font-semibold text-white transition hover:bg-[#5638c4] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save User Settings"}
        </button>
      </div>
    </form>
  );
}

const crudPermissionColumns: Array<{
  key: CrudPermissionFlag;
  label: string;
}> = [
  { key: "can_get", label: "Get" },
  { key: "can_create", label: "Create" },
  { key: "can_update", label: "Update" },
  { key: "can_delete", label: "Delete" },
];

const moduleOptions = [
  { label: "Users", value: "users" },
  { label: "Roles", value: "roles" },
  { label: "Permissions", value: "permissions" },
  { label: "General Settings", value: "settings" },
  { label: "Profile Settings", value: "profile" },
];

type CrudPermissionFlag = "can_get" | "can_create" | "can_update" | "can_delete";

function ModulePermissionsForm({
  onCreate,
  onDelete,
  onSubmit,
  permissions,
  roles,
}: {
  onCreate: (data: Omit<ModulePermission, "id">) => Promise<void>;
  onDelete: (permissionId: number) => Promise<void>;
  onSubmit: (updates: ModulePermission[]) => Promise<void>;
  permissions: ModulePermission[];
  roles: RoleOption[];
}) {
  const [saving, setSaving] = useState(false);
  const [selectedRole, setSelectedRole] = useState(
    roles[0]?.key ?? permissions[0]?.role_key ?? "admin"
  );
  const permissionForm = useForm<{ rows: ModulePermission[] }>({
    defaultValues: { rows: permissions },
  });
  const rows = useWatch({ control: permissionForm.control, name: "rows" });
  const selectedRows = rows.filter((row) => row.role_key === selectedRole);
  const selectedRoleLabel =
    roles.find((role) => role.key === selectedRole)?.label ??
    selectedRows[0]?.role_label ??
    selectedRole;
  const createForm = useForm<Omit<ModulePermission, "id">>({
    defaultValues: {
      role_key: selectedRole,
      role_label: selectedRoleLabel,
      module_key: "users",
      module_label: "Users",
      can_get: true,
      can_create: false,
      can_update: false,
      can_delete: false,
    },
  });

  function togglePermission(
    permissionId: number,
    permissionKey: CrudPermissionFlag
  ) {
    permissionForm.setValue(
      "rows",
      rows.map((item) =>
        item.id === permissionId
          ? { ...item, [permissionKey]: !item[permissionKey] }
          : item
      )
    );
  }

  async function handleSubmit(data: { rows: ModulePermission[] }) {
    setSaving(true);

    try {
      await onSubmit(data.rows);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate(data: Omit<ModulePermission, "id">) {
    const role = roles.find((item) => item.key === selectedRole);
    const selectedModule = moduleOptions.find(
      (item) => item.value === data.module_key
    );

    await onCreate({
      ...data,
      role_key: selectedRole,
      role_label: role?.label ?? data.role_label,
      module_label: selectedModule?.label ?? data.module_label,
    });
    createForm.reset({
      role_key: selectedRole,
      role_label: role?.label ?? selectedRoleLabel,
      module_key: "users",
      module_label: "Users",
      can_get: true,
      can_create: false,
      can_update: false,
      can_delete: false,
    });
  }

  return (
    <form
      onSubmit={permissionForm.handleSubmit(handleSubmit)}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
        {roles.map((role) => (
          <button
            key={role.key}
            type="button"
            onClick={() => setSelectedRole(role.key)}
            className={`h-10 shrink-0 rounded-md px-4 text-sm font-semibold transition ${
              selectedRole === role.key
                ? "bg-[#6546d9] text-white shadow-sm"
                : "border border-slate-200 bg-white text-[#4b4858] hover:border-[#6546d9] hover:text-[#6546d9]"
            }`}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div className="mb-5 rounded-lg border border-slate-200 bg-[#fbfbfd] p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <h4 className="text-base font-semibold text-[#292738]">
              {selectedRoleLabel}
            </h4>
            <p className="mt-1 text-sm text-[#777386]">
              Turn module actions on or off for this role.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            {crudPermissionColumns.map((column) => (
              <div
                key={column.key}
                className="rounded-md border border-slate-200 bg-white px-3 py-2"
              >
                <p className="text-lg font-semibold text-[#292738]">
                  {selectedRows.filter((row) => row[column.key]).length}
                </p>
                <p className="text-[11px] font-semibold uppercase text-[#8d8998]">
                  {column.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {selectedRows.map((row) => (
          <div
            key={row.id}
            className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 lg:grid-cols-[220px_1fr_auto]"
          >
            <div>
              <p className="text-sm font-semibold text-[#292738]">
                {row.module_label}
              </p>
              <p className="mt-1 text-xs text-[#777386]">{row.module_key}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {crudPermissionColumns.map((column) => {
                const active = row[column.key];

                return (
                  <button
                    key={column.key}
                    type="button"
                    onClick={() => togglePermission(row.id, column.key)}
                    className={`h-10 rounded-md border px-3 text-xs font-semibold transition ${
                      active
                        ? "border-[#25a99a] bg-[#e9f9f4] text-[#16856e]"
                        : "border-slate-200 bg-[#f8f8fb] text-[#777386] hover:border-[#6546d9] hover:text-[#6546d9]"
                    }`}
                    aria-pressed={active}
                  >
                    {column.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-end lg:justify-center">
              <button
                type="button"
                onClick={() => onDelete(row.id)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#4b4858] transition hover:border-[#c9234d] hover:text-[#c9234d]"
                title="Delete permission row"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 rounded-lg border border-slate-200 bg-[#fbfbfd] p-4 md:grid-cols-[1fr_auto]">
        <HookSelect
          label="Add Module To Selected Role"
          register={createForm.register("module_key")}
          options={moduleOptions}
        />
        <div className="flex items-end">
          <button
            type="button"
            onClick={createForm.handleSubmit(handleCreate)}
            className="h-11 rounded-md border border-slate-200 bg-white px-5 text-sm font-semibold text-[#4b4858] transition hover:border-[#6546d9] hover:text-[#6546d9]"
          >
            Add Module
          </button>
        </div>
      </div>

      <div className="mt-6 flex">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#6546d9] px-5 text-sm font-semibold text-white transition hover:bg-[#5638c4] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Permissions"}
        </button>
      </div>
    </form>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-slate-200 px-3 py-2">
      <p className="text-lg font-semibold text-[#292738]">{value}</p>
      <p className="text-xs font-medium text-[#777386]">{label}</p>
    </div>
  );
}

function StatusBadge({
  active,
  offLabel,
  onLabel,
}: {
  active: boolean;
  offLabel: string;
  onLabel: string;
}) {
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-semibold capitalize ${
        active
          ? "bg-[#e9f9f4] text-[#16856e]"
          : "bg-[#fff8e6] text-[#8b6414]"
      }`}
    >
      {active ? onLabel : offLabel}
    </span>
  );
}

function SectionShell({
  children,
  description,
  icon: Icon,
  title,
}: {
  children: React.ReactNode;
  description: string;
  icon: typeof Search;
  title: string;
}) {
  return (
    <section>
      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3 sm:items-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#eef9f8] text-[#25a99a]">
            <Icon size={19} />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-[#292738]">{title}</h3>
            <p className="mt-1 text-sm text-[#777386]">{description}</p>
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}
