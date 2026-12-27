"use client";

import React, { useState } from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  showLabel?: string;
  hideLabel?: string;
};

export default function PasswordInput({
  className = "",
  showLabel,
  hideLabel,
  ...props
}: Props) {
  const [show, setShow] = useState(false);
  const [isBn, setIsBn] = useState(false);

  useEffect(() => {
    const sync = () => setIsBn(window.localStorage.getItem("jf_lang") === "bn");
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("jamatfinder-lang-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("jamatfinder-lang-change", sync);
    };
  }, []);

  const resolvedShow = showLabel ?? (isBn ? "দেখান" : "Show");
  const resolvedHide = hideLabel ?? (isBn ? "লুকান" : "Hide");

  return (
    <div className="relative w-full">
      <input
        {...props}
        type={show ? "text" : "password"}
        className={`${className} pr-16`}
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-800 hover:text-emerald-950 select-none"
        aria-label={show ? resolvedHide : resolvedShow}
      >
        {show ? resolvedHide : resolvedShow}
      </button>
    </div>
  );
}
