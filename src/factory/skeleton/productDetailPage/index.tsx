"use client";

const ProductDetailsSkeleton = () => {
  return (
    <div style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >
        {/* Left side skeleton */}
        <div style={{ flex: "1 1 40%", minWidth: "280px" }}>
          <div
            style={{
              width: "100%",
              height: "333px",
              background: "#e0e0e0",
              borderRadius: "8px",
              marginBottom: "12px",
              animation: "pulse 1.5s infinite",
            }}
          ></div>

          <div style={{ display: "flex", gap: "10px" }}>
            {[1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: "56px",
                  height: "56px",
                  background: "#e0e0e0",
                  borderRadius: "6px",
                  animation: "pulse 1.5s infinite",
                }}
              ></div>
            ))}
          </div>
        </div>

        {/* Right side skeleton */}
        <div style={{ flex: "1 1 55%", minWidth: "280px" }}>
          <div
            style={{
              width: "60%",
              height: "24px",
              background: "#e0e0e0",
              marginBottom: "12px",
              borderRadius: "4px",
              animation: "pulse 1.5s infinite",
            }}
          ></div>

          <div
            style={{
              width: "40%",
              height: "18px",
              background: "#e0e0e0",
              marginBottom: "20px",
              borderRadius: "4px",
              animation: "pulse 1.5s infinite",
            }}
          ></div>

          <div
            style={{
              width: "100%",
              height: "40px",
              background: "#e0e0e0",
              marginBottom: "16px",
              borderRadius: "8px",
              animation: "pulse 1.5s infinite",
            }}
          ></div>

          <div
            style={{
              width: "100%",
              height: "40px",
              background: "#e0e0e0",
              marginBottom: "16px",
              borderRadius: "8px",
              animation: "pulse 1.5s infinite",
            }}
          ></div>

          <div
            style={{
              width: "100%",
              height: "80px",
              background: "#e0e0e0",
              borderRadius: "6px",
              animation: "pulse 1.5s infinite",
            }}
          ></div>
        </div>
      </div>

      {/* Similar products skeleton */}
      <div style={{ marginTop: "40px" }}>
        <div
          style={{
            width: "30%",
            height: "20px",
            background: "#e0e0e0",
            marginBottom: "16px",
            borderRadius: "4px",
            animation: "pulse 1.5s infinite",
          }}
        ></div>

        <div style={{ display: "flex", gap: "16px" }}>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                flex: "1",
                minWidth: "150px",
                height: "220px",
                background: "#e0e0e0",
                borderRadius: "8px",
                animation: "pulse 1.5s infinite",
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* Pulse animation */}
      <style>
        {`
          @keyframes pulse {
            0% { background-color: #e0e0e0; }
            50% { background-color: #f0f0f0; }
            100% { background-color: #e0e0e0; }
          }
        `}
      </style>
    </div>
  );
};

export default ProductDetailsSkeleton;
