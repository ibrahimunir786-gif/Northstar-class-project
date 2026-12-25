import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  PackageX,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
} from '../data/northstarConfig';
import { formatCurrency, type SortOption } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface ShopSectionProps {
  products: Product[];
  selectedCategory: 'All' | ProductCategory;
  onCategoryChange: (category: 'All' | ProductCategory) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onClearFilters: () => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const ALL_CATEGORIES: Array<'All' | ProductCategory> = ['All', ...PRODUCT_CATEGORIES];

function StockBadge({ status }: { status: Product['stockStatus'] }) {
  if (status === 'In Stock') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md whitespace-nowrap">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
        In Stock
      </span>
    );
  }
  if (status === 'Low Stock') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
        Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
      <PackageX className="w-3.5 h-3.5" aria-hidden="true" />
      Out of Stock
    </span>
  );
}

export function ShopSection({
  products,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onClearFilters,
  onQuickView,
  onAddToCart,
}: ShopSectionProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAdd = (product: Product) => {
    onAddToCart(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1200);
  };

  return (
    <section id="shop" className="py-12 lg:py-16 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-medium text-[#0D9488] mb-1.5">Catalog</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2942]">
              Shop Surgical Products
            </h2>
          </div>
          <p aria-live="polite" className="text-sm text-slate-600 tabular-nums">
            Showing {products.length} {products.length === 1 ? 'item' : 'items'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </p>
        </div>

        {/* Category Filter Tabs & Search / Sort Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Product categories"
          >
            {ALL_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(category)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0F2942] text-white'
                      : 'bg-[#F8FAFC] text-slate-700 hover:bg-slate-200/70 hover:text-[#0F2942]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-slate-100">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by instrument name, category, material, or SKU..."
                aria-label="Filter catalog products"
                className="w-full pl-9 pr-9 py-2.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#0D9488] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0F2942] rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <label htmlFor="catalog-sort" className="text-sm text-slate-600 whitespace-nowrap">
                Sort by
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="py-2.5 pl-3 pr-8 text-sm font-medium bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] focus:bg-white focus:border-[#0D9488] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="in-stock">In Stock First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <Search className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-[#0F2942] mb-1">
              No matching products found
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Try a different keyword, clear your search, or browse all five categories.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const justAdded = recentlyAddedId === product.id;
              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.id}`}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300"
                >
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    aria-label={`Open preview of ${product.name}`}
                    className="w-full text-left cursor-pointer focus-visible:outline-offset-[-2px]"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.imageAlt}
                      position={product.imagePosition}
                      zoom={product.imageZoom}
                      className="aspect-[4/3] w-full border-b border-slate-100"
                    />
                  </button>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-xs text-slate-500 truncate">
                        <span>{product.category}</span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="font-mono">{product.sku}</span>
                      </p>
                      <StockBadge status={product.stockStatus} />
                    </div>

                    <h3 className="font-display text-lg font-semibold leading-snug text-[#0F2942] mb-2">
                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        className="text-left hover:text-[#0D9488] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                      {product.shortDescription}
                    </p>

                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-xl font-semibold text-[#0F2942] tabular-nums">
                          {formatCurrency(product.price)}
                        </span>
                        <span className="text-xs text-slate-500">
                          {product.unitLabel} · {product.condition}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onQuickView(product)}
                          aria-label={`Quick view ${product.name}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-[#0F2942] bg-[#F8FAFC] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          Quick View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          aria-label={
                            product.stockStatus === 'Out of Stock'
                              ? `Add ${product.name} for quote`
                              : `Add ${product.name} to cart`
                          }
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            justAdded
                              ? 'bg-[#0F2942] text-white'
                              : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                          }`}
                        >
                          {justAdded ? (
                            <>
                              <Check className="w-4 h-4" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                              {product.stockStatus === 'Out of Stock'
                                ? 'Add for Quote'
                                : 'Add to Cart'}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
