"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { OtpVerification } from "@/components/auth/otp-verification";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

type AuthStep = "login" | "register" | "verify-otp";

export default function AuthPage() {
  const [step, setStep] = useState<AuthStep>("login");
  const [registrationEmail, setRegistrationEmail] = useState("");
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  const handleRegisterSuccess = (email: string) => {
    setRegistrationEmail(email);
    setStep("verify-otp");
  };

  const handleOtpSuccess = () => {
    setStep("login");
  };

  const handleLoginSuccess = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {step === "login" && (
          <LoginForm
            onSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setStep("register")}
          />
        )}

        {step === "register" && (
          <RegisterForm
            onSuccess={(email) => handleRegisterSuccess(email)}
            onSwitchToLogin={() => setStep("login")}
          />
        )}

        {step === "verify-otp" && (
          <OtpVerification
            email={registrationEmail}
            onSuccess={handleOtpSuccess}
            onBack={() => setStep("register")}
          />
        )}
      </div>
    </div>
  );
}
