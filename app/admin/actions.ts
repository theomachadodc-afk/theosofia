"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const from = String(formData.get("from") ?? "");

  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;

  if (!expectedUser || !expectedPass) {
    return { error: "Servidor não configurado (ADMIN_USERNAME/ADMIN_PASSWORD ausentes)." };
  }

  if (username !== expectedUser || password !== expectedPass) {
    return { error: "Credenciais inválidas." };
  }

  const token = await createSessionToken(username);
  const c = await cookies();
  c.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });

  redirect(from && from.startsWith("/admin") ? from : "/admin");
}

export async function logout(): Promise<void> {
  const c = await cookies();
  c.delete(SESSION_COOKIE_NAME);
  redirect("/admin/login");
}
