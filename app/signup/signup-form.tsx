"use client";

import { FormError } from "@/components/form-error";
import { TextField } from "@/components/text-field";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import z from "zod";

const signupSchema = z
  .object({
    name: z.string().trim().min(1, "Tên không được để trống"),
    email: z.string().trim().email("Email không hợp lệ").toLowerCase(),
    password: z
      .string()
      .min(12, "Mật khẩu phải có ít nhất 12 ký tự")
      .regex(
        /[A-Za-z]/,
        "Mật khẩu phải có ít nhất 1 chữ cái viết hoa và 1 chữ cái viết thường",
      )
      .regex(/[0-9]/, "Mật khẩu phải có ít nhất 1 số"),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) =>
      data.confirmPassword === undefined ||
      data.password === data.confirmPassword,
    {
      message: "Mật khẩu và xác nhận mật khẩu không khớp",
      path: ["confirmPassword"],
    },
  );
type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupForm() {
  const [formData, setFormData] = useState<SignupFormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<Record<string, string[]>>({
    name: [],
    email: [],
    password: [],
    confirmPassword: [],
    error: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const safeParse = signupSchema.safeParse({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    });

    if (!safeParse.success) {
      const errorParsed = JSON.parse(safeParse.error.message);
      const errorMessage = errorParsed.map(
        (error: { message: string; path: string }) => {
          return { message: error.message, path: error.path };
        },
      );
      setErrorMessage(
        errorMessage.reduce(
          (
            acc: Record<string, string[]>,
            error: { path: string; message: string },
          ) => {
            const key = error.path;

            if (!acc[key]) {
              acc[key] = [];
            }
            acc[key].push(error.message);
            return acc;
          },
          {},
        ),
      );
      console.log("errorMessage", errorMessage);
      return;
    }
    setErrorMessage({});
    try {
      setIsSubmitting(true);
      const response = await apiFetch(`/auth/register`, {
        method: "POST",
        body: JSON.stringify(safeParse.data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setErrorMessage({ error: [errorData.error] });
        setIsSubmitting(false);
        return;
      }
      const data = await response.json();
      console.log(data);
      setIsSubmitting(false);
      router.replace("/login");
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(error.message);
        setErrorMessage({ error: [error.message] });
        setIsSubmitting(false);
      } else {
        setErrorMessage({ error: ["Lỗi khi đăng ký"] });
        setIsSubmitting(false);
      }
      return;
    }
  };
  return (
    <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-2">
        <TextField
          id="name"
          label="Tên"
          className="bg-zinc-800 text-white p-2 rounded-md"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          hasError={
            errorMessage.name && errorMessage.name.length > 0
              ? "name-error"
              : ""
          }
        />
        {errorMessage.name && errorMessage.name.length > 0 ? (
          <FormError id="name-error" message={errorMessage.name.join("\n ")} />
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <TextField
          id="email"
          label="Email"
          className="bg-zinc-800 text-white p-2 rounded-md"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          hasError={
            errorMessage.email && errorMessage.email.length > 0
              ? "email-error"
              : ""
          }
        />
        {errorMessage.email && errorMessage.email.length > 0 ? (
          <FormError
            id="email-error"
            message={errorMessage.email.join("\n ")}
          />
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <TextField
          id="password"
          label="Mật khẩu"
          className="bg-zinc-800 text-white p-2 rounded-md"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          hasError={
            errorMessage.password && errorMessage.password.length > 0
              ? "password-error"
              : ""
          }
        />
        {errorMessage.password && errorMessage.password.length > 0 ? (
          <FormError
            id="password-error"
            message={errorMessage.password.join("\n ")}
          />
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <TextField
          id="confirmPassword"
          label="Xác nhận mật khẩu"
          className="bg-zinc-800 text-white p-2 rounded-md"
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          hasError={
            errorMessage.confirmPassword &&
            errorMessage.confirmPassword.length > 0
              ? "confirmPassword-error"
              : ""
          }
        />
        {errorMessage.confirmPassword &&
        errorMessage.confirmPassword.length > 0 ? (
          <FormError
            id="confirmPassword-error"
            message={errorMessage.confirmPassword.join("\n ")}
          />
        ) : null}
      </div>
      {errorMessage.error && errorMessage.error.length > 0 ? (
        <FormError id="error-message" message={errorMessage.error[0]} />
      ) : null}
      <button
        className="bg-blue-500 text-white p-2 rounded-md"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
      </button>
      <Link
        href="/login"
        className="text-white text-md underline hover:text-gray-300"
      >
        Đăng nhập
      </Link>
      <Link
        href="/"
        className="text-white text-md underline hover:text-gray-300"
      >
        Tiếp tục với tư cách khách
      </Link>
      <p className="text-yellow-500/80 italic text-md">
        Nút này không đăng xuất. Đang đăng nhập thì hãy bấm Đăng xuất trước.
      </p>
    </form>
  );
}
