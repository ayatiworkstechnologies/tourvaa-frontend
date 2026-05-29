"use client";

import {
  Home,
  Mail,
  KeyRound,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  ChevronDown,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

export type DashboardSection =
  | "home"
  | "users"
  | "roles"
  | "permissions"
  | "settings"
  | "emailTemplates"
  | "profile";

type MenuItem = {
  id: DashboardSection;
  label: string;
  icon: LucideIcon;
};

const menuItems: MenuItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "users", label: "Users", icon: Users },
  { id: "roles", label: "Roles", icon: ShieldCheck },
  { id: "permissions", label: "Permissions", icon: KeyRound },
  { id: "settings", label: "General Settings", icon: Settings },
  { id: "emailTemplates", label: "Email Templates", icon: Mail },
  { id: "profile", label: "Profile Settings", icon: UserRound },
];

type SidebarProps = {
  activeSection: DashboardSection;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSectionChange: (section: DashboardSection) => void;
};

export default function Sidebar({
  activeSection,
  mobileOpen,
  onCloseMobile,
  onSectionChange,
}: SidebarProps) {
  function selectSection(section: DashboardSection) {
    onSectionChange(section);
    onCloseMobile();
  }

  const sidebarClasses = `fixed left-0 top-0 z-40 h-screen w-[min(86vw,230px)] flex-col overflow-y-auto border-r border-slate-200 bg-[#f3f4f8] px-5 py-6 transition-transform sm:px-6 sm:py-7 lg:flex lg:w-[230px] ${
    mobileOpen ? "flex translate-x-0" : "hidden -translate-x-full lg:translate-x-0"
  }`;

  return (
    <aside className={sidebarClasses}>
      <div className="mb-10 flex items-center gap-3 sm:mb-16">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#6546d9] text-[#6546d9]">
          <Menu size={22} />
        </div>

        <h1 className="truncate text-[24px] font-semibold tracking-tight text-[#6546d9] sm:text-[26px]">
          Tourvaa
        </h1>

        <button
          type="button"
          onClick={onCloseMobile}
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#2f2d3b] lg:hidden"
          title="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mb-5 flex items-center justify-between text-sm font-medium text-[#6546d9]">
        <span>Admin Menu</span>
        <ChevronDown size={18} />
      </div>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => selectSection(item.id)}
              className={`flex h-11 items-center gap-3 rounded-md px-4 text-sm transition ${
                activeSection === item.id
                  ? "bg-[#6546d9] text-white shadow-md shadow-[#6546d9]/20"
                  : "text-[#3f3d4d] hover:bg-white hover:text-[#6546d9]"
              }`}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
