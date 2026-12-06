import Image from "next/image";
import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF7] text-[#172A23]">
      <div className="border-b border-[#E8E6DD] bg-[#103F32] px-5 py-2 text-center text-[10px] font-medium tracking-[0.2em] text-[#E9D9B6] sm:text-xs">
        SOFTWARE • TECHNOLOGY • BUSINESS • INNOVATION
      </div>

      <header className="border-b border-[#E9E7DF] bg-[#FAFAF7]">
        <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            aria-label="NUSA-DHIPA Marketplace Home"
            className="relative flex h-[58px] w-[210px] shrink-0 items-center sm:w-[250px]"
          >
            <Image
              src="/branding/nusa-dhipa-marketplace-logo.png"
              alt="NUSA-DHIPA Software Marketplace"
              fill
              priority
              sizes="(max-width: 640px) 210px, 250px"
              className="object-contain object-left"
            />
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-[#315346] transition hover:text-[#A18450]"
          >
            ← Back to Marketplace
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#103F32] px-5 py-24 sm:px-8 sm:py-32">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-[#D8C49A]/15" />
        <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-[#D8C49A]/10" />

        <div className="relative mx-auto max-w-7xl">
          <p className="text-[10px] font-bold tracking-[0.3em] text-[#D8C49A]">
            GET IN TOUCH
          </p>

          <h1 className="mt-6 max-w-3xl font-serif text-5xl leading-tight text-white sm:text-6xl lg:text-7xl">
            Let&apos;s start a conversation.
          </h1>

          <p className="mt-7 max-w-2xl text-sm leading-8 text-[#D5E0D9] sm:text-base">
            Have a question about our marketplace, software solutions,
            vendor opportunities, or business collaboration? We would be
            pleased to hear from you.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p className="text-[10px] font-bold tracking-[0.25em] text-[#A18450]">
            CONTACT INFORMATION
          </p>

          <h2 className="mt-4 font-serif text-3xl text-[#193F32] sm:text-4xl">
            We&apos;re here to help.
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#707A72]">
            Reach out to our team for marketplace assistance, vendor
            inquiries, software partnerships, and general business
            communication.
          </p>

          <div className="mt-10 border-t border-[#D9DED5] pt-7">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#A18450]">
              EMAIL US
            </p>

            <a
              href="mailto:info@nusadhipa.shop"
              className="mt-3 inline-block break-all font-serif text-xl text-[#174D3D] transition hover:text-[#A18450] sm:text-2xl"
            >
              info@nusadhipa.shop
            </a>

            <p className="mt-3 text-xs leading-6 text-[#858C85]">
              For general inquiries, marketplace support, vendor
              applications, and business collaboration.
            </p>

            <a
              href="mailto:info@nusadhipa.shop"
              className="mt-7 inline-flex items-center gap-5 bg-[#174D3D] px-7 py-4 text-xs font-bold tracking-wide text-white transition hover:bg-[#23644E]"
            >
              SEND AN EMAIL
              <span className="text-lg text-[#D8C49A]">↗</span>
            </a>
          </div>
        </div>

        <div className="bg-[#F0F2EC] p-8 sm:p-12">
          <p className="text-[10px] font-bold tracking-[0.25em] text-[#A18450]">
            NUSA-DHIPA
          </p>

          <h2 className="mt-5 font-serif text-3xl text-[#193F32]">
            Software Marketplace
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#707A72]">
            An open digital commerce platform connecting software
            creators, independent technology providers, businesses,
            and customers.
          </p>

          <div className="mt-10 space-y-7 border-t border-[#D9DED5] pt-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#A18450]">
                OPERATED BY
              </p>
              <p className="mt-2 font-serif text-lg text-[#244438]">
                PT DIGI MEDIA KOMUNIKA
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#A18450]">
                OUR PURPOSE
              </p>
              <p className="mt-2 font-serif text-xl text-[#244438]">
                Discover. License. Innovate.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E8E6DD] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-[#92978F]">
            © 2026 NUSA-DHIPA. All rights reserved.
          </p>

          <div className="flex gap-6 text-xs text-[#69756D]">
            <Link href="/" className="transition hover:text-[#A18450]">
              Marketplace
            </Link>
            <Link href="/login" className="transition hover:text-[#A18450]">
              Sign in
            </Link>
            <Link href="/register" className="transition hover:text-[#A18450]">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
