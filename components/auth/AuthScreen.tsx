"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, Plane, Phone, User } from "lucide-react";
import { useForm } from "react-hook-form";
import type { AuthMode, FormState } from "@/types/app";

type AuthScreenProps = {
  apiOnline: boolean;
  error: string;
  loading: boolean;
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onSubmit: (data: FormState) => void;
  resetToken: string;
};

const defaultAuthForm: FormState = {
  name: "",
  email: "",
  phone: "",
  password: "",
  resetToken: "",
  role: "customer",
};

export default function AuthScreen({
  apiOnline,
  error,
  loading,
  mode,
  onModeChange,
  onSubmit,
  resetToken,
}: AuthScreenProps) {
  const form = useForm<FormState>({
    defaultValues: {
      ...defaultAuthForm,
      resetToken,
    },
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { getValues, handleSubmit, register, reset } = form;
  const isRegister = mode === "register";
  const isLogin = mode === "login";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";
  const title = isLogin
    ? "Welcome"
    : isRegister
      ? "Join Us"
      : isForgot
        ? "Reset"
        : "Update";
  const subtitle = isLogin
    ? "Login with your Tourvaa account"
    : isRegister
      ? "Create your Tourvaa account"
      : isForgot
        ? "Enter your email to receive a reset link"
        : "Create a new password for your account";
  const submitLabel = isLogin
    ? "Login"
    : isRegister
      ? "Register"
      : isForgot
        ? "Send Link"
        : "Reset Password";

  useEffect(() => {
    reset({
      ...defaultAuthForm,
      email: getValues("email"),
      resetToken,
    });
  }, [getValues, mode, reset, resetToken]);

  return (
    <section className="grid min-h-[min(760px,calc(100vh-24px))] w-full max-w-[1180px] overflow-hidden rounded-2xl bg-white shadow-2xl lg:grid-cols-[1fr_0.98fr]">
      <div className="relative hidden min-h-full overflow-hidden bg-[#028ed8] lg:block">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(0,139,216,0.3), rgba(0,73,120,0.12)), url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=85&w=1200&auto=format&fit=crop')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0074bd]/15 via-transparent to-black/10" />

        <div className="relative z-10 px-14 pt-12 text-center text-white">
          <h1 className="font-luxury text-[52px] italic leading-none tracking-wide">
            Tourvaa
          </h1>
          <p className="mx-auto mt-5 max-w-[380px] text-sm font-semibold leading-relaxed">
            New Zealand based travel company crafting simple, memorable
            journeys.
          </p>
        </div>
      </div>

      <div className="relative flex min-h-full items-center justify-center overflow-hidden px-5 py-9 sm:px-10">
        <div className="absolute right-0 top-10 h-24 w-56 rounded-t-full border-t-2 border-dotted border-[#0a96da]" />
        <Plane className="absolute right-36 top-12 h-9 w-9 -rotate-12 text-[#0396dc]" />

        <div className="absolute bottom-0 left-0 flex h-20 items-end gap-2 text-[#0496dc]">
          <div className="h-16 w-16 rounded-t-full border-[5px] border-b-0 border-current" />
          <div className="h-20 w-4 rounded-t-md bg-current" />
          <div className="h-12 w-20 rounded-t-lg border-[5px] border-b-0 border-current" />
        </div>

        <div className="absolute bottom-0 right-0 flex h-24 items-end gap-2 text-[#0496dc]">
          <div className="h-16 w-14 -skew-x-6 border-[5px] border-current" />
          <div className="h-20 w-20 rounded-t-xl border-[5px] border-b-0 border-current" />
        </div>

        <div className="relative z-10 w-full max-w-[360px]">
          <div className="mb-7 text-center">
            <h2 className="text-[46px] font-extrabold leading-none text-[#0698dc] sm:text-[56px]">
              {title}
            </h2>
            <p className="mt-2 text-xs font-medium text-[#8a8a8a]">
              {subtitle}
            </p>
            <p className="mt-2 text-[11px] text-[#8a8a8a]">
              API: {apiOnline ? "online" : "not reachable"}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {isRegister && (
              <label className="block">
                <span className="ml-4 block bg-white px-1 text-[11px] font-semibold text-[#0698dc]">
                  Name
                </span>
                <div className="-mt-1 flex h-[46px] items-center gap-3 rounded-md border border-[#08a8f0] px-4">
                  <User size={17} className="text-[#222]" />
                  <input
                    required
                    {...register("name", { required: isRegister })}
                    className="w-full bg-transparent text-sm outline-none"
                    placeholder="Your name"
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="ml-4 block bg-white px-1 text-[11px] font-semibold text-[#0698dc]">
                Email Id
              </span>
              <div className="-mt-1 flex h-[46px] items-center gap-3 rounded-md border border-[#08a8f0] px-4">
                <Mail size={17} className="text-[#222]" />
                <input
                  required
                  type="email"
                  {...register("email", { required: true })}
                  className="w-full bg-transparent text-sm outline-none"
                  placeholder="admin@tourvaa.com"
                />
              </div>
            </label>

            {isRegister && (
              <label className="block">
                <span className="ml-4 block bg-white px-1 text-[11px] font-semibold text-[#0698dc]">
                  Phone
                </span>
                <div className="-mt-1 flex h-[46px] items-center gap-3 rounded-md border border-[#08a8f0] px-4">
                  <Phone size={17} className="text-[#222]" />
                  <input
                    {...register("phone")}
                    className="w-full bg-transparent text-sm outline-none"
                    placeholder="Phone number"
                  />
                </div>
              </label>
            )}

            {!isForgot && (
              <label className="block">
                <span className="ml-4 block bg-white px-1 text-[11px] font-semibold text-[#0698dc]">
                  {isReset ? "New Password" : "Password"}
                </span>
                <div className="-mt-1 flex h-[46px] items-center gap-3 rounded-md border border-[#08a8f0] px-4">
                  <Lock size={17} className="text-[#222]" />
                  <input
                    required
                    type={passwordVisible ? "text" : "password"}
                    {...register("password", { required: !isForgot })}
                    className="w-full bg-transparent text-sm outline-none"
                    placeholder={isReset ? "New password" : "Password"}
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordVisible((current) => !current)}
                    className="text-[#222] transition hover:text-[#0698dc]"
                    title={passwordVisible ? "Hide password" : "Show password"}
                  >
                    {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
            )}

            {isRegister && (
              <label className="block">
                <span className="ml-4 block bg-white px-1 text-[11px] font-semibold text-[#0698dc]">
                  Role
                </span>
                <select
                  {...register("role")}
                  className="-mt-1 h-[46px] w-full rounded-md border border-[#08a8f0] bg-white px-4 text-sm outline-none"
                >
                  <option value="customer">Customer</option>
                  <option value="agent">Agent</option>
                  <option value="supplier">Supplier</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}

            {isLogin && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => onModeChange("forgot")}
                  className="text-[11px] font-medium text-[#8a8a8a]"
                >
                  Forgot your password?
                </button>
              </div>
            )}

            {error && (
              <p className="rounded-md bg-[#fff0f3] px-3 py-2 text-sm text-[#c9234d]">
                {error}
              </p>
            )}

            <input type="hidden" {...register("resetToken")} />

            <div className="pt-2 text-center">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-[46px] min-w-28 items-center justify-center gap-2 rounded bg-[#0698dc] px-8 text-xs font-bold uppercase text-white shadow-sm transition hover:bg-[#087fc1] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitLabel}
              </button>
            </div>
          </form>

          {(isLogin || isRegister) && (
            <>
              <div className="my-6 flex items-center gap-4">
                <span className="h-px flex-1 bg-[#d6d6d6]" />
                <span className="text-xs text-[#4c4c4c]">OR</span>
                <span className="h-px flex-1 bg-[#d6d6d6]" />
              </div>

              <div className="grid grid-cols-3 gap-5">
                {["G", "f", "Apple"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="h-12 rounded-md bg-[#edf4f6] text-sm font-extrabold text-[#0698dc] transition hover:bg-[#dceef4]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </>
          )}

          <p className="mt-5 text-center text-xs font-medium text-[#222]">
            {isLogin
              ? "Don't have account?"
              : isRegister
                ? "Already have an account?"
                : "Remember your password?"}{" "}
            <button
              type="button"
              onClick={() => {
                onModeChange(isLogin ? "register" : "login");
              }}
              className="font-bold text-[#222]"
            >
              {isLogin ? "Register Now" : "Login Now"}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
