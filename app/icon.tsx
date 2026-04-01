import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#5B4FE8",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
        }}
      >
        <svg
          viewBox="0 0 20 20"
          width="20"
          height="20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="3" y="3" width="14" height="14" rx="2" fill="white" opacity="0.9" />
          <line x1="6" y1="7.5" x2="14" y2="7.5" stroke="#5B4FE8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="6" y1="10.5" x2="12" y2="10.5" stroke="#5B4FE8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="6" y1="13.5" x2="10" y2="13.5" stroke="#5B4FE8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
