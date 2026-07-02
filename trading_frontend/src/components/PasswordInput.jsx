import { useState } from "react";
import { Input } from "@/components/ui/input";
import { EyeIcon, EyeOffIcon } from "lucide-react";

const rules = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "At least 1 uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "At least 1 lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "At least 1 number", test: (p) => /[0-9]/.test(p) },
  {
    label: "At least 1 special character (@#$!%*?&)",
    test: (p) => /[@#$!%*?&]/.test(p),
  },
];

export const validatePassword = (password) => {
  return rules.every((rule) => rule.test(password));
};

const PasswordInput = ({
  value,
  onChange,
  placeholder = "Password",
  showRules = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [touched, setTouched] = useState(false);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          className="border w-full border-gray-700 p-5 pr-10"
          value={value}
          onChange={(e) => {
            setTouched(true);
            onChange(e.target.value);
          }}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
        </button>
      </div>

      {showRules && touched && (
        <div className="space-y-1 px-1">
          {rules.map((rule, i) => (
            <p
              key={i}
              className={`text-xs flex items-start gap-2 break-words ${
                rule.test(value) ? "text-green-500" : "text-red-500"
              }`}
            >
              <span className="shrink-0">{rule.test(value) ? "✅" : "❌"}</span>
              <span>{rule.label}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

export default PasswordInput;
