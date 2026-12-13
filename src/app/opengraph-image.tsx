import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Mainul Islam Anik — Key Account Strategist";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          backgroundColor: "#0B0F19",
          backgroundImage:
            "radial-gradient(circle at 82% 24%, rgba(59,130,246,0.28) 0%, rgba(11,15,25,0) 56%)",
          color: "#EDE3D2",
          fontFamily: "sans-serif",
          border: "1px solid #1E293B",
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "46px",
                height: "46px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#111827",
                border: "1px solid #3B82F6",
                color: "#F8FAFC",
                fontSize: "20px",
                fontWeight: 900,
              }}
            >
              MA
            </div>
            <span
              style={{
                fontSize: "16px",
                fontWeight: 700,
                letterSpacing: "0.22em",
                color: "#F8FAFC",
              }}
            >
              MAINUL ISLAM ANIK
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 16px",
              backgroundColor: "#111827",
              border: "1px solid #1E293B",
              fontSize: "14px",
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: "#8BB8FF",
            }}
          >
            <span>KEY ACCOUNT MANAGER · B2B TECH</span>
          </div>
        </div>

        {/* Center Editorial Title */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <span
            style={{
              fontSize: "26px",
              fontWeight: 800,
              letterSpacing: "0.24em",
              color: "#3B82F6",
            }}
          >
            KEY ACCOUNT
          </span>
          <span
            style={{
              fontSize: "118px",
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: "-0.02em",
              color: "#EDE3D2",
            }}
          >
            STRATEGIST
          </span>
          <span
            style={{
              marginTop: "10px",
              fontSize: "24px",
              color: "#B8B2A6",
              maxWidth: "820px",
              lineHeight: 1.35,
            }}
          >
            Building enduring B2B client partnerships & predictable revenue growth.
          </span>
        </div>

        {/* Bottom Anchor */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            paddingTop: "24px",
            borderTop: "1px solid #1E293B",
            fontSize: "15px",
            letterSpacing: "0.18em",
            color: "#94A3B8",
          }}
        >
          <span>DHAKA, BANGLADESH</span>
          <span style={{ color: "#8BB8FF", fontWeight: 700 }}>
            MAINULANIK.VERCEL.APP
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
