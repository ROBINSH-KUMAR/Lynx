import { googleLogin } from "../../service/auth.service";
import { Sparkles } from "lucide-react";

function Login() {
  const handleGoogleLogin = () => {
   googleLogin();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 text-white bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)]">

      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#191b21]/80 p-8 sm:p-10 shadow-2xl backdrop-blur-xl">

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#655174]/20 border border-[#655174]/30">
            <Sparkles size={28} className="text-[#c5a6df]" />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-9">
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome to Scar
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Sign in or create an account to continue
          </p>
        </div>

        {/* Google Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#25232c] px-5 py-4 text-sm font-medium text-white transition-all duration-200 hover:bg-[#302c38] hover:border-[#655174]/60 active:scale-[0.98]"
        >
          {/* Google Logo */}
          <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.96 46.98 31.85 46.98 24.55z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>

          Continue with Google
        </button>

        {/* Footer */}
        <p className="mt-8 text-center text-xs leading-5 text-gray-500">
          By continuing, you agree to our{" "}
          <span className="text-gray-300">Terms of Service</span>
          {" "}and{" "}
          <span className="text-gray-300">Privacy Policy</span>.
        </p>

      </div>
    </div>
  );
}

export default Login;
