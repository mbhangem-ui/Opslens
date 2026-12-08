export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
      }}
    >
      <h1
        style={{
          fontWeight: 400,
          letterSpacing: "-0.04em",
          fontSize: "clamp(40px, 8vw, 96px)",
          margin: 0,
        }}
      >
        OpsLens
      </h1>
    </main>
  );
}
