"use client";

import { useState } from "react";
import { createUserByAdmin } from "@/lib/auth";
import { Alert, EMAIL_RE, Field, PasswordInput, SubmitButton, inputCls } from "@/components/formKit";

const EMPTY = { fullName: "", email: "", phoneNumber: "", password: "", confirmPassword: "", area: "", address: "" };

export default function CreateEmployeeForm({ onCreated }) {
  const [v, setV] = useState(EMPTY);
  const [image, setImage] = useState(null);
  const [fileKey, setFileKey] = useState(0); // لتفريغ input الصورة بعد النجاح
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const cls = (k) => `${inputCls} ${errors[k] ? "border-danger" : "border-line"}`;
  const aria = (k) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `e-${k}-error` : undefined });

  const validate = () => {
    const e = {};
    if (!v.fullName.trim()) e.fullName = "Enter the employee's full name.";
    if (!EMAIL_RE.test(v.email)) e.email = "Enter a valid email address.";
    if (!v.phoneNumber.trim()) e.phoneNumber = "Enter a phone number.";
    if (v.password.length < 8) e.password = "Use at least 8 characters.";
    if (v.confirmPassword !== v.password) e.confirmPassword = "Passwords don't match.";
    if (image && !image.type.startsWith("image/")) e.image = "Choose an image file.";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    setSuccess("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const created = await createUserByAdmin(v, image);
      setSuccess(`${v.fullName.trim()} was added to the team.`);
      onCreated?.(created ?? { fullName: v.fullName, email: v.email, role: "Administrator" });
      setV(EMPTY);
      setImage(null);
      setFileKey((k) => k + 1);
    } catch (err) {
      setServerError(
        err.status === 401 || err.status === 403 ? "Only administrators can add employees." : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {success && <Alert tone="success">{success}</Alert>}
      {serverError && <Alert>{serverError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" id="e-fullName" error={errors.fullName} className="sm:col-span-2">
          <input id="e-fullName" value={v.fullName} onChange={set("fullName")} disabled={loading} className={cls("fullName")} {...aria("fullName")} />
        </Field>
        <Field label="Email" id="e-email" error={errors.email}>
          <input id="e-email" type="email" value={v.email} onChange={set("email")} autoComplete="off" disabled={loading} className={cls("email")} {...aria("email")} />
        </Field>
        <Field label="Phone number" id="e-phoneNumber" error={errors.phoneNumber}>
          <input id="e-phoneNumber" type="tel" value={v.phoneNumber} onChange={set("phoneNumber")} disabled={loading} className={cls("phoneNumber")} {...aria("phoneNumber")} />
        </Field>
        <Field label="Password" id="e-password" error={errors.password}>
          <PasswordInput id="e-password" value={v.password} onChange={set("password")} error={errors.password} autoComplete="new-password" disabled={loading} />
        </Field>
        <Field label="Confirm password" id="e-confirmPassword" error={errors.confirmPassword}>
          <PasswordInput id="e-confirmPassword" value={v.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} autoComplete="new-password" disabled={loading} />
        </Field>
        <Field label="Area (optional)" id="e-area">
          <input id="e-area" value={v.area} onChange={set("area")} disabled={loading} className={cls("area")} />
        </Field>
        <Field label="Address (optional)" id="e-address">
          <input id="e-address" value={v.address} onChange={set("address")} disabled={loading} className={cls("address")} />
        </Field>
        <Field label="Profile image (optional)" id="e-image" error={errors.image} className="sm:col-span-2">
          <input
            key={fileKey}
            id="e-image"
            type="file"
            accept="image/*"
            disabled={loading}
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            className="block w-full rounded-lg border border-line bg-white text-sm text-muted file:me-3 file:h-11 file:cursor-pointer file:border-0 file:bg-field file:px-4 file:text-sm file:font-semibold file:text-ink hover:file:bg-[#e8e8e0]"
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted">New employees get Administrator permissions.</p>
        <SubmitButton loading={loading} className="w-full sm:w-auto">
          {loading ? "Adding…" : "Add employee"}
        </SubmitButton>
      </div>
    </form>
  );
}