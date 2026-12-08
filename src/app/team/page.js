"use client";
import { useAuth } from "@/components/AuthProvider";
import CreateEmployeeForm from "@/components/CreateEmployeeForm";
import { isAdmin } from "@/lib/auth";
import { Card, PageHeader } from "@/components/ui";

export default function Team() {
  const { user } = useAuth();
  return (<>
    <PageHeader title="Team" subtitle="Add employees to your store workspace." />
    {isAdmin(user)
      ? <Card className="max-w-3xl p-6"><CreateEmployeeForm /></Card>
      : <Card className="p-6 text-sm text-gray-500">Only administrators can manage the team.</Card>}
  </>);
}