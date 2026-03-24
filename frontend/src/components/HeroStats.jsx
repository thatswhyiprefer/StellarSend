import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card"
import NumberTicker from "@/components/magicui/NumberTicker"
import AnimatedGradientText from "@/components/magicui/AnimatedGradientText"
import Marquee from "@/components/magicui/Marquee"

export default function HeroStats({ stats }) {
  return (
    <div className="py-12">
      <div className="text-center mb-10">
        <h2 className="text-4xl md:text-5xl font-serif text-slate-800 mb-4 tracking-tight">Send money home. Not fees.</h2>
        <AnimatedGradientText>Save up to 98% on transfer fees</AnimatedGradientText>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-10 px-4">
        <Card className="bg-[#FFFEF9] border border-amber-50 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider font-sans">Total Transferred</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-teal-700 font-mono">
              <NumberTicker value={stats.totalVolume} decimalPlaces={2} /> XLM
            </div>
            <p className="text-sm text-slate-400 mt-2 font-sans">Across {stats.totalTransfers} transfers</p>
          </CardContent>
        </Card>
        
        <Card className="bg-[#FFFEF9] border border-amber-50 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider font-sans">Platform Fee</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-teal-700 font-serif">0.1%</div>
            <p className="text-sm text-rose-400 mt-2 font-medium font-sans">vs industry avg 6.2%</p>
          </CardContent>
        </Card>

        <Card className="bg-[#FFFEF9] border border-amber-50 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider font-sans">Settlement Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-teal-700 font-serif">&lt; 5 sec</div>
            <p className="text-sm text-slate-400 mt-2 font-sans">vs 3–5 business days</p>
          </CardContent>
        </Card>
      </div>

      <div className="max-w-5xl mx-auto overflow-hidden rounded-xl border border-teal-50 bg-teal-50/30">
        <Marquee className="py-3 items-center" pauseOnHover>
          <span className="mx-8 flex items-center gap-2 text-sm text-teal-800 font-medium"><span className="text-lg">🇳🇬</span> Lagos received 50 XLM</span>
          <span className="mx-8 flex items-center gap-2 text-sm text-teal-800 font-medium"><span className="text-lg">🇵🇭</span> Manila received 120 XLM</span>
          <span className="mx-8 flex items-center gap-2 text-sm text-teal-800 font-medium"><span className="text-lg">🇮🇳</span> Mumbai received 200 XLM</span>
          <span className="mx-8 flex items-center gap-2 text-sm text-teal-800 font-medium"><span className="text-lg">🇲🇽</span> Mexico City received 75 XLM</span>
          <span className="mx-8 flex items-center gap-2 text-sm text-teal-800 font-medium"><span className="text-lg">🇧🇩</span> Dhaka received 90 XLM</span>
        </Marquee>
      </div>
    </div>
  )
}
