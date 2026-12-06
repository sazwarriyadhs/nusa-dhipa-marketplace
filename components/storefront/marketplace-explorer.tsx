"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

const categories = [
  "All",
  "AI & Automation",
  "Emergency & Disaster Intelligence",
  "Enterprise Software",
  "Cloud & DevOps",
  "Agriculture & Marketplace",
];

const products = [
  {
    id: "digiai",
    name: "DigiAI",
    category: "AI & Automation",
    type: "AI CREATIVE PLATFORM",
    description:
      "An AI-powered creative platform that transforms text prompts into visual content, with image and video generation capabilities.",
    audience: "Creators, marketing teams, and businesses",
    image: "/images/products/digiai.jpg",
    price: "$1,500 – $4,500",
    repo: "https://github.com/sazwarriyadhs/DigiAI",
    scope:
      "Indicative project estimate. Final scope depends on generation workflows, model integrations, usage requirements, and deployment.",
  },
  {
    id: "ai-disaster-early-warning",
    name: "AI-Powered Disaster Early Warning System",
    category: "Emergency & Disaster Intelligence",
    type: "DISASTER INTELLIGENCE",
    description:
      "A disaster early-warning solution concept associated with the Bogor, Indonesia project. Detailed capabilities and implementation scope require technical validation.",
    audience: "Public institutions and emergency management organizations",
    image: "/images/products/ai-disaster-early-warning.jpg",
    price: "$4,500 – $15,000",
    repo: "https://github.com/sazwarriyadhs/hazard-alert-system",
    scope:
      "Indicative project estimate only. Data sources, warning workflows, integrations, geographic coverage, and operational requirements must be assessed.",
  },
  {
    id: "lasertrack-lite",
    name: "LaserTrack Lite",
    category: "Enterprise Software",
    type: "CONNECTED EQUIPMENT MANAGEMENT",
    description:
      "A connected medical-aesthetic equipment management platform supporting distributor, clinic, and technician workflows, device lifecycle visibility, maintenance, and AI-assisted reporting.",
    audience: "Aesthetic equipment distributors, clinics, and technicians",
    image: "/images/products/lasertrack-lite.jpg",
    price: "$3,000 – $9,000",
    repo: "https://github.com/sazwarriyadhs/lasertrack",
    scope:
      "Indicative project estimate. Final pricing depends on user roles, device records, operational workflows, integrations, and reporting requirements.",
  },
  {
    id: "aws-clarity",
    name: "AWS Clarity",
    category: "Cloud & DevOps",
    type: "CLOUD INFRASTRUCTURE INTELLIGENCE",
    description:
      "An AI-powered AWS management dashboard for infrastructure visibility, cloud cost monitoring, CI/CD oversight, and AI-assisted log analysis.",
    audience: "Cloud engineering teams and organizations using AWS",
    image: "/images/products/aws-clarity.jpg",
    price: "$2,000 – $7,500",
    repo: "https://github.com/sazwarriyadhs/awsclarity",
    scope:
      "Indicative project estimate. AWS account scope, monitoring coverage, cloud usage, integrations, and deployment requirements affect the final quotation.",
  },
  {
    id: "agribid",
    name: "AgriBid",
    category: "Agriculture & Marketplace",
    type: "DIGITAL AGRICULTURE MARKETPLACE",
    description:
      "A digital agriculture trading and auction platform connecting producers with buyers and exporters, with role-based workflows and capabilities for pricing, payments, and shipment tracking.",
    audience: "Agricultural producers, buyers, and exporters",
    image: "/images/products/agribid.jpg",
    price: "$4,500 – $15,000",
    repo: "https://github.com/sazwarriyadhs/agribid",
    scope:
      "Indicative project estimate. Marketplace roles, auction workflows, payment providers, logistics integrations, and deployment scale determine final pricing.",
  },
  {
    id: "visionask",
    name: "VisionAsk",
    category: "AI & Automation",
    type: "AI DOCUMENT ASSISTANT",
    description:
      "An AI document assistant designed to help users upload documents and images, extract information, and ask questions about their content.",
    audience: "Businesses, professionals, and document-heavy teams",
    image: "/images/products/visionask.jpg",
    price: "$1,500 – $5,500",
    repo: "https://github.com/sazwarriyadhs/visionask",
    scope:
      "Indicative project estimate. Document volume, OCR requirements, AI model usage, storage, access controls, and integrations affect final pricing.",
  },
];

