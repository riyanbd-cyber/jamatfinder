"use client";

import React, { useState } from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  showLabel?: string;
  hideLabel?: string;
};

export default function PasswordInput({
  className = "",
  showLabel = "Show",
  hideLabel = "Hide",
  ...props
}: Props) {
  const [show, setShow] = useState(false);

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
        aria-label={show ? hideLabel : showLabel}
      >
        {show ? hideLabel : showLabel}
      </button>
    </div>
  );
}
