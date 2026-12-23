import { Audiences } from './components/Audiences'
import { Brands, Products } from './components/Catalog'
import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { Gateways } from './components/Gateways'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Quote } from './components/Quote'
import { Shipping } from './components/Shipping'
import { Trust } from './components/Trust'

function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Audiences />
        <Products />
        <Brands />
        {/* Hidden for now: the Crossline range uses AI-generated pack images. Restore when real photos are ready. */}
        {/* <Range /> */}
        <Gateways />
        <Shipping />
        <Trust />
        <Faq />
        <Quote />
      </main>
      <Footer />
    </>
  )
}

export default App