type Product = (typeof products)[number];

export default function MarketplaceExplorer() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [copyStatus, setCopyStatus] = useState("");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;

      const searchableText = [
        product.name,
        product.category,
        product.type,
        product.description,
        product.audience,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        (!normalizedQuery || searchableText.includes(normalizedQuery))
      );
    });
  }, [query, activeCategory]);

  async function copyQuoteRequest(product: Product) {
    const request = [
      "NUSA-DHIPA SOFTWARE MARKETPLACE",
      "REQUEST FOR QUOTATION",
      "",
      "Product: " + product.name,
      "Category: " + product.category,
      "Indicative estimate: " + product.price + " USD",
      "Pricing status: Indicative — Subject to Requirements",
      "",
      "Please provide further information about the project scope,",
      "implementation requirements, licensing, deployment, and final quotation.",
      "",
      "Product repository: " + product.repo,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(request);
      setCopyStatus("Quote request copied successfully.");
    } catch {
      setCopyStatus("Clipboard access is unavailable in this browser.");
    }
  }

  return (
    <section
      id="marketplace"
      className="scroll-mt-24 bg-[#FAFAF7] px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#A18450]">
              THE NUSA-DHIPA MARKETPLACE
            </p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-[#193F32] sm:text-5xl">
              Discover your next solution.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#707A72]">
              Discover software products and technology services from
              NUSA-DHIPA and independent vendors. Explore solutions, compare
              capabilities, and connect with providers for a project-specific quotation.
            </p>
          </div>

          <span className="w-fit border border-[#D8C49A] px-4 py-2 text-[9px] font-bold tracking-[0.18em] text-[#8B7046]">
            MULTI-VENDOR MARKETPLACE
          </span>
        </div>

        <div className="mt-10 border border-[#E7E5DB] bg-white p-3 sm:flex sm:items-center sm:gap-3 sm:p-4">
          <label htmlFor="marketplace-search" className="sr-only">
            Search marketplace listings
          </label>
          <div className="flex flex-1 items-center gap-3 px-3">
            <span aria-hidden="true" className="text-xl text-[#A18450]">
              ⌕
            </span>
            <input
              id="marketplace-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search software, solutions, or categories..."
              className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#244438] outline-none placeholder:text-[#9A9F98]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-xs font-semibold text-[#8B7046] hover:text-[#174D3D]"
              >
                CLEAR
              </button>
            )}
          </div>
          <div className="border-t border-[#EAE8E0] px-3 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <span className="text-[9px] font-bold tracking-[0.16em] text-[#8B7046]">
              {filteredProducts.length} PRODUCTS
            </span>
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-4 text-[9px] font-bold tracking-[0.2em] text-[#8A938B]">
            BROWSE CATEGORIES
          </p>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`border px-4 py-3 text-[10px] font-semibold transition ${
                    isActive
                      ? "border-[#174D3D] bg-[#174D3D] text-white"
                      : "border-[#E2E3DA] bg-white text-[#59665F] hover:border-[#B9A477] hover:text-[#174D3D]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between gap-4">
          <div>
            <p className="text-[9px] font-bold tracking-[0.2em] text-[#A18450]">
              NUSA-DHIPA SOFTWARE PORTFOLIO
            </p>
            <h3 className="mt-2 font-serif text-3xl text-[#193F32]">
              Explore our solutions
            </h3>
          </div>
          <p className="hidden text-xs text-[#858C85] sm:block">
            Select a product to explore details and pricing
          </p>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden border border-[#E7E5DB] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#C4AD7C] hover:shadow-[0_18px_45px_rgba(25,63,50,0.08)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCopyStatus("");
                    setSelectedProduct(product);
                  }}
                  aria-label={"View details for " + product.name}
                  className="relative block aspect-[16/9] w-full overflow-hidden bg-[#E9EDE7] text-left"
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 border border-white/50 bg-[#102D23]/80 px-3 py-2 text-[8px] font-bold tracking-[0.16em] text-white backdrop-blur-sm">
                    INITIAL PORTFOLIO
                  </span>
                </button>

                <div className="p-6">
                  <p className="text-[9px] font-bold tracking-[0.16em] text-[#A18450]">
                    {product.type}
                  </p>
                  <h4 className="mt-3 font-serif text-2xl text-[#193F32]">
                    {product.name}
                  </h4>
                  <p className="mt-3 min-h-[96px] text-xs leading-6 text-[#788079]">
                    {product.description}
                  </p>

                  <div className="mt-5 border-t border-[#EEECE5] pt-4">
                    <p className="text-[8px] font-bold tracking-[0.15em] text-[#8A938B]">
                      INDICATIVE PROJECT ESTIMATE
                    </p>
                    <p className="mt-1 font-serif text-2xl text-[#193F32]">
                      {product.price}
                    </p>
                    <p className="mt-1 text-[9px] text-[#8B7046]">
                      USD · Subject to Requirements
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="text-[9px] font-semibold text-[#788079]">
                      {product.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCopyStatus("");
                        setSelectedProduct(product);
                      }}
                      className="shrink-0 text-[9px] font-bold tracking-[0.12em] text-[#8B7046] transition hover:text-[#174D3D]"
                    >
                      VIEW DETAILS ↗
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-7 border border-dashed border-[#D9DED5] bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl text-[#193F32]">
              No matching products
            </p>
            <p className="mt-3 text-sm text-[#788079]">
              Try another search term or choose a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("All");
              }}
              className="mt-6 bg-[#174D3D] px-6 py-3 text-[10px] font-bold tracking-wide text-white hover:bg-[#23644E]"
            >
              RESET FILTERS
            </button>
          </div>
        )}

        <div className="mt-10 border border-[#D8C49A] bg-[#F4F0E6] p-5 sm:p-6">
          <p className="text-[9px] font-bold tracking-[0.18em] text-[#8B7046]">
            IMPORTANT PRICING INFORMATION
          </p>
          <p className="mt-2 text-xs leading-6 text-[#695A3D]">
            All prices are indicative project estimates in USD, not fixed
            prices, subscription fees, or formal quotations. Estimates may
            fluctuate according to project scope, users, modules, integrations,
            infrastructure, customization, deployment, support, and applicable
            taxes. Final pricing is subject to requirements assessment and a
            formal quotation.
          </p>
        </div>

        <div className="mt-16 grid gap-8 border-t border-[#E5E4DA] pt-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-[9px] font-bold tracking-[0.2em] text-[#A18450]">
              MARKETPLACE NETWORK
            </p>
            <h3 className="mt-3 font-serif text-3xl text-[#193F32]">
              Built for creators and businesses.
            </h3>
            <p className="mt-3 max-w-lg text-sm leading-7 text-[#707A72]">
              The marketplace is designed for independent software creators,
              technology companies, and service providers to build storefronts
              and offer solutions after registration, verification, and approval.
            </p>
          </div>
          <div className="border border-[#E7E5DB] bg-white p-6 sm:p-8">
            <p className="text-[9px] font-bold tracking-[0.18em] text-[#A18450]">
              FOR SOFTWARE CREATORS & PROVIDERS
            </p>
            <p className="mt-3 font-serif text-2xl text-[#193F32]">
              Ready to join the network?
            </p>
            <p className="mt-2 text-xs leading-6 text-[#788079]">
              Start your vendor registration to prepare your software
              storefront.
            </p>
            <a
              href="/register"
              className="mt-6 inline-flex bg-[#174D3D] px-6 py-4 text-[10px] font-bold tracking-wide text-white transition hover:bg-[#23644E]"
            >
              BECOME A VENDOR ↗
            </a>
          </div>
        </div>
      </div>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#071C15]/75 p-5 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedProduct(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-dialog-title"
            className="my-auto w-full max-w-2xl border border-[#D8C49A]/50 bg-[#FAFAF7] p-7 shadow-2xl sm:p-10"
          >
            <div className="flex items-start justify-between gap-5">
              <p className="text-[9px] font-bold tracking-[0.2em] text-[#A18450]">
                NUSA-DHIPA PRODUCT DETAILS
              </p>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close product details"
                className="text-2xl leading-none text-[#59665F] hover:text-[#174D3D]"
              >
                ×
              </button>
            </div>

            <div className="relative mt-6 aspect-[16/9] overflow-hidden bg-[#E9EDE7]">
              <Image
                src={selectedProduct.image}
                alt={selectedProduct.name}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-cover"
              />
            </div>

            <h3
              id="product-dialog-title"
              className="mt-6 font-serif text-3xl text-[#193F32]"
            >
              {selectedProduct.name}
            </h3>
            <p className="mt-2 text-[9px] font-bold tracking-[0.16em] text-[#A18450]">
              {selectedProduct.type}
            </p>
            <p className="mt-5 text-sm leading-7 text-[#707A72]">
              {selectedProduct.description}
            </p>

            <div className="mt-7 grid gap-5 border-y border-[#E5E4DA] py-5 sm:grid-cols-2">
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] text-[#8A938B]">
                  CATEGORY
                </p>
                <p className="mt-2 text-sm text-[#244438]">
                  {selectedProduct.category}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] text-[#8A938B]">
                  INTENDED AUDIENCE
                </p>
                <p className="mt-2 text-sm text-[#244438]">
                  {selectedProduct.audience}
                </p>
              </div>
            </div>

            <div className="mt-6 border border-[#D8C49A] bg-[#F4F0E6] p-5">
              <p className="text-[9px] font-bold tracking-[0.15em] text-[#8B7046]">
                INDICATIVE PROJECT ESTIMATE · USD
              </p>
              <p className="mt-2 font-serif text-3xl text-[#193F32]">
                {selectedProduct.price}
              </p>
              <p className="mt-3 text-xs leading-6 text-[#695A3D]">
                {selectedProduct.scope}
              </p>
              <p className="mt-3 text-[9px] font-bold tracking-wide text-[#8B7046]">
                INDICATIVE · SUBJECT TO REQUIREMENTS · NOT A FINAL QUOTATION
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => copyQuoteRequest(selectedProduct)}
                className="flex-1 bg-[#174D3D] px-5 py-4 text-[10px] font-bold tracking-wide text-white transition hover:bg-[#23644E]"
              >
                REQUEST A QUOTE
              </button>
              <a
                href={selectedProduct.repo}
                target="_blank"
                rel="noreferrer"
                className="flex-1 border border-[#C4AD7C] px-5 py-4 text-center text-[10px] font-bold tracking-wide text-[#765F37] transition hover:bg-[#F4F0E6]"
              >
                VIEW GITHUB REPOSITORY ↗
              </a>
            </div>

            {copyStatus && (
              <p role="status" className="mt-3 text-xs text-[#174D3D]">
                {copyStatus}
              </p>
            )}

            <p className="mt-5 text-[10px] leading-5 text-[#858C85]">
              Request a Quote prepares and copies a project inquiry summary.
              It does not submit an order or send an email.
            </p>
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="mt-5 w-full border border-[#E2E3DA] px-6 py-3 text-[10px] font-bold tracking-wide text-[#59665F] hover:border-[#B9A477] hover:text-[#174D3D]"
            >
              CLOSE DETAILS
            </button>
          </section>
        </div>
      )}
    </section>
  );
}
