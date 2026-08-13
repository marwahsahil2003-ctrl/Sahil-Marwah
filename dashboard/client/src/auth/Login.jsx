import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "./AuthContext.jsx";

function TickingStripe() {
  return (
    <div className="flex items-center gap-[3px] justify-center" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="w-[2px] h-3" style={{ background: i % 2 === 0 ? "#C1861F" : "#12181F22" }} />
      ))}
    </div>
  );
}

export default function Login() {
  const { loginWithGoogle, error } = useAuth();

  return (
    <div className="min-h-screen bg-[#ECEEF1] flex items-center justify-center p-6" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="bg-white border border-slate-200 rounded-lg p-8 w-full max-w-sm text-center space-y-4">
        <TickingStripe />
        <div>
          <h1 className="text-xl font-semibold text-[#12181F]" style={{ fontFamily: "'Space Grotesk'" }}>TRADE DESK</h1>
          <p className="text-xs text-slate-500 mt-1">Private dashboard — sign in with your Google account to continue.</p>
        </div>
        <div className="flex justify-center pt-2">
          <GoogleLogin
            onSuccess={(cred) => loginWithGoogle(cred.credential)}
            onError={() => {}}
          />
        </div>
        {error && (
          <div className="text-xs text-rose-600 bg-rose-50 rounded-md p-2.5">{error}</div>
        )}
        <p className="text-[11px] text-slate-400">Access is restricted to a single account. Everyone else is denied at the server.</p>
      </div>
    </div>
  );
}
