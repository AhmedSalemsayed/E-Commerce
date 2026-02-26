"use client";

import { useState, useTransition } from "react";
import { updateUserRole } from "@/actions/admin/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface User {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  created_at: string;
}

interface UsersClientProps {
  locale: string;
  users: User[];
  total: number;
}

export function UsersClient({
  locale,
  users: initialUsers,
  total,
}: UsersClientProps) {
  const isArabic = locale === "ar";
  const [users, setUsers] = useState(initialUsers);
  const [isPending, startTransition] = useTransition();

  const handleRoleChange = (userId: string, newRole: "customer" | "admin") => {
    startTransition(async () => {
      const result = await updateUserRole(userId, newRole, locale);
      if (result.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)),
        );
        toast.success(isArabic ? "تم تحديث الدور" : "Role updated");
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "المستخدمون" : "Users"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic
            ? `${total} مستخدم`
            : `${total} user${total !== 1 ? "s" : ""}`}
        </p>
      </div>

      <div className="border rounded-lg overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "المستخدم" : "User"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الدور" : "Role"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "تاريخ التسجيل" : "Joined"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "إجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    {isArabic ? "لا يوجد مستخدمون." : "No users found."}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">
                      {user.full_name ?? (isArabic ? "مجهول" : "Unknown")}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          user.role === "admin" ? "default" : "secondary"
                        }
                      >
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(user.created_at).toLocaleDateString(
                        isArabic ? "ar-SA" : "en-US",
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {user.role === "customer" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRoleChange(user.id, "admin")}
                          disabled={isPending}
                        >
                          {isArabic ? "ترقية لمشرف" : "Make Admin"}
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRoleChange(user.id, "customer")}
                          disabled={isPending}
                        >
                          {isArabic ? "إزالة الصلاحية" : "Remove Admin"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
