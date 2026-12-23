import { ProductPage } from '../components/ProductPage'
import { ALL_PRODUCTS } from '../data'
import { mount } from '../mount'

mount(
  <ProductPage
    page="all-products"
    eyebrow="Full catalogue"
    title="All Products"
    lead="The Sri Lankan groceries you grew up with: rice, flours, spices, dry fish, tea, biscuits, snacks and instant foods from the brands you know. Order for your home or your shop, and mix anything into one sea or air shipment."
    items={ALL_PRODUCTS}
  />,
)
