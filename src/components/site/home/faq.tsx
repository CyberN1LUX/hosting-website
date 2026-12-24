import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FREE_RENEW_DAYS } from "@/lib/api";
import { SectionHead } from "../shell";

const FAQ = [
  { q: "What can I host?", a: "Discord bots, Telegram bots, small Python or Node.js web apps and APIs, and Minecraft servers on the larger plans." },
  { q: "Where does my bot token go?", a: "Into an environment variable on your server, for example DISCORD_TOKEN. Your code reads it at start, so the token never sits in your files or your repository." },
  { q: "How do I upload my code?", a: "Drop a ZIP in the dashboard or connect a GitHub repository. Dependencies are installed from package.json or requirements.txt before your start command runs." },
  { q: "What happens on the Free plan?", a: `A free server runs for ${FREE_RENEW_DAYS} days at a time. Press Renew in the dashboard to keep it going. That number is a placeholder until the plans are final.` },
  { q: "What if my bot crashes?", a: "The process is started again and the error stays visible in the console, so you can see why it stopped." },
  { q: "Is this live yet?", a: "This is a preview. Servers, status and prices shown here are sample data." },
];

export function Faq() {
  return (
    <section id="faq" className="cx-sec cx-in">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <SectionHead label="FAQ" title="Questions people ask first." />
        <Accordion type="single" collapsible className="cx-card bg-card px-6">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`} className="last:border-b-0">
              <AccordionTrigger className="py-5 text-base font-semibold hover:text-primary hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="text-soft">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
