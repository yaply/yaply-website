"use client";
import { useEffect } from "react";

const SuccessPage = () => {
  useEffect(() => {
    // select from url query "message",
    // if message account-linked then redirect to /settings?tab=manage
    const params = new URLSearchParams(window.location.search);
    const message = params.get("message");
    if (message === "account-linked") {
      window.location.href = "/settings?tab=manage";
      return;
    }

    window.location.href = "/dashboard"
  }, []);

  return null;
};

export default SuccessPage;
