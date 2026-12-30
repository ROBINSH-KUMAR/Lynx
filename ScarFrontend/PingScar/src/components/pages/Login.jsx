import { googleLogin } from "../../service/auth.service";
import { WOLF_LOGO } from "../Sidebar";

function Login() {
  const handleGoogleLogin = () => {
    googleLogin();
  };

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#101116] px-4 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-32 -top-40 h-[32rem] w-[32rem] rounded-full bg-[#75508f]/25 blur-[120px]" />
        <div className="absolute -bottom-48 -right-32 h-[34rem] w-[34rem] rounded-full bg-[#3a527a]/20 blur-[130px]" />
        <svg
          className="absolute inset-0 h-full w-full opacity-50"
          viewBox="0 0 1440 960"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="agent-link" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#b58ad7" stopOpacity=".55" />
              <stop offset="1" stopColor="#77a8d9" stopOpacity=".16" />
            </linearGradient>
            <radialGradient id="agent-node">
              <stop stopColor="#d6b5f0" />
              <stop offset="1" stopColor="#8968aa" stopOpacity=".35" />
            </radialGradient>
          </defs>
          <g stroke="url(#agent-link)" strokeWidth="1">
            <path d="M-30 290 150 180 330 270 510 130 720 260" />
            <path d="M-20 680 170 760 350 620 520 790 720 650" />
            <path d="M1470 240 1280 150 1110 290 930 150 720 260" />
            <path d="M1470 710 1280 790 1100 650 920 800 720 650" />
            <path
              d="M150 180 170 760M330 270 350 620M510 130 520 790M1280 150 1280 790M1110 290 1100 650M930 150 920 800"
              strokeDasharray="3 9"
            />
            <path
              d="M330 270 720 480 1100 650M350 620 720 480 1110 290"
              strokeOpacity=".28"
            />
          </g>
          <g fill="url(#agent-node)">
            <circle cx="150" cy="180" r="4" />
            <circle cx="330" cy="270" r="5" />
            <circle cx="510" cy="130" r="3" />
            <circle cx="170" cy="760" r="4" />
            <circle cx="350" cy="620" r="5" />
            <circle cx="520" cy="790" r="3" />
            <circle cx="1280" cy="150" r="4" />
            <circle cx="1110" cy="290" r="5" />
            <circle cx="930" cy="150" r="3" />
            <circle cx="1280" cy="790" r="4" />
            <circle cx="1100" cy="650" r="5" />
            <circle cx="920" cy="800" r="3" />
          </g>
          <g fill="#c7a6e3" fillOpacity=".18">
            <circle cx="150" cy="180" r="13" />
            <circle cx="330" cy="270" r="16" />
            <circle cx="170" cy="760" r="13" />
            <circle cx="350" cy="620" r="16" />
            <circle cx="1280" cy="150" r="13" />
            <circle cx="1110" cy="290" r="16" />
            <circle cx="1280" cy="790" r="13" />
            <circle cx="1100" cy="650" r="16" />
          </g>
        </svg>
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:64px_64px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_15%,#101116_82%)]" />
      </div>

      <div className="relative w-full max-w-md rounded-[28px] border border-white/[0.09] bg-[#191b21]/85 p-8 shadow-[0_24px_100px_rgba(0,0,0,0.48)] backdrop-blur-2xl sm:p-10">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <img
            src={WOLF_LOGO}
            alt="Lynx"
            className="h-16 w-16 object-contain"
          />
        </div>

        {/* Heading */}
        <div className="text-center mb-9">
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome to Lynx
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
          <span className="text-gray-300">Terms of Service</span> and{" "}
          <span className="text-gray-300">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}

export default Login;
