"use client";
import { useEffect } from "react";

const SuccessPage = () => {
  useEffect(() => {
    window.location.href = "/dashboard"
  }, []);

  return null;
};

export default SuccessPage;
