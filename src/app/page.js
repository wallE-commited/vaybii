import Hero from "@/components/Hero";
import PairTicker from "@/components/PairTicker";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Security from "@/components/Security";
import RiskNotice from "@/components/RiskNotice";
import FAQ from "@/components/FAQ";
import ClosingCTA from "@/components/ClosingCTA";
import GetStarted from "@/components/GetStarted";

export default function Home() {
  return (
    <>
      <Hero />
      <GetStarted />
      <PairTicker />
      <Features />
      <HowItWorks />
      <Security />
      <div id="risk-notice">
        <RiskNotice />
      </div>
      <FAQ />
      <ClosingCTA />
    </>
  );
}