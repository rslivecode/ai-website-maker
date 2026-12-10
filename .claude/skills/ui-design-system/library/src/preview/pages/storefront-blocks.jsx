import { BlockFrame, StateTabs } from '../kit.jsx'
import * as S from '../../blocks/store.jsx'
import { Band, SectionHeader } from '../../blocks/common.jsx'

const F = ({ children }) => <BlockFrame>{children}</BlockFrame>
const mk = (id, title, description, node, keywords) => ({ id, title, description, keywords, render: () => node })

export const sections = [
  mk('store-header', 'Store Header', 'Promo strip, search, cart badge and category nav. Collapses to a drawer on mobile.', <F><div className="min-h-[24rem]"><S.StoreHeader /></div></F>),
  mk('store-hero', 'Store Hero / Banner', 'Primary campaign banner with two secondary tiles.', <><F><S.StoreHero /></F><F><S.ServiceStrip /></F></>, 'banner campaign'),
  mk('categories', 'Product Categories', 'Round category tiles.', <F><S.ProductCategories /></F>),
  mk('featured', 'Featured Products', 'Product cards with wishlist and add-to-cart.', <F><S.FeaturedProducts /></F>),
  { id: 'grid', title: 'Product Grid & Filters', description: 'Live filtering, sorting and pagination. Filters move into a drawer on mobile.', keywords: 'catalog list', render: () => <StateTabs states={['ready', 'loading']}>{(s) => <F><S.ProductGrid state={s} /></F>}</StateTabs> },
  mk('filters', 'Product Filters', 'Standalone filter panel.', <F><div className="max-w-xs p-6"><FiltersDemo /></div></F>),
  mk('details', 'Product Details', 'Gallery, variants, quantity, add to cart and accordion.', <F><S.ProductDetails /></F>, 'pdp'),
  mk('gallery', 'Product Gallery', 'Thumbnail switcher with fade transition.', <F><div className="mx-auto max-w-md p-6"><S.ProductGallery /></div></F>),
  mk('cart', 'Shopping Cart', 'Quantity steppers, removal, promo code (try SAVE10) and live totals.', <F><S.ShoppingCart /></F>),
  mk('checkout', 'Checkout', 'Three-step checkout with validation and confirmation.', <F><S.Checkout /></F>, 'payment'),
  mk('order-summary', 'Order Summary', 'Totals, discount, shipping and tax.', <F><div className="max-w-sm bg-slate-50 p-6"><S.OrderSummary items={S.seedCart} discount={12} cta={<button type="button" className="mt-5 h-11 w-full rounded-md bg-brand-600 text-sm font-medium text-white">Checkout</button>} note="Secure checkout" /></div></F>),
  mk('reviews', 'Customer Reviews', 'Rating breakdown and verified reviews.', <F><S.StoreReviews /></F>),
  mk('related', 'Related Products', 'Cross-sell grid.', <F><S.RelatedProducts /></F>),
  mk('store-footer', 'Store Footer', 'Links, contact, newsletter and payment methods.', <F><S.StoreFooter /></F>),
]

import { useState } from 'react'
function FiltersDemo() {
  const [f, setF] = useState({ cats: ['Footwear'], price: 200, rating: 4, sale: false })
  return <S.ProductFilters value={f} onChange={setF} onClear={() => setF({ cats: [], price: 300, rating: 0, sale: false })} />
}
