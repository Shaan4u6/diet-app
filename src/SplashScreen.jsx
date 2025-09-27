import React from "react";
import Lottie from "lottie-react";
import logoAnimation from "./assets/logo.json";
import bgImage from "./assets/Screenshot 2025-09-19 223858.png";

export default function SplashScreen() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Lottie
        animationData={logoAnimation}
        loop={false}
        style={{ width: 250, height: 250 }}
      />
    </div>
  );
}
