import { headers } from 'next/headers'
import { UrgencyBar } from '@/components/UrgencyBar'
import { SocialProofTicker } from '@/components/SocialProofTicker'
import { Hero } from '@/components/Hero'
import { TrustSection } from '@/components/TrustSection'
import { HowItWorks } from '@/components/HowItWorks'
import { Testimonials } from '@/components/Testimonials'
import { FAQSection } from '@/components/FAQSection'
import { Footer } from '@/components/Footer'
import { AIChatWidget } from '@/components/AIChatWidget'
import { StickyCTA } from '@/components/StickyCTA'

const US_STATES = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA',
  'HI','ID','IL','IN','IA','KS','KY','LA','ME','MD',
  'MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC',
  'SD','TN','TX','UT','VT','VA','WA','WV','WI','WY',
])

// Read the geo region from the header Vercel already attaches to the request —
// no extra serverless invocation needed.
async function detectState(): Promise<string | null> {
  const region = (await headers()).get('x-vercel-ip-country-region')
  if (region && US_STATES.has(region.toUpperCase())) {
    return region.toUpperCase()
  }
  return null
}

export default async function Home() {
  const detectedState = await detectState()

  return (
    <>
      <UrgencyBar />
      <SocialProofTicker />
      <Hero detectedState={detectedState} />
      <TrustSection />
      <HowItWorks />
      <Testimonials />
      <FAQSection />
      <Footer />

      {/* Floating elements */}
      <AIChatWidget />
      <StickyCTA />
    </>
  )
}
