
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;
  currency?: string;
  imageUrl?: string | null;
  companyId?: string;
  company?: {
    id: string;
    name: string;
  };
}

function getImageUrl(imageUrl?: string | null) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http")) return imageUrl;

  return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

export default function ProductsSection() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [askingProduct, setAskingProduct] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch(`${API_URL}/products`, {
          credentials: "include",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not load products.");
        }

        const data = await response.json();

        const items: Product[] = Array.isArray(data)
          ? data
          : data.products ?? [];

        setProducts(items);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError("Unable to load products. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, []);

  // Group products by company
  const companyGroups = products.reduce<
    { companyId: string; companyName: string; products: Product[] }[]
  >((groups, product) => {
    const companyId = product.companyId ?? product.company?.id;

    if (!companyId) return groups;

    let group = groups.find((item) => item.companyId === companyId);

    if (!group) {
      group = {
        companyId,
        companyName: product.company?.name ?? "Company",
        products: [],
      };
      groups.push(group);
    }

    group.products.push(product);
    return groups;
  }, []);

  async function handleAsk(product: Product) {
    const companyId = product.companyId ?? product.company?.id;

    if (!companyId) {
      setError("Company information is missing for this product.");
      return;
    }

    try {
      setAskingProduct(product.id);
      setError("");

      const response = await fetch(`${API_URL}/chat/conversations`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyId,
          productId: product.id,
        }),
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Could not start a conversation.");
      }

      const conversation = await response.json();

      // Change this URL if your customer-facing chat uses another route.
      router.push(`/chat?conversationId=${conversation.id}`);
    } catch {
      setError("Unable to start a conversation. Please try again.");
    } finally {
      setAskingProduct(null);
    }
  }

  return (
    <section id="products" className="scroll-mt-24 py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">
            Discover company-made goods
          </p>
          <h2 className="mt-1 text-3xl font-semibold text-gray-900">
            Explore{" "}
            <span aria-hidden="true" className="text-forest-500">✧</span>{" "}
            <span className="font-serif text-4xl font-normal italic text-forest-700">
              Products
            </span>
          </h2>
        </div>
      </div>

      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-80 animate-pulse rounded-3xl bg-forest-50" />
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="rounded-3xl border border-dashed border-forest-200 bg-white/60 p-10 text-center">
          <h3 className="font-semibold text-gray-800">
            No products available yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Products will appear here when companies publish them.
          </p>
        </div>
      )}

      <div className="space-y-16">
        {companyGroups.map((group) => (
          <ProductRow
            key={group.companyId}
            title={group.companyName}
            subtitle={`${group.products.length} products`}
            onShowMore={() =>
              router.push(`/products?companyId=${group.companyId}`)
            }
          >
            {group.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                asking={askingProduct === product.id}
                onAsk={() => void handleAsk(product)}
              />
            ))}
          </ProductRow>
        ))}
      </div>
    </section>
  );
}

/** Horizontal, snap-scrolling row with previous/next arrows. */
function ProductRow({
  title,
  subtitle,
  onShowMore,
  children,
}: {
  title: string;
  subtitle: string;
  onShowMore: () => void;
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onShowMore}
            className="mr-2 text-sm font-medium text-forest-700 underline-offset-4 hover:underline"
          >
            More products →
          </button>
          <ArrowButton label={`Previous ${title} products`} onClick={() => scrollBy(-1)}>
            ←
          </ArrowButton>
          <ArrowButton label={`Next ${title} products`} onClick={() => scrollBy(1)}>
            →
          </ArrowButton>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </div>
  );
}

function ArrowButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-full border border-forest-200 bg-white text-forest-800 shadow-sm transition hover:bg-forest-700 hover:text-white"
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}

function ProductCard({
  product,
  asking,
  onAsk,
}: {
  product: Product;
  asking: boolean;
  onAsk: () => void;
}) {
  const imageUrl = getImageUrl(product.imageUrl);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-forest-100 transition hover:-translate-y-1 hover:shadow-lg sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-gray-100 to-gray-200">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="size-full object-cover transition duration-500 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex size-full items-center justify-center font-serif text-2xl italic text-gray-400">
            No image
          </div>
        )}

        {product.company?.name && (
          <span className="absolute left-3 top-3 max-w-[80%] truncate rounded-full border border-white/70 bg-white/70 px-3 py-1 font-serif text-xs italic text-gray-700 backdrop-blur">
            {product.company.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h4 className="text-sm font-medium text-gray-900">{product.name}</h4>

        <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">
          {product.description || "No description available."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <p className="text-sm font-semibold text-gray-900">
            {product.currency === "USD" || !product.currency ? "$" : `${product.currency} `}
            {Number(product.price).toFixed(2)}
          </p>

          <button
            type="button"
            onClick={onAsk}
            disabled={asking}
            className="inline-flex items-center gap-1 rounded-full bg-forest-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {asking ? "Starting..." : "+ Ask"}
          </button>
        </div>
      </div>
    </article>
  );
}
