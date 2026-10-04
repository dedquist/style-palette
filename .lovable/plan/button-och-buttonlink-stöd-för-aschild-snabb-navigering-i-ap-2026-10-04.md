# Button och ButtonLink: stöd för `asChild` (snabb navigering i appar)

## Mål
Låt projekt lägga sin egen länk (t.ex. routerns `Link`) inuti Button eller ButtonLink, så att knappen behåller exakt samma utseende men sidan byter utan full omladdning.

```text
<ButtonLink asChild variant="outline"><Link to="/projects">All projects</Link></ButtonLink>
<Button asChild><Link to="/new">New project</Link></Button>
```

## Ändringar
1. **Button** – ny prop `asChild` (standard av). När den är på renderas barnet i stället för `<button>`, med samma stil, fokusring och rörelse.
   - Avvikelse från uppladdade filen: `loading`-snurran kan inte läggas in bredvid barnet i asChild-läge (det får bara finnas ett barn). I asChild-läge sätts i stället `aria-busy` och `aria-disabled` plus `pointer-events-none opacity-40`, och `disabled` skickas inte vidare till länkar (ogiltigt attribut på `<a>`).
2. **ButtonLink** – ny prop `asChild` (standard av), annars oförändrad vanlig `<a>`.
3. **Showcase** – nya exempel under "Button link" och "Button" som visar asChild med appens egen router-länk.
4. **Dokumentation** – uppdatera beskrivningar, exempel och antimönster i katalogen samt `.lovable/system.md` ("använd asChild med projektets routerlänk för intern navigering, vanlig href för externa länkar").
5. **Test** – kort test: asChild renderar barnet med knappens klasser och vidarebefordrar ref.

## Tekniskt
- `@radix-ui/react-slot` finns redan installerad (används av andra komponenter) – ingen ny paketinstallation; kontrollera att den står med exakt version i `dependencies`.
- Barrel `src/index.ts` behöver inga nya exporter (bara nya props).
- Verifiera i förhandsvisningen att klick på asChild-exemplet navigerar utan omladdning.
- Ny version måste släppas för att andra projekt ska få ändringen.
