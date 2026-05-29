"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import AuthScreen from "@/components/auth/AuthScreen";
import DashboardScreen from "@/components/dashboard/DashboardScreen";
import ToastLayer from "@/components/ui/ToastLayer";
import { apiFormRequest, apiRequest, getErrorMessage } from "@/lib/api";
import type {
  ActivityItem,
  ApiEnvelope,
  AuthMode,
  AuthResponse,
  DashboardOverview,
  EmailTemplate,
  FormState,
  ModulePermission,
  NotificationItem,
  RoleOption,
  SystemSettings,
  Toast,
  UserProfile,
  UserSettings,
} from "@/types/app";

function getInitialResetToken() {
  if (typeof window === "undefined") {
    return "";
  }

  return new URLSearchParams(window.location.search).get("reset_token") ?? "";
}

export default function Home() {
  const [resetToken, setResetToken] = useState(getInitialResetToken);
  const [mode, setMode] = useState<AuthMode>(
    resetToken ? "reset" : "login"
  );
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [modulePermissions, setModulePermissions] = useState<ModulePermission[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [usersRestricted, setUsersRestricted] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  const showToast = useCallback((message: string, type: Toast["type"] = "info") => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3500);
  }, []);

  function removeToast(id: number) {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }

  const loadAuthenticatedData = useCallback(async (authToken: string) => {
    const [profile, dashboard, activityList, notificationList, roleList] =
      await Promise.all([
        apiRequest<UserProfile>("/api/auth/me", {}, authToken),
        apiRequest<DashboardOverview>("/api/dashboard/overview", {}, authToken),
        apiRequest<ApiEnvelope<ActivityItem[]>>(
          "/api/dashboard/recent-activities",
          {},
          authToken
        ),
        apiRequest<ApiEnvelope<NotificationItem[]>>(
          "/api/dashboard/notifications",
          {},
          authToken
        ),
        apiRequest<RoleOption[]>("/api/roles/", {}, authToken),
      ]);

    setUser(profile);
    setOverview(dashboard);
    setActivities(activityList.data);
    setNotifications(notificationList.data);
    setRoles(roleList);

    const currentUserSettings = await apiRequest<UserSettings>(
      "/api/user-settings/me",
      {},
      authToken
    );
    setUserSettings(currentUserSettings);

    if (dashboard.message) {
      showToast(dashboard.message, "info");
    }

    if (notificationList.message) {
      showToast(notificationList.message, "info");
    }

    try {
      const userList = await apiRequest<UserProfile[]>(
        "/api/users/",
        {},
        authToken
      );
      setUsers(userList);
      setUsersRestricted(false);

      const systemSettings = await apiRequest<SystemSettings>(
        "/api/settings/",
        {},
        authToken
      );
      setSettings(systemSettings);

      const modulePermissionList = await apiRequest<ModulePermission[]>(
        "/api/permissions/modules",
        {},
        authToken
      );
      setModulePermissions(modulePermissionList);

      const templateList = await apiRequest<EmailTemplate[]>(
        "/api/email-templates/",
        {},
        authToken
      );
      setEmailTemplates(templateList);
    } catch (caught) {
      const message = getErrorMessage(caught);
      setUsers([]);
      setUsersRestricted(message.includes("permission"));
      setSettings(null);
      setModulePermissions([]);
      setEmailTemplates([]);
      setUserSettings(null);

      if (message.includes("permission")) {
        showToast("Admin APIs are restricted for this role", "info");
      } else {
        showToast(message, "error");
      }
    }

    return profile;
  }, [showToast]);

  useEffect(() => {
    const savedToken = window.localStorage.getItem("tourvaa_token");
    const resetToken = new URLSearchParams(window.location.search).get("reset_token");

    if (resetToken) {
      window.localStorage.removeItem("tourvaa_token");
    }

    async function boot() {
      try {
        await apiRequest<{ status: boolean }>("/health");
        setApiOnline(true);

        if (savedToken && !resetToken) {
          await loadAuthenticatedData(savedToken);
          setToken(savedToken);
        }
      } catch {
        window.localStorage.removeItem("tourvaa_token");
        showToast("Backend is not reachable or session expired", "error");
      } finally {
        setBooting(false);
      }
    }

    boot();
  }, [loadAuthenticatedData, showToast]);

  async function handleSubmit(form: FormState) {
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        await apiRequest<UserProfile>("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            phone: form.phone || null,
            password: form.password,
            role: form.role,
          }),
        });
        showToast("Account created successfully", "success");
      }

      if (mode === "forgot") {
        const response = await apiRequest<{ message: string }>(
          "/api/auth/forgot-password",
          {
            method: "POST",
            body: JSON.stringify({ email: form.email }),
          }
        );
        showToast(response.message, "success");
        setMode("login");
        setLoading(false);
        return;
      }

      if (mode === "reset") {
        const response = await apiRequest<{ message: string }>(
          "/api/auth/reset-password",
          {
            method: "POST",
            body: JSON.stringify({
              token: form.resetToken,
              new_password: form.password,
            }),
          }
        );
        showToast(response.message, "success");
        setMode("login");
        setResetToken("");
        window.history.replaceState(null, "", window.location.pathname);
        setLoading(false);
        return;
      }

      const auth = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      await loadAuthenticatedData(auth.access_token);
      window.localStorage.setItem("tourvaa_token", auth.access_token);
      setToken(auth.access_token);
      showToast("Logged in successfully", "success");
    } catch (caught) {
      const message = getErrorMessage(caught);
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function updateUserVerification(
    userId: number,
    updates: Partial<
      Pick<UserProfile, "status" | "is_active" | "is_verified" | "name" | "phone">
    >
  ) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const updatedUser = await apiRequest<UserProfile>(
        `/api/users/${userId}`,
        {
          method: "PUT",
          body: JSON.stringify(updates),
        },
        token
      );

      setUsers((current) =>
        current.map((item) => (item.id === updatedUser.id ? updatedUser : item))
      );

      setUser((current) =>
        current?.id === updatedUser.id ? updatedUser : current
      );

      showToast(`${updatedUser.name} account updated`, "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function createAdminUser(data: FormState) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const createdUser = await apiRequest<UserProfile>(
        "/api/users/",
        {
          method: "POST",
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            phone: data.phone || null,
            password: data.password,
            role: data.role,
          }),
        },
        token
      );

      setUsers((current) => [...current, createdUser]);
      showToast(`${createdUser.name} created successfully`, "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function deleteAdminUser(userId: number) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      await apiRequest(`/api/users/${userId}`, { method: "DELETE" }, token);
      setUsers((current) => current.filter((item) => item.id !== userId));
      showToast("User deleted successfully", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function createRole(data: Omit<RoleOption, "id">) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const createdRole = await apiRequest<RoleOption>(
        "/api/roles/",
        {
          method: "POST",
          body: JSON.stringify(data),
        },
        token
      );

      setRoles((current) => [...current, createdRole]);
      showToast(`${createdRole.label} role created`, "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function deleteRole(roleId: number) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      await apiRequest(`/api/roles/${roleId}`, { method: "DELETE" }, token);
      setRoles((current) => current.filter((item) => item.id !== roleId));
      showToast("Role deleted successfully", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function updateRole(roleId: number, data: Pick<RoleOption, "label">) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const updatedRole = await apiRequest<RoleOption>(
        `/api/roles/${roleId}`,
        {
          method: "PUT",
          body: JSON.stringify(data),
        },
        token
      );

      setRoles((current) =>
        current.map((item) => (item.id === updatedRole.id ? updatedRole : item))
      );
      showToast(`${updatedRole.label} role updated`, "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function updateSettings(updates: Omit<SystemSettings, "id">) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const updatedSettings = await apiRequest<SystemSettings>(
        "/api/settings/",
        {
          method: "PUT",
          body: JSON.stringify(updates),
        },
        token
      );

      setSettings(updatedSettings);
      showToast("Settings saved successfully", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function updateEmailTemplate(
    templateKey: string,
    updates: Pick<EmailTemplate, "subject" | "text_body" | "html_body" | "is_active">
  ) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const updatedTemplate = await apiRequest<EmailTemplate>(
        `/api/email-templates/${templateKey}`,
        {
          method: "PUT",
          body: JSON.stringify(updates),
        },
        token
      );

      setEmailTemplates((current) =>
        current.map((item) =>
          item.key === updatedTemplate.key ? updatedTemplate : item
        )
      );
      showToast(`${updatedTemplate.name} template saved`, "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function createEmailTemplate(data: Omit<EmailTemplate, "id">) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const createdTemplate = await apiRequest<EmailTemplate>(
        "/api/email-templates/",
        {
          method: "POST",
          body: JSON.stringify(data),
        },
        token
      );

      setEmailTemplates((current) => [...current, createdTemplate]);
      showToast(`${createdTemplate.name} template created`, "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function updateUserSettings(updates: Omit<UserSettings, "id" | "user_id">) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const updatedSettings = await apiRequest<UserSettings>(
        "/api/user-settings/me",
        {
          method: "PUT",
          body: JSON.stringify(updates),
        },
        token
      );

      setUserSettings(updatedSettings);
      setUser((current) =>
        current
          ? {
              ...current,
              name: updatedSettings.display_name,
              phone: updatedSettings.phone,
              profile_image_url: updatedSettings.profile_image_url,
            }
          : current
      );
      showToast("User settings saved successfully", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function uploadProfileImage(file: File) {
    if (!token) {
      showToast("Login session is missing", "error");
      throw new Error("Login session is missing");
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await apiFormRequest<{ profile_image_url: string }>(
        "/api/user-settings/me/profile-image",
        formData,
        token
      );

      showToast("Profile image uploaded", "success");
      return response.profile_image_url;
    } catch (caught) {
      const message = getErrorMessage(caught);
      showToast(message, "error");
      throw caught;
    }
  }

  async function updateModulePermissions(updates: ModulePermission[]) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const updatedPermissions = await apiRequest<ModulePermission[]>(
        "/api/permissions/modules",
        {
          method: "PUT",
          body: JSON.stringify({
            permissions: updates.map((permission) => ({
              role_key: permission.role_key,
              module_key: permission.module_key,
              can_get: permission.can_get,
              can_create: permission.can_create,
              can_update: permission.can_update,
              can_delete: permission.can_delete,
            })),
          }),
        },
        token
      );

      setModulePermissions(updatedPermissions);
      showToast("CRUD permissions saved successfully", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function createModulePermission(data: Omit<ModulePermission, "id">) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      const createdPermission = await apiRequest<ModulePermission>(
        "/api/permissions/modules",
        {
          method: "POST",
          body: JSON.stringify(data),
        },
        token
      );

      setModulePermissions((current) => [...current, createdPermission]);
      showToast("CRUD permission row created", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  async function deleteModulePermission(permissionId: number) {
    if (!token) {
      showToast("Login session is missing", "error");
      return;
    }

    try {
      await apiRequest(
        `/api/permissions/modules/${permissionId}`,
        { method: "DELETE" },
        token
      );
      setModulePermissions((current) =>
        current.filter((item) => item.id !== permissionId)
      );
      showToast("CRUD permission row deleted", "success");
    } catch (caught) {
      showToast(getErrorMessage(caught), "error");
    }
  }

  function logout() {
    window.localStorage.removeItem("tourvaa_token");
    setToken(null);
    setUser(null);
    setOverview(null);
    setRoles([]);
    setModulePermissions([]);
    setSettings(null);
    setEmailTemplates([]);
    setUserSettings(null);
    setActivities([]);
    setNotifications([]);
    setUsers([]);
    setUsersRestricted(false);
    showToast("Logged out successfully", "success");
  }

  if (booting) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f6fa]">
        <ToastLayer toasts={toasts} onRemove={removeToast} />
        <Loader2 className="h-8 w-8 animate-spin text-[#6546d9]" />
      </main>
    );
  }

  if (!token || !user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#202020] p-3 sm:p-6">
        <ToastLayer toasts={toasts} onRemove={removeToast} />
        <AuthScreen
          apiOnline={apiOnline}
          error={error}
          loading={loading}
          mode={mode}
          onModeChange={setMode}
          onSubmit={handleSubmit}
          resetToken={resetToken}
        />
      </main>
    );
  }

  return (
    <>
      <ToastLayer toasts={toasts} onRemove={removeToast} />
      <DashboardScreen
        activities={activities}
        emailTemplates={emailTemplates}
        modulePermissions={modulePermissions}
        onCreateModulePermission={createModulePermission}
        onCreateRole={createRole}
        onCreateUser={createAdminUser}
        onCreateEmailTemplate={createEmailTemplate}
        onDeleteModulePermission={deleteModulePermission}
        onDeleteRole={deleteRole}
        onDeleteUser={deleteAdminUser}
        notifications={notifications}
        onLogout={logout}
        onNotify={showToast}
        onUpdateModulePermissions={updateModulePermissions}
        onUpdateRole={updateRole}
        onUpdateSettings={updateSettings}
        onUpdateEmailTemplate={updateEmailTemplate}
        onUploadProfileImage={uploadProfileImage}
        onUpdateUserSettings={updateUserSettings}
        onUpdateUser={updateUserVerification}
        overview={overview}
        roles={roles}
        settings={settings}
        user={user}
        userSettings={userSettings}
        users={users}
        usersRestricted={usersRestricted}
      />
    </>
  );
}
