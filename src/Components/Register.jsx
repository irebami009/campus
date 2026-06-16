import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Hash,
  Loader2,
  Lock,
  Mail,
  School,
  Shield,
  User,
} from "lucide-react";

const departments = [
  "Computer Science",
  "Natural Science",
  "International Relations",
  "Mass Communication",
  "Business Admin",
  "Accounting",
  "Economics",
];

const roles = [
  { label: "Student", value: "student" },
  { label: "Staff", value: "staff" },
  { label: "Admin", value: "admin" },
];

const fieldClass =
  "peer w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pb-3 pt-6 text-sm font-medium text-gray-900 outline-none transition-all duration-200 placeholder:text-transparent focus:border-gray-900 focus:bg-white focus:ring-4 focus:ring-gray-900/10";

const iconClass =
  "pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 peer-focus:text-gray-900";

const TextField = ({ id, label, icon: Icon, type = "text", value, onChange }) => (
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
      className="pointer-events-none absolute left-4 top-2 text-[11px] font-bold uppercase tracking-wide text-gray-500 transition-colors duration-200 peer-focus:text-gray-900"
    >
      {label}
    </label>
    <Icon size={18} className={iconClass} />
  </div>
);

const CustomDropdown = ({
  id,
  label,
  icon: Icon,
  value,
  options,
  placeholder,
  open,
  onToggle,
  onClose,
  onChange,
}) => {
  const selectedOption = options.find((option) =>
    typeof option === "string" ? option === value : option.value === value
  );
  const selectedLabel =
    typeof selectedOption === "string" ? selectedOption : selectedOption?.label;

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      onClose();
    }
  };

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onClose();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <label
        id={`${id}-label`}
        className="absolute left-4 top-2 z-10 text-[11px] font-bold uppercase tracking-wide text-gray-500"
      >
        {label}
      </label>

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-button`}
        id={`${id}-button`}
        className={`group flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 pb-3 pt-6 text-left text-sm font-medium outline-none transition-all duration-200 focus:ring-4 focus:ring-gray-900/10 ${
          open
            ? "border-gray-900 bg-white"
            : "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-white"
        }`}
        onClick={onToggle}
      >
        <span className={selectedLabel ? "text-gray-900" : "text-gray-400"}>
          {selectedLabel || placeholder}
        </span>
        <span className="flex items-center gap-2 text-gray-400 transition-colors duration-200 group-hover:text-gray-900">
          <Icon size={18} />
          <ChevronDown
            size={17}
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-2xl shadow-gray-900/15">
          <div role="listbox" aria-labelledby={`${id}-label`} className="max-h-56 overflow-y-auto">
            {options.map((option) => {
              const optionLabel = typeof option === "string" ? option : option.label;
              const optionValue = typeof option === "string" ? option : option.value;
              const selected = optionValue === value;

              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  key={optionValue}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors duration-200 ${
                    selected
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(optionValue);
                    onClose();
                  }}
                >
                  {optionLabel}
                  {selected && <Check size={16} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [matric, setMatric] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const navigate = useNavigate();

  const handleRegister = async () => {
    if (!name || !email || !matric || !department || !password || !confirmPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        "http://localhost/campus-life-hub/campus-api/auth/register.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            role,
            matric,
            department,
          }),
        }
      );

      const data = await res.json();
      setLoading(false);

      if (!data.success) {
        toast.error(data.message);
        return;
      }

      toast.success("Account created successfully");

      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
    } catch {
      setLoading(false);
      toast.error("Server error. Please try again.");
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-gray-950 text-white lg:block">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80"
            alt="Students collaborating on campus"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-gray-950/85 to-gray-900/50" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-950 shadow-xl shadow-black/20">
                <School size={23} />
              </div>
              <div>
                <h1 className="text-sm font-black uppercase tracking-wide">
                  Campus Life Hub
                </h1>
                <p className="text-xs font-medium text-gray-300">Smart Campus System</p>
              </div>
            </div>

            <div className="max-w-xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gray-100 backdrop-blur">
                <User size={14} />
                Student services in one place
              </div>

              <h2 className="text-4xl font-black leading-tight tracking-tight xl:text-5xl">
                Start with a smoother campus experience.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-gray-200">
                Create your account to order food, report issues, and stay connected with
                school services from a single dashboard.
              </p>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-3">
              {["Food orders", "Issue reports", "Campus updates"].map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-white/10 bg-white/10 p-4 backdrop-blur"
                >
                  <CheckCircle2 size={18} className="mb-3 text-white" />
                  <p className="text-xs font-bold text-gray-100">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-[520px]">
            <div className="mb-7 flex items-center justify-between gap-4 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white shadow-lg">
                  <School size={21} />
                </div>
                <div>
                  <p className="text-sm font-black uppercase tracking-wide text-gray-900">
                    Campus Life Hub
                  </p>
                  <p className="text-xs font-medium text-gray-500">Smart Campus System</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl shadow-gray-900/10 sm:p-7">
              <div className="mb-7">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-900 text-white shadow-lg shadow-gray-900/20">
                  <User size={23} />
                </div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">
                  Create account
                </p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-gray-900">
                  Join Campus Life Hub
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Use your school details to set up a secure campus profile.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <TextField
                    id="name"
                    label="Full name"
                    icon={User}
                    value={name}
                    onChange={setName}
                  />
                </div>

                <div className="sm:col-span-2">
                  <TextField
                    id="email"
                    label="user email"
                    icon={Mail}
                    type="email"
                    value={email}
                    onChange={setEmail}
                  />
                </div>

                <TextField
                  id="matric"
                  label="Matric number"
                  icon={Hash}
                  value={matric}
                  onChange={setMatric}
                />

                <CustomDropdown
                  id="role"
                  label="Role"
                  icon={Shield}
                  value={role}
                  options={roles}
                  placeholder="Choose role"
                  open={openDropdown === "role"}
                  onToggle={() =>
                    setOpenDropdown((current) => (current === "role" ? null : "role"))
                  }
                  onClose={() => setOpenDropdown(null)}
                  onChange={setRole}
                />

                <div className="sm:col-span-2">
                  <CustomDropdown
                    id="department"
                    label="Department"
                    icon={School}
                    value={department}
                    options={departments}
                    placeholder="Select department"
                    open={openDropdown === "department"}
                    onToggle={() =>
                      setOpenDropdown((current) =>
                        current === "department" ? null : "department"
                      )
                    }
                    onClose={() => setOpenDropdown(null)}
                    onChange={setDepartment}
                  />
                </div>

                <TextField
                  id="password"
                  label="Password"
                  icon={Lock}
                  type="password"
                  value={password}
                  onChange={setPassword}
                />

                <TextField
                  id="confirm-password"
                  label="Confirm password"
                  icon={Lock}
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                />
              </div>

              <button
                type="button"
                onClick={handleRegister}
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
                    Creating account...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    Create Account
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <p className="mt-5 text-center text-sm font-medium text-gray-500">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="cursor-pointer font-black text-gray-900 underline-offset-4 transition-colors duration-200 hover:underline focus:outline-none focus:ring-4 focus:ring-gray-900/10"
                >
                  Login
                </button>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
