"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function DeleteAccountContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get("success");

  let shown_message = "";
  if (message === "true") {
    shown_message =
      "Your Yaply account has been successfully deleted. We are sorry to see you go. If you change your mind, you can always create a new account.";
  } else if (message === "false") {
    shown_message =
      "Something went wrong while deleting your Yaply account. Please try again later. If this issue keeps happening, get in touch with us.";
  }

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      {shown_message && (
        <>
          <p>{shown_message}</p>
          <button
            onClick={() => { window.location.href = "/"; }}
            style={{
              marginTop: "20px",
              padding: "10px 20px",
              backgroundColor: "#0070f3",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Go home
          </button>
        </>
      )}
    </div>
  );
}

export default function DeleteAccountPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DeleteAccountContent />
    </Suspense>
  );
}
