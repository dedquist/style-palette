import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Box, Layers3, Palette, Type } from 'lucide-react';
import { Button } from '../design-system/components/button';
import { ButtonLink } from '../design-system/components/button-link';
import { Badge } from '../design-system/components/badge';
import { Card } from '../design-system/components/card';
import { Input } from '../design-system/components/input';
import { ShowcaseLayout } from '../showcase/layout';
import { palettes } from '../showcase/palettes';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Refined Modern Tech — gemensam design för alla dina appar' },
      { name: 'description', content: 'Ett designsystem som ger alla dina Lovable-appar samma typsnitt, former och komponenter — med elva färgteman att välja mellan.' },
      { property: 'og:title', content: 'Refined Modern Tech — gemensam design för alla dina appar' },
      { property: 'og:description', content: 'Samma stabila grund i varje app, med valfritt färgtema. Koppla det till ett nytt projekt med ett klick.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: Index,
});

const steps = [
  { title: 'Koppla designsystemet', text: 'Öppna projektmenyn uppe till vänster i Lovable och välj "Use this design system" — eller koppla det till en befintlig app under projektinställningarna.' },
  { title: 'Använd färdiga delar', text: 'Knappar, formulär, tabeller, menyer och dialoger finns redan. Be Lovable bygga sidan så används de automatiskt.' },
  { title: 'Välj färgtema', text: 'Varje app kan få sin egen färg — välj bland elva färgteman utan att formen ändras.' },
];

const foundations = [
  { icon: Palette, title: 'Färger', text: 'Färgroller som gör det enkelt att byta tema, med kontrastkontroll för alla teman.', to: '/colors' as const },
  { icon: Type, title: 'Typografi', text: 'Outfit för rubriker och Figtree för text, i en tydlig hierarki.', to: '/typography' as const },
  { icon: Box, title: 'Komponenter', text: 'Över 25 färdiga delar att bygga riktiga sidor med.', to: '/components' as const },
];

function Index() {
  return (
    <ShowcaseLayout>
      <section className="grid items-end gap-12 border-b border-border pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pb-24">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase text-primary"><span className="size-1.5 rounded-full bg-primary" /> Designsystem för Lovable</p>
          <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[1.08] text-foreground sm:text-6xl lg:text-7xl">Samma design i alla dina appar. <span className="text-primary">Egen färg i varje.</span></h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">Refined Modern Tech ger varje projekt samma typsnitt, former och komponenter — så du slipper bygga om knappar och formulär från början. Välj bland elva färgteman.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <ButtonLink asChild size="lg"><Link to="/components">Utforska komponenterna <ArrowRight className="size-4" /></Link></ButtonLink>
            <Link to="/colors" className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Se färgteman</Link>
          </div>
        </div>
        <div className="relative lg:pl-6">
          <div className="absolute -top-5 left-6 text-xs font-semibold uppercase text-muted-foreground">Exempel / Projektöversikt</div>
          <Card size="lg" className="mt-4">
            <div className="flex items-center justify-between border-b border-border pb-4 sm:pb-5">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-md bg-accent text-accent-foreground"><Layers3 className="size-5" /></div>
                <div><div className="font-display font-semibold">Nordljus Studio</div><p className="text-xs text-muted-foreground">Översikt</p></div>
              </div>
              <Badge variant="accent">Aktiv</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 py-4 sm:py-6">
              <div><p className="text-xs text-muted-foreground">Projekt</p><p className="mt-1 font-display text-3xl font-semibold">24</p></div>
              <div><p className="text-xs text-muted-foreground">Teammedlemmar</p><p className="mt-1 font-display text-3xl font-semibold">8</p></div>
            </div>
            <label htmlFor="overview-search" className="mb-2 block text-xs font-medium">Hitta ett projekt</label>
            <Input id="overview-search" placeholder="Sök…" />
            <div className="mt-4 flex justify-end sm:mt-5"><Button size="sm">Nytt projekt <ArrowRight className="size-3.5" /></Button></div>
          </Card>
          <p className="mt-3 text-right text-xs text-muted-foreground">Exempeldata — samma delar i varje färgtema.</p>
        </div>
      </section>

      <section className="border-b border-border py-14 md:py-20" aria-labelledby="start-heading">
        <p className="text-xs font-semibold uppercase text-primary">Kom igång</p>
        <h2 id="start-heading" className="mt-3 font-display text-3xl font-semibold">Från nytt projekt till färdig design på en minut.</h2>
        <ol className="mt-9 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-border bg-card p-4 sm:p-6">
              <span className="flex size-8 items-center justify-center rounded-md bg-primary font-display text-sm font-semibold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-4 font-display text-lg font-semibold sm:mt-5">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="palette-heading">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase text-primary">Färgteman</p><h2 id="palette-heading" className="mt-3 font-display text-3xl font-semibold">Ett system, elva uttryck.</h2></div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">Byt tema i menyn högst upp och se hur allt följer med utan att tappa sin karaktär.</p>
        </div>
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {palettes.map(p => (
            <div key={p.id} data-palette={p.id} className="bg-card p-4 sm:p-6">
              <div className="mb-5 flex gap-1.5 sm:mb-8"><span className="size-8 rounded-sm" style={{ background: `var(--palette-${p.id})` }} /><span className="size-8 rounded-sm bg-accent" /><span className="size-8 rounded-sm border border-border bg-background" /></div>
              <h3 className="font-display text-lg font-semibold">{p.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Grunder" className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
        {foundations.map(item => (
          <Link key={item.title} to={item.to} className="motion-content group bg-card p-5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-7">
            <item.icon className="size-5 text-primary" />
            <h3 className="mt-5 font-display text-xl font-semibold sm:mt-8">{item.title}</h3>
            <div className="mt-2 flex items-end justify-between gap-4"><p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{item.text}</p><ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-motion-fast ease-motion-standard group-hover:translate-x-1" /></div>
          </Link>
        ))}
      </section>

      <section className="mt-16 rounded-lg border border-border bg-card p-5 text-center sm:p-8 md:p-12">
        <h2 className="font-display text-3xl font-semibold">Redo att ge nästa app samma känsla?</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Gå igenom komponenterna och se hur de fungerar — sedan kopplar du designsystemet till ditt projekt med ett klick.</p>
        <div className="mt-7 flex justify-center"><ButtonLink asChild size="lg"><Link to="/components">Utforska komponenterna <ArrowRight className="size-4" /></Link></ButtonLink></div>
      </section>
    </ShowcaseLayout>
  );
}
