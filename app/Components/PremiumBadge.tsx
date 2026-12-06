import Image from "next/image";

export default function PremiumBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f8773] px-2 py-1">
      <Image
        src="/images/GPremium.png"
        alt="Gulime Premium"
        width={64}
        height={16}
        className="h-3 w-auto"
      />
      <span className="text-[10px] font-semibold text-white">
        member price
      </span>
    </span>
  );
}
