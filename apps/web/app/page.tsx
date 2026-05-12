export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div
        className="relative rounded-2xl px-10 py-8 backdrop-blur-2xl"
        style={{
          backgroundColor: "var(--color-glass-fill)",
          border: "1px solid var(--color-glass-border)",
          boxShadow:
            "inset 0 1px 0 0 oklch(1 0 0 / 0.06), 0 30px 80px -20px oklch(0 0 0 / 0.5)",
        }}
      >
        <h1
          className="text-2xl tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          docs platform — foundation ready
        </h1>
      </div>
    </main>
  );
}
