"use client";

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export default function AdUnit() {
  return (
      <div id="frame" style={{ width: "100%", margin: "auto", position: "relative", zIndex: 99998 }}>
        <iframe
          data-aa="2430749"
          src="//ad.a-ads.com/2430749/?size=970x250"
          style={{
            border: "0",
            padding: "0",
            width: "970px",
            height: "250px",
            overflow: "hidden",
            display: "block",
            margin: "auto",
            marginBottom: "20px"
          }}
        ></iframe>
      </div>
  );
}