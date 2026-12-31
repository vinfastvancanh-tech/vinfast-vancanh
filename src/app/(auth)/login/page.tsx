"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/features/admin/lib/auth-client";
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/features/shared/lib/form-schemas/auth";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setPending(true);
    setError(null);
    let res;
    try {
      res = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });
    } catch {
      setError(
        "Không kết nối được máy chủ đăng nhập. Mở site cùng URL với dev server (vd. http://localhost:3000) và kiểm tra pnpm dev đang chạy.",
      );
      setPending(false);
      return;
    }
    setPending(false);
    if (res.error) {
      setError(res.error.message ?? "Đăng nhập thất bại");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, rhfAdminSubmitOptions.onInvalid)}
        className="w-full max-w-md space-y-4 rounded-xl border bg-card p-8 shadow-sm"
      >
        <div>
          <h1 className="text-2xl font-bold">Đăng nhập quản trị</h1>
          <p className="text-sm text-muted-foreground">VinFast Vân Canh</p>
        </div>
        {params.get("reason") && (
          <p className="text-sm text-destructive">Không có quyền truy cập.</p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem data-field-error={form.formState.errors.email ? "true" : undefined}>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem data-field-error={form.formState.errors.password ? "true" : undefined}>
              <FormLabel>Mật khẩu</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
      </form>
    </Form>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}