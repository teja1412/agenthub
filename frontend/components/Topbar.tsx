"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
 
interface Props {
  role: "admin" | "user";
}
 
export default function Topbar({ role }: Props) {
  const path = usePathname();
 
  return (
    <div className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-5">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-purple-600" />
        <span className="text-sm font-semibold text-gray-900">AgentHub</span>
      </div>
 
      {role === "admin" && (
        <nav className="flex gap-1">
          {[
            { label: "Agents", href: "/admin" },
            { label: "Create agent", href: "/admin/create" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "text-xs px-3 py-1.5 rounded-lg transition-colors",
                path === item.href
                  ? "bg-gray-100 text-gray-900 font-medium"
                  : "text-gray-500 hover:text-gray-800"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
 
      <div className="flex items-center gap-2">
        <div className={clsx(
          "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold",
          role === "admin" ? "bg-purple-100 text-purple-700" : "bg-teal-100 text-teal-700"
        )}>
          {role === "admin" ? "AD" : "U"}
        </div>
        <span className="text-xs text-gray-500">{role === "admin" ? "Admin" : "User"}</span>
      </div>
    </div>
  );
}