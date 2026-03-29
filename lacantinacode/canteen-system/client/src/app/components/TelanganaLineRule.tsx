/** Subtle horizontal line-art rule (Telangana-inspired teal ink on cream) */
export function TelanganaLineRule() {
  return (
    <div className="w-full px-4 py-1" aria-hidden>
      <svg
        className="w-full max-w-4xl mx-auto h-3 text-[#1A3644] opacity-35"
        viewBox="0 0 600 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 6h120c8 0 12-4 20-4s12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 20 4 12-4 20-4 12 4 60 4H600"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="300" cy="6" r="2" fill="currentColor" opacity="0.5" />
      </svg>
    </div>
  );
}
