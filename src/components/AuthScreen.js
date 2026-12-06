"use client";

import { useState } from "react";
import { Shirt } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Alert, EMAIL_RE, Field, PasswordInput, SubmitButton, inputCls } from "@/components/formKit";

function LoginForm() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    const e = {};
    if (!EMAIL_RE.test(email)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Enter your password.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await signIn(email.trim(), password); // بعدها AuthGate بيدخلك المنصة تلقائياً
    } catch (err) {
      setServerError(err.status === 401 || err.status === 400 ? "Incorrect email or password." : err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {serverError && <Alert>{serverError}</Alert>}

      <Field label="Email" id="l-email" error={errors.email}>
        <input
          id="l-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          autoFocus
          disabled={loading}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "l-email-error" : undefined}
          className={`${inputCls} ${errors.email ? "border-danger" : "border-line"}`}
        />
      </Field>
      <Field label="Password" id="l-password" error={errors.password}>
        <PasswordInput
          id="l-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoComplete="current-password"
          disabled={loading}
        />
      </Field>

      <SubmitButton className="bg-green-600 hover:bg-green-700 text-white" loading={loading}>{loading ? "Logging in…" : "Log in"}</SubmitButton>
    </form>
  );
}

export default function AuthScreen() {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between bg-sidebar p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-gold text-sidebar">
            <Shirt className="size-5" aria-hidden />
          </div>
          <div className="leading-tight">
            <p className="text-lg font-bold tracking-tight">threadline</p>
            <p className="text-[11px] font-medium text-[#9fb3a5]">COMMERCE STUDIO</p>
          </div>
        </div>
        <div>
          <p className="max-w-sm text-3xl font-bold leading-tight tracking-tight">Run your whole store from one calm workspace.</p>
          <p className="mt-4 max-w-sm text-sm text-[#9fb3a5]">Products, orders, customers and payments, all in one place.</p>
        </div>
        <p className="text-xs text-[#7f9486]">Threadline Store · Cairo, Egypt</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid size-10 place-items-center rounded-lg bg-gold text-sidebar">
              <Shirt className="size-5" aria-hidden />
            </div>
            <p className="text-lg font-bold tracking-tight">threadline</p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-ink">Welcome back</h1>
          <p className="mt-2 text-sm text-muted">Log in to continue to your dashboard.</p>

          <section className="mt-7 rounded-xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,36,26,0.04)] sm:p-6">
            <LoginForm />
          </section>

          <p className="mt-4 text-center text-xs text-muted">
            Accounts are created by an administrator. Need access? Ask your team admin.
          </p>
        </div>
      </main>
    </div>
  );
}