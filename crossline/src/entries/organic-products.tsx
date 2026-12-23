import { ProductPage } from '../components/ProductPage'
import { ORGANIC_PRODUCTS } from '../data'
import { mount } from '../mount'

mount(
  <ProductPage
    page="organic-products"
    eyebrow="Naturally grown in Sri Lanka"
    title="Organic Products"
    lead="Grown the traditional way: fed with cow dung, compost and other natural fertilisers, with no chemical fertilisers or pesticides, then harvested and packed in Sri Lanka for your home or your shop."
    highlights={['Cow dung & natural compost', 'No chemical fertilisers', 'No artificial pesticides']}
    items={ORGANIC_PRODUCTS}
    badge="Organic"
    heroClassName="bg-organic"
  />,
)
