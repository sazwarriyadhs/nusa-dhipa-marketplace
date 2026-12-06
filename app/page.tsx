import MarketplaceExplorer from "@/components/storefront/marketplace-explorer";
import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    number: "01",
    title: "AI & Automation",
    description: "Intelligent software, AI platforms, and business automation.",
  },
  {
    number: "02",
    title: "Cloud & DevOps",
    description: "Cloud infrastructure, deployment, and engineering solutions.",
  },
  {
    number: "03",
    title: "Data & Business Intelligence",
    description: "Transform business data into meaningful decisions.",
  },
  {
    number: "04",
    title: "Enterprise Software",
    description: "Digital systems designed for modern organizations.",
  },
  {
    number: "05",
    title: "IT Consulting",
    description: "Technology expertise and strategic digital guidance.",
  },
  {
    number: "06",
    title: "Software Development",
    description: "Custom applications, integrations, and digital products.",
  },
];



export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#FAFAF7] text-[#172A23]">
      <div className="border-b border-[#E8E6DD] bg-[#103F32] px-5 py-2 text-center text-[10px] font-medium tracking-[0.2em] text-[#E9D9B6] sm:text-xs">
        SOFTWARE • TECHNOLOGY • BUSINESS • INNOVATION
        <span className="mx-2 text-[#B99B66]">·</span>
        NUSA-DHIPA SOFTWARE MARKETPLACE.
      </div>

      <header className="sticky top-0 z-30 border-b border-[#E9E7DF] bg-[#FAFAF7]/95 backdrop-blur">
        <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            aria-label="NUSA-DHIPA Software Marketplace - Home"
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

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-[#59665F] lg:flex">
            <Link href="#marketplace" className="transition hover:text-[#A18450]">
              Marketplace
            </Link>
            <Link href="#categories" className="transition hover:text-[#A18450]">
              Categories
            </Link>
            <Link href="#marketplace" className="transition hover:text-[#A18450]">
              Business Needs
            </Link>
            <Link href="#about" className="transition hover:text-[#A18450]">
              About
            </Link>
            <Link href="https://www.nusadhipa.shop/" className="transition hover:text-[#A18450]">
              NUSA-DHIPA MEDIA
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-3 py-2 text-xs font-semibold text-[#315346] transition hover:text-[#A18450] sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-sm bg-[#174D3D] px-4 py-3 text-[11px] font-semibold tracking-wide text-white transition hover:bg-[#23644E]"
            >
              Get Started <span className="ml-2 text-[#D9C294]">↗</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-[#103F32] sm:min-h-[680px] lg:min-h-[740px]">
        <Image
          src="/images/nusa-dhipa-hero-cover.png"
          alt="NUSA-DHIPA digital marketplace ecosystem"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#082B22]/95 via-[#103F32]/80 to-[#103F32]/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#082B22]/45 via-transparent to-[#082B22]/20" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="max-w-2xl">
            <div className="mb-8 flex items-center gap-3">
              <span className="h-px w-10 bg-[#C7AC77]" />
              <span className="text-[10px] font-semibold tracking-[0.28em] text-[#DCC99F]">
                THE DIGITAL COMMERCE DESTINATION
              </span>
            </div>

            <h1 className="font-serif text-[48px] leading-[1.08] tracking-[-0.035em] text-[#FAF8F0] sm:text-6xl lg:text-[76px]">
              Technology
              <br />
              <span className="italic text-[#DCC99F]">that moves</span>
              <br />
              business forward.
            </h1>

            <p className="mt-8 max-w-lg text-[14px] leading-7 text-[#D5E0D9] sm:text-base">
              Discover software, digital products, and technology services
              designed to help businesses innovate, grow, and move forward.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="#marketplace"
                className="inline-flex items-center gap-5 bg-[#D8C49A] px-6 py-4 text-xs font-bold tracking-wide text-[#173D31] transition hover:bg-[#E9D8B5]"
              >
                EXPLORE MARKETPLACE <span className="text-lg">↗</span>
              </Link>
              <Link
                href="#vendors"
                className="inline-flex items-center border border-white/40 bg-[#103F32]/20 px-6 py-4 text-xs font-semibold tracking-wide text-white backdrop-blur-sm transition hover:border-[#D8C49A] hover:text-[#E8D5AC]"
              >
                BECOME A VENDOR
              </Link>
            </div>

            <div className="mt-14 flex items-center gap-4 border-t border-white/20 pt-6">
              <span className="text-[10px] tracking-[0.2em] text-[#D8C49A]">DISCOVER</span>
              <span className="h-px w-7 bg-white/40" />
              <span className="text-[10px] tracking-[0.2em] text-[#D8C49A]">LICENSE</span>
              <span className="h-px w-7 bg-white/40" />
              <span className="text-[10px] tracking-[0.2em] text-[#D8C49A]">INNOVATE</span>
            </div>
          </div>

          <div className="relative mt-14 hidden lg:block">
            <div className="absolute -inset-5 border border-[#D8C49A]/25" />
            <div className="relative border border-white/20 bg-[#0B3026]/75 p-8 shadow-2xl backdrop-blur-md">
              <p className="text-[9px] font-bold tracking-[0.28em] text-[#D8C49A]">
                DIGITAL TECHNOLOGY ECOSYSTEM
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="border border-white/15 bg-white/5 p-5">
                  <span className="text-2xl text-[#D8C49A]">✳</span>
                  <p className="mt-4 text-xs font-semibold tracking-wide text-white">AI & AUTOMATION</p>
                  <p className="mt-2 text-[10px] leading-5 text-[#C5D4CC]">Intelligence that accelerates work</p>
                </div>
                <div className="border border-white/15 bg-white/5 p-5">
                  <span className="text-2xl text-[#D8C49A]">⌘</span>
                  <p className="mt-4 text-xs font-semibold tracking-wide text-white">CLOUD</p>
                  <p className="mt-2 text-[10px] leading-5 text-[#C5D4CC]">Infrastructure built to scale</p>
                </div>
                <div className="border border-white/15 bg-white/5 p-5">
                  <span className="text-2xl text-[#D8C49A]">▦</span>
                  <p className="mt-4 text-xs font-semibold tracking-wide text-white">SOFTWARE</p>
                  <p className="mt-2 text-[10px] leading-5 text-[#C5D4CC]">Solutions for modern business</p>
                </div>
                <div className="border border-white/15 bg-white/5 p-5">
                  <span className="text-2xl text-[#D8C49A]">⌁</span>
                  <p className="mt-4 text-xs font-semibold tracking-wide text-white">INNOVATION</p>
                  <p className="mt-2 text-[10px] leading-5 text-[#C5D4CC]">Ideas transformed into impact</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/15 pt-5 text-[9px] font-semibold tracking-[0.16em] text-[#D8C49A]">
                <span>AI</span><span>•</span><span>CLOUD</span><span>•</span><span>SOFTWARE</span><span>•</span><span>BUSINESS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MarketplaceExplorer />

            <section id="categories" className="bg-[#F0F2EC] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#A18450]">
              EXPLORE BY CATEGORY
            </p>
            <h2 className="mt-4 font-serif text-4xl text-[#193F32] sm:text-5xl">
              Technology for every ambition.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#707A72]">
              Explore the technology disciplines shaping modern organizations
              and digital businesses.
            </p>
          </div>

          <div className="mt-12 grid gap-x-10 md:grid-cols-2">
            {categories.map((category) => (
              <Link
                key={category.number}
                href="#marketplace"
                className="group flex gap-6 border-b border-[#D9DED5] py-7 transition hover:border-[#A18450]"
              >
                <span className="pt-1 font-serif text-lg text-[#B39A6B]">
                  {category.number}
                </span>
                <div className="flex-1">
                  <h3 className="font-serif text-xl text-[#244438] transition group-hover:text-[#9A7945]">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-[#788079]">
                    {category.description}
                  </p>
                </div>
                <span className="pt-1 text-[#A18450] transition group-hover:translate-x-1">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="vendors" className="bg-[#174D3D] py-20">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#D8C49A]">
              FOR SOFTWARE CREATORS & PROVIDERS
            </p>
            <h2 className="mt-5 font-serif text-4xl leading-tight text-white sm:text-5xl">
              Bring your innovation to a wider market.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#D5E0D9]">
              Build your presence, showcase your solutions, and grow your
              digital business through the NUSA-DHIPA marketplace.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex shrink-0 items-center justify-center gap-6 bg-[#D8C49A] px-7 py-5 text-xs font-bold tracking-wide text-[#173D31] transition hover:bg-[#E9D8B5]"
          >
            BECOME A VENDOR <span className="text-lg">↗</span>
          </Link>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#A18450]">
              OUR PURPOSE
            </p>
            <h3 className="mt-3 font-serif text-2xl text-[#193F32]">
              Discover. License. Innovate.
            </h3>
          </div>
          <p className="text-sm leading-7 text-[#707A72] md:col-span-2">
            NUSA-DHIPA Software Marketplace connects software creators,
            independent technology providers, businesses, and customers
            through one open digital commerce experience. Discover solutions,
            compare capabilities, and connect with vendors in one marketplace.
          </p>
        </div>
      </section>

      <footer className="border-t border-[#E8E6DD] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-serif text-2xl font-semibold tracking-[0.08em] text-[#174D3D]">
              NUSA-DHIPA
            </p>
            <p className="mt-2 text-[9px] font-bold tracking-[0.22em] text-[#A18450]">
              SOFTWARE MARKETPLACE
            </p>
            <p className="mt-4 text-xs text-[#858C85]">
              Discover. License. Innovate.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-7 gap-y-3 text-xs text-[#69756D]">
            <Link href="#marketplace" className="hover:text-[#A18450]">
              Marketplace
            </Link>
            <Link href="#vendors" className="hover:text-[#A18450]">
              Vendors
            </Link>
            <Link href="#about" className="hover:text-[#A18450]">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#A18450]">
              Contact
            </Link>
            <Link href="https://www.nusadhipa.shop/" className="hover:text-[#A18450]">
              NUSA-DHIPA MEDIA
            </Link>
          </div>

          <p className="text-[10px] text-[#92978F]">
            © 2026 NUSA-DHIPA. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
