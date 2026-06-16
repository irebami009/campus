import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  ChefHat,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  MonitorCheck,
} from "lucide-react";

const fieldClass =
  "peer w-full rounded-xl border border-gray-200 bg-white px-4 pb-3 pt-6 text-sm font-semibold text-gray-900 outline-none transition-all duration-200 placeholder:text-transparent focus:border-gray-900 focus:ring-4 focus:ring-gray-900/10";

const iconClass =
  "pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 peer-focus:text-gray-900";

const LoginField = ({ id, label, type, icon: Icon, value, onChange }) => (
  <div className="relative">
    <input
      id={id}
      type={type}
      value={value}
      placeholder={label}
      className={fieldClass}
      onChange={(event) => onChange(event.target.value)}
    />
    <label
      htmlFor={id}
      className="pointer-events-none absolute left-4 top-2 text-[11px] font-black uppercase tracking-wide text-gray-500 transition-colors duration-200 peer-focus:text-gray-900"
    >
      {label}
    </label>
    <Icon size={18} className={iconClass} />
  </div>
);

const Login = () => {
  const [email, setEmail] = useState("");
  const [passkey, setPasskey] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        "http://localhost/campus-life-hub/campus-api/auth/login.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            passkey,
          }),
        }
      );

      const data = await res.json();

      setLoading(false);

      if (!data.success) {
        toast.error(data.message || "Login failed");
        return;
      }

      toast.success("Login successful");

      localStorage.setItem("user", JSON.stringify(data.data));

      const role = data.data.role;

      setTimeout(() => {
        if (role === "student") {
          navigate("/student-dashboard");
        } else if (role === "staff") {
          navigate("/cafeteria-dashboard");
        } else {
          navigate("/admin-dashboard");
        }
      }, 1000);
    } catch {
      setLoading(false);
      toast.error("Server error. Please try again.");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-gray-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden select-none text-center text-[18vw] font-black leading-none text-gray-50 lg:block">
        ACCESS
      </div>

      <section className="relative z-10 flex min-h-screen flex-col px-4 py-5 sm:px-6 lg:px-10">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-900 text-white shadow-lg shadow-gray-900/20">
              <ChefHat size={23} />
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-wide">
                Campus Life Hub
              </p>
              <p className="text-xs font-semibold text-gray-500">Smart Campus System</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/register")}
            className="hidden cursor-pointer rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-black text-gray-900 shadow-sm transition-all duration-200 hover:border-gray-900 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-gray-900/10 sm:inline-flex"
          >
            Register
          </button>
        </header>

        <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 py-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="order-2 lg:order-1">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
              <div className="rounded-xl bg-gray-900 p-6 text-white shadow-2xl shadow-gray-900/20 sm:p-8">
                <div className="mb-8 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                      Live services
                    </p>
                    <h2 className="mt-2 text-2xl font-black tracking-tight">
                      Your campus desk is ready.
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-gray-900">
                    <MonitorCheck size={22} />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {[
                    ["01", "Food orders"],
                    ["02", "Complaint tracking"],
                    ["03", "Role dashboards"],
                  ].map(([number, label]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-white/10 bg-white/10 p-4"
                    >
                      <p className="text-xs font-black text-gray-400">{number}</p>
                      <p className="mt-3 text-sm font-black text-white">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex items-start gap-3 rounded-xl bg-white p-4 text-gray-900">
                  <ShieldCheck size={20} className="mt-0.5 shrink-0" />
                  <p className="text-sm font-semibold leading-6 text-gray-600">
                    Students sign in with school email and password. Staff and admins can
                    add their passkey when required.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="mx-auto max-w-[500px] lg:ml-auto lg:mr-0">
              <div className="mb-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-gray-600">
                  <CheckCircle2 size={14} />
                  Secure access
                </div>
                <h1 className="text-5xl font-black leading-none tracking-tight text-gray-900 sm:text-6xl">
                  Welcome back.
                </h1>
                <p className="mt-4 max-w-sm text-sm font-medium leading-6 text-gray-500">
                  Sign in to continue managing campus orders, reports, and updates.
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl shadow-gray-900/10 sm:p-7">
                <div className="space-y-3">
                  <LoginField
                    id="email"
                    label="user email"
                    type="email"
                    icon={Mail}
                    value={email}
                    onChange={setEmail}
                  />

                  <LoginField
                    id="passkey"
                    label="Admin / cafeteria passkey"
                    type="password"
                    icon={KeyRound}
                    value={passkey}
                    onChange={setPasskey}
                  />

                  <LoginField
                    id="password"
                    label="Password"
                    type="password"
                    icon={Lock}
                    value={password}
                    onChange={setPassword}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={loading}
                  className={`mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-4 text-sm font-black shadow-lg transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gray-900/20 disabled:cursor-not-allowed ${
                    loading
                      ? "bg-gray-400 text-white shadow-gray-400/20"
                      : "bg-gray-900 text-white shadow-gray-900/20 hover:bg-gray-800"
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <p className="mt-5 text-center text-sm font-medium text-gray-500">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="cursor-pointer font-black text-gray-900 underline-offset-4 transition-colors duration-200 hover:underline focus:outline-none focus:ring-4 focus:ring-gray-900/10"
                  >
                    Create one
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;
