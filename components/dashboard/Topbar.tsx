"use client";

import { useState } from "react";
import { Search, Bell, Settings, LogOut, Menu } from "lucide-react";
import type { NotificationItem } from "@/types/app";

type TopbarProps = {
  notifications: NotificationItem[];
  title?: string;
  searchQuery: string;
  userImageUrl?: string | null;
  userName?: string;
  onMenuClick: () => void;
  onLogout?: () => void;
  onSearchChange: (value: string) => void;
  onSettingsClick: () => void;
};

export default function Topbar({
  notifications,
  searchQuery,
  title = "Home",
  userImageUrl,
  userName = "User",
  onMenuClick,
  onLogout,
  onSearchChange,
  onSettingsClick,
}: TopbarProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  function toggleNotifications() {
    setNotificationsOpen((current) => !current);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 lg:hidden"
            title="Open menu"
          >
            <Menu size={20} />
          </button>

          <h2 className="truncate text-xl font-bold text-[#2a2738] sm:text-2xl lg:text-3xl">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onSettingsClick}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#2f2c3c] transition hover:border-[#6546d9] hover:text-[#6546d9]"
            title="Settings"
          >
            <Settings size={18} />
          </button>
          <button
            type="button"
            onClick={toggleNotifications}
            className="relative flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#2f2c3c] transition hover:border-[#6546d9] hover:text-[#6546d9]"
            title="Notifications"
          >
            <Bell size={18} />
            {notifications.length > 0 && <NotificationDot />}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#2f2c3c] transition hover:border-[#6546d9] hover:text-[#6546d9]"
            title="Logout"
          >
            <LogOut size={17} />
          </button>
        </div>

        <div className="hidden items-center gap-4 md:flex xl:gap-6">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#292738]"
            />

            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-10 w-[200px] rounded-md border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#6546d9] xl:w-[245px]"
            />
          </div>

          <button
            type="button"
            onClick={onSettingsClick}
            className="text-[#2f2c3c] transition hover:text-[#6546d9]"
            title="Settings"
          >
            <Settings size={19} />
          </button>

          <button
            type="button"
            onClick={toggleNotifications}
            className="relative text-[#2f2c3c] transition hover:text-[#6546d9]"
            title="Notifications"
          >
            <Bell size={19} />
            {notifications.length > 0 && <NotificationDot />}
          </button>

          <div className="flex items-center gap-3">
            <TopbarAvatar imageUrl={userImageUrl} name={userName} />

            <span className="hidden max-w-28 truncate text-sm font-medium text-[#4b485b] xl:inline">
              {userName}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#2f2c3c] transition hover:border-[#6546d9] hover:text-[#6546d9]"
              title="Logout"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-4 md:hidden">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#292738]"
        />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="h-10 w-full rounded-md border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#6546d9]"
        />
      </div>

      {notificationsOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setNotificationsOpen(false)}
            className="fixed inset-0 z-20 cursor-default bg-transparent"
          />
          <section className="absolute right-4 top-[76px] z-30 w-[calc(100vw-32px)] max-w-sm rounded-lg border border-slate-200 bg-white p-4 shadow-xl sm:right-6 md:top-[72px] lg:right-8">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#292738]">
                Notifications
              </h3>
              <span className="rounded-full bg-[#f2efff] px-2 py-1 text-xs font-semibold text-[#6546d9]">
                {notifications.length}
              </span>
            </div>

            {notifications.length ? (
              <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                {notifications.map((item, index) => (
                  <article
                    key={`${item.title ?? "notification"}-${index}`}
                    className="rounded-md border border-slate-200 bg-[#fbfbfd] p-3"
                  >
                    <h4 className="text-sm font-semibold text-[#292738]">
                      {item.title ?? "Notification"}
                    </h4>
                    <p className="mt-1 text-sm text-[#777386]">
                      {item.message ?? "No notification details available."}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-dashed border-slate-200 bg-[#fbfbfd] px-4 py-6 text-center text-sm text-[#777386]">
                No notifications yet.
              </p>
            )}
          </section>
        </>
      )}
    </header>
  );
}

function NotificationDot() {
  return (
    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#c9234d] ring-2 ring-white" />
  );
}

function TopbarAvatar({
  imageUrl,
  name,
}: {
  imageUrl?: string | null;
  name: string;
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="h-11 w-11 rounded-full object-cover ring-4 ring-[#f0edf9]"
      />
    );
  }

  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f0edf9] text-sm font-bold uppercase text-[#6546d9] ring-4 ring-[#f0edf9]">
      {name.trim().charAt(0) || "U"}
    </span>
  );
}
