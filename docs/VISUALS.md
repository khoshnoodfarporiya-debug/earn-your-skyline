# Visuals — image prompts for an image model

Claude can't generate images. This file is written so that ChatGPT (or any
image model) can make the missing artwork, and so that any coding AI can wire
the results into the game afterwards.

The game already has about 300 images. **The job here is to fill real gaps in
the same style, not to restyle the game.** Every image below has a specific
place on a specific screen.

---

## How to use this file (for the person running ChatGPT)

1. **Start a new ChatGPT chat for each batch.**
2. **Upload the reference images** listed for that batch. They are PNGs in
   this project, under `art-source/visuals/…`. Say: *"Match the look of these
   images exactly: lighting, colour, realism and mood."*
3. **Paste the [house style](#the-house-style) block once** at the start of the
   chat.
4. **Send one prompt at a time.** Ask for a **landscape 1536×1024** image.
5. **Check the result against the [rejection checklist](#rejection-checklist).**
   Regenerate anything that fails it. Text artefacts are the most common
   failure.
6. **Download the PNG, rename it exactly** as the prompt says, and save it
   to the folder shown. Don't crop or resize it.
7. **Tell the coding AI it's there.** The steps for wiring it in are in
   [For the coding AI](#for-the-coding-ai-after-the-images-land).

If you change an image later, save the new one as `-v2` instead of `-v1`, and
keep the old file.

---

## The house style

Paste this block first in every ChatGPT chat:

> **House style for every image in this chat.** Photorealistic, cinematic
> editorial photography, as if shot on a 35mm full-frame camera with a 35–50mm
> lens. Low-key lighting: deep navy and charcoal shadows. Warm tungsten
> practical light (desk lamps, pendant lights, a lit doorway) against cool
> blue ambient or window light. Muted, slightly desaturated colour with warm
> amber highlights. Moderate depth of field. Real, worn, lived-in materials.
> People are absorbed in what they are doing: seen from behind, in profile or
> three-quarter, never posing for or looking into the camera, and never the
> sharpest thing in the frame unless the prompt says so. The cast is
> naturally diverse in age and ethnicity. Documentary mood: quiet, serious,
> slightly late in the day.
>
> **Never include:** any readable text, letters, numbers, signage, logos,
> watermarks, brand marks, captions, or user-interface text on screens or
> paper. Paper and screens show only blurred, illegible marks. No real or
> recognisable people. No famous landmarks. No glossy stock-photo look, no HDR,
> no oversaturation, no cartoon or 3D-render look.
>
> **Composition for every image:** landscape 1536×1024. The game crops these
> to a wide strip, keeping roughly the middle half of the height. Keep the
> subject and everything important inside the central horizontal band. Let
> the bottom quarter be darker and visually quiet, because the game lays a
> gradient and text over it.

### Why these rules exist

- **No text.** Image models garble lettering, and the game always shows
  numbers and words in real HTML on top of the picture. A baked-in price or
  name would be wrong the moment the game changed.
- **The central band.** Scene banners show a 3:1 strip and event cards show a
  21:9 strip, both taken from the middle of a 3:2 image. Anything at the top
  or bottom edge gets cut off.
- **The dark bottom.** The game places its caption and a gradient there.

### Rejection checklist

Regenerate the image if any of these is true:
- any letters, numbers or logo-like shapes, even garbled ones
- a face staring into the camera, or one that looks like a celebrity
- the main subject sits in the top or bottom quarter of the frame
- it is noticeably brighter, more colourful or glossier than the reference images
- hands, fingers or objects are visibly malformed
- it looks like a 3D render, an illustration or a stock photo

---

## Batch 1: Victory screens (highest priority)

**The problem:** when you win a run, every career shows the Physician's
hospital picture (`milestone-hospital-victory`). A Politician or a Chef who
wins sees a hospital. Each career needs its own.

**Where it shows:** the top of the end screen, cropped to a 21:9 strip with
a full dark gradient. The words "Milestone reached" and the run's title sit
over the **bottom-left**. Keep that area calm and darker.

**Mood:** earned, quiet triumph. The top of the trade, late in the day. No
confetti, no fists in the air, no champagne spray.

**Upload as references:** `art-source/visuals/careers/career-politician.png`,
`art-source/visuals/careers/chef-dinner-service-v1.png`,
`art-source/visuals/milestones/milestone-first-million-v1.png`.

**Save to:** `art-source/visuals/milestones/`

The Physician keeps the existing hospital picture, so there are six new
images.

### 1.1 `milestone-victory-chef-v1.png`
> A celebrated destination restaurant at the end of a fully booked night. Wide
> shot from the back of a softly lit dining room toward an open kitchen. The
> last guests linger over candlelit tables. In the kitchen, a head chef in a
> dark apron stands still for a moment at the pass, hands resting on the
> steel, with the brigade cleaning down behind them. Warm amber light from the
> kitchen, cool blue from tall windows onto a city at night. A sense of mastery
> and calm after the storm. Landscape 1536×1024, subject in the central band,
> darker quiet lower-left. No text anywhere.

### 1.2 `milestone-victory-solicitor-v1.png`
> The senior partner's office of a respected law firm, late evening. A
> solicitor in a well-cut dark suit stands at a tall window, seen from behind
> and slightly to the side, looking out over a rain-washed city at dusk. Behind
> them: a long table with neatly closed case files tied with ribbon, a desk
> lamp still on, shelves of bound law reports with no readable spines.
> The feeling of a long career of cases won. Warm lamp light against cool
> window light. Landscape 1536×1024, subject in the central band, darker quiet
> lower-left. No text anywhere.

### 1.3 `milestone-victory-founder-v1.png`
> A bright, spacious company headquarters after hours. A wide open-plan floor
> with many empty desks and monitors glowing with soft abstract shapes (no
> readable interface). The founder, in a casual jacket, stands alone at the
> far end by floor-to-ceiling windows overlooking a city at blue hour, seen
> from behind. A few remaining team members chat quietly in the middle
> distance. It once fitted in one room; now it fills a floor. Cool blue light
> with warm pools from pendant lamps. Landscape 1536×1024, subject in the
> central band, darker quiet lower-left. No text, no logos on walls or screens.

### 1.4 `milestone-victory-politician-v1.png`
> A grand, old government building at night: a long, high-ceilinged corridor
> with stone floors and tall arched windows. A minister in a dark suit walks
> away from the camera down the corridor, carrying a battered dark leather
> document box, flanked at a distance by two aides. Pools of warm light from
> wall lamps, cool blue moonlight through the windows. Dignified, slightly
> lonely, earned. Landscape 1536×1024, subject in the central band, darker
> quiet lower-left. No flags with readable symbols, no text, no real building.

### 1.5 `milestone-victory-architect-v1.png`
> A striking, finished civic building at dusk, clearly the work of one
> architect: bold, elegant concrete and glass massing, warmly lit from within,
> people arriving across a wide plaza. In the foreground, slightly off-centre,
> the architect stands with their back to the camera, a rolled set of drawings
> under one arm, looking up at the building. Deep blue sky, warm interior
> glow, wet paving reflecting the light. Landscape 1536×1024, building and
> architect in the central band, darker quiet lower-left. No signage or
> lettering on the building.

### 1.6 `milestone-victory-engineer-v1.png`
> A large, clean, modern engineering works at the end of a shift. A long
> assembly hall with a finished precision machine on a test stand in the
> centre, lit by a warm overhead work light. Rows of further units recede into
> the cool blue gloom behind. The engineer, in a work jacket with safety
> glasses pushed up, stands beside the machine with one hand resting on it,
> seen in three-quarter view from behind. A sense of a product line that
> works and is trusted. Landscape 1536×1024, subject in the central band,
> darker quiet lower-left. No brand names, no warning labels with text.

---

## Batch 2: Screens with no picture

Two career screens have a banner slot but no image. They currently render
without one.

**Where it shows:** a banner across the top of the screen, cropped to a 3:1
strip from the middle of the image.

**Upload as references:** the other pictures for the same career, e.g.
`art-source/visuals/careers/politician-polling-v1.png` and
`politician-office-v1.png` for the Politician, and
`art-source/visuals/careers/founder-runway-v1.png` and `founder-team-v1.png`
for the Founder.

**Save to:** `art-source/visuals/careers/`

### 2.1 `politician-postbag-v1.png`: the Politician's "Postbag" screen
> A cramped constituency office on a weekday evening. A long trestle table
> covered with opened envelopes, handwritten letters and case folders (all
> illegible). A politician in shirtsleeves sits listening to an older
> constituent across the table. In the background, two volunteers at a second
> table stuff leaflets into envelopes and a third makes a phone call. A
> corkboard of blurred notes on the wall, a kettle and mugs on a filing
> cabinet. Warm desk-lamp light, cool streetlight through a rain-streaked
> shopfront window. Community, patience, unglamorous work. Landscape
> 1536×1024, subject in the central band. No readable text on anything.

### 2.2 `founder-product-v1.png`: the Founder's "Product" screen
> A small start-up team gathered around one large monitor in a converted
> warehouse office at night, looking at an abstract, glowing product dashboard
> made of soft coloured shapes and curves (no readable text or numbers). One
> person points at the screen; another types on a laptop; a third leans back
> with a takeaway coffee. A whiteboard behind them is covered in blurred
> diagrams. Exposed brick, a string of warm bulbs, cool blue light from the
> screens. The feeling of a product being shaped by what users do. Landscape
> 1536×1024, subject in the central band. No logos, no readable screens.

---

## Batch 3: Events for the four newer careers

When an event happens, the game shows a dialog. The Physician's events and
the Chef's critic have a picture in that dialog; the 16 events of the four
newer careers have none.

**Where it shows:** the top of the event dialog, cropped to a 21:9 strip,
with a short category label (in real HTML) over the bottom-left.

**Upload as references:** for the Founder, `founder-raising-v1.png`; for the
Politician, `politician-electorate-v1.png`; for the Architect,
`architect-studio-v1.png`; for the Engineer, `engineer-bench-v1.png`. All
are in `art-source/visuals/careers/`.

**Save to:** `art-source/visuals/events/`

The *category* column is the label the game will show over the image. It is
for the coding AI and isn't part of the prompt.

### Founder

| File | Event | Category |
| --- | --- | --- |
| `event-founder-acquihire-v1.png` | Somebody wants to buy the team | Acquisition |
| `event-founder-cloudbill-v1.png` | The infrastructure bill | Infrastructure |
| `event-founder-enterprise-v1.png` | One customer wants something built | Customers |
| `event-founder-bridge-v1.png` | A bridge, on their terms | Funding |

> **event-founder-acquihire:** A glass-walled meeting room in a large,
> polished tech company. Two well-dressed executives sit relaxed on one side of
> the table; across from them a small start-up team of four sits close
> together, uncertain, glancing at one another. A single sheet of paper (no
> readable text) lies in the middle of the table. Cool corporate light, city
> at dusk beyond the glass. Landscape 1536×1024, subject in the central band.
> No text, no logos.

> **event-founder-cloudbill:** Late at night in a small start-up office, a
> founder sits alone at a desk, face lit from below by a laptop showing an
> abstract bar chart that spikes sharply upward (no readable numbers). Behind
> them, through a glass wall, a narrow server cabinet glows with blinking
> blue status lights. Cold blue light, one warm desk lamp, an untouched dinner
> in a takeaway box. Landscape 1536×1024, subject in the central band. No text.

> **event-founder-enterprise:** A formal boardroom in a large corporate
> headquarters. A row of procurement managers in suits sit along one side of a
> long table with thick bound requirement documents (illegible) stacked in
> front of them. At the far end, two young founders in casual clothes present
> from a laptop, small in the big room. Cool daylight from tall windows,
> polished wood, a sense of scale and pressure. Landscape 1536×1024, subject in
> the central band. No text, no logos.

> **event-founder-bridge:** A quiet, expensive private members' club lounge in
> the evening. An older investor in a tailored jacket leans back in a leather
> armchair, relaxed, holding a glass. Opposite, a tired young founder sits on
> the edge of their chair with a laptop bag at their feet. A low table between
> them with a single folded document (illegible). Warm amber lamps, dark wood,
> an imbalance of power. Landscape 1536×1024, subject in the central band. No text.

### Politician

| File | Event | Category |
| --- | --- | --- |
| `event-pol-whip-v1.png` | The party wants your vote | The party |
| `event-pol-crisis-v1.png` | The water came in on Grange Road | The ward |
| `event-pol-donor-v1.png` | An offer of help | Money |
| `event-pol-defection-v1.png` | Somebody wants to come over | The party |

> **event-pol-whip:** A narrow, wood-panelled corridor in an old
> parliamentary building. A stern party whip in a dark suit stands close to a
> younger politician, speaking quietly, one hand raised as if making a point.
> The younger politician holds a folder against their chest. Other members
> pass at a distance, out of focus. Warm wall-lamp light, deep shadows,
> pressure and discretion. Landscape 1536×1024, subjects in the central band.
> No text, no flags.

> **event-pol-crisis:** Early morning on a flooded residential street of
> terraced houses. Brown floodwater up to the doorsteps, sandbags, residents
> carrying belongings out to the pavement, a council van with its lights on in
> the distance. A politician in wellington boots and a rain jacket stands
> knee-deep, listening to a distraught resident. Grey, cold dawn light,
> reflections in the water. Landscape 1536×1024, subjects in the central band.
> No readable text on vans or signs.

> **event-pol-donor:** A smart restaurant table for two at lunchtime, by a
> window. A confident property developer in an expensive open-collar shirt
> slides an envelope (blank, no text) across the white tablecloth toward a
> politician, who hasn't touched it. Through the window: a fenced empty
> building site. Warm interior light, cool daylight outside, an uneasy calm.
> Landscape 1536×1024, subjects in the central band. No text.

> **event-pol-defection:** The back room of a local pub after closing. Two
> politicians, one older and weathered, one younger, sit at a corner table
> with two half-finished drinks, talking quietly. The older one has a cardboard
> box of files (illegible) and a coat on the bench beside them. Warm, low
> light, dark wood, an air of a secret deal. Landscape 1536×1024, subjects in
> the central band. No text, no pub signage.

### Architect

| File | Event | Category |
| --- | --- | --- |
| `event-arch-value-v1.png` | The contractor has priced an alternative | Cost |
| `event-arch-planning-v1.png` | Refused | Planning |
| `event-arch-publication-v1.png` | A magazine wants to publish it | Press |
| `event-arch-spouse-v1.png` | The client's partner has seen the drawings | Client |

> **event-arch-value:** A building-site cabin office. On the table, two
> cladding samples side by side: one beautiful, textured and expensive-looking;
> one flat, cheap and plastic-looking. A contractor in a hi-vis vest taps the
> cheaper one; an architect in a dark coat stares at it, unconvinced. Rolled
> drawings and hard hats on the table. Grey daylight through a small window,
> one warm strip light. Landscape 1536×1024, subjects in the central band. No
> text, no logos on vests.

> **event-arch-planning:** A dim council planning office corridor. An
> architect sits alone on a bench, holding a single letter (illegible) loosely
> in one hand, an architectural model of a bold building on the seat beside
> them. Long fluorescent-lit corridor stretching away, closed office doors.
> Muted, cold, disappointed. Landscape 1536×1024, subject in the central band.
> No readable text, no signage.

> **event-arch-publication:** A photographer with a professional camera on a
> tripod shoots the interior of a beautiful modern house at golden hour: long
> concrete and timber living space, light streaming across the floor. An
> architect stands just out of the shot, watching anxiously, with a laptop open
> on a stool. Warm, flattering light, a moment of pride. Landscape 1536×1024,
> subjects in the central band. No text.

> **event-arch-spouse:** An evening kitchen in a family home. A large set of
> architectural plans is unrolled across the kitchen table, held down by mugs
> and a fruit bowl. A client's partner, who wasn't at the meetings, leans over
> the plans with a pen, frowning and pointing at the staircase. The client
> stands behind with arms folded, caught in between. Warm domestic pendant
> light, darkness outside the window. Landscape 1536×1024, subjects in the
> central band. No readable text on the plans.

### Engineer

| File | Event | Category |
| --- | --- | --- |
| `event-eng-odd-v1.png` | Something odd from a customer | Quality |
| `event-eng-cheaper-v1.png` | A cheaper component | Supply chain |
| `event-eng-standard-v1.png` | The standard has been revised | Regulation |
| `event-eng-rush-v1.png` | A large order, if it ships in a fortnight | Orders |

> **event-eng-odd:** Close and focused: an engineer at a workbench examines a
> worn, discoloured metal mechanical part under a magnifying lamp, turning it
> in gloved fingers. Beside it, a new identical part for comparison and a
> phone face-down. Workshop softly out of focus behind. A single warm
> work-lamp, everything else in cool shadow. Suspicion and concentration.
> Landscape 1536×1024, subject in the central band. No text.

> **event-eng-cheaper:** On a steel workbench, two precision ball bearings sit
> side by side on a cloth. One is in a premium-looking box, the other in a
> plain bag. Neither shows any text. An engineer leans in with a digital
> caliper measuring the cheaper one, a supplier's sales rep visible behind,
> slightly out of focus. Cool workshop light, one warm lamp. Doubt.
> Landscape 1536×1024, subject in the central band. No text or labels.

> **event-eng-standard:** A small engineering office at night. An engineer
> sits at a desk with a thick bound technical standard open (illegible pages),
> a printed technical drawing beside it covered in red pen circles, and a
> half-built prototype on the shelf behind. Head in one hand, pen in the other.
> Desk lamp pool of warm light, the rest in blue shadow. Landscape 1536×1024,
> subject in the central band. No readable text.

> **event-eng-rush:** A loading dock at a busy workshop, early morning. A
> lorry backed up to the dock, empty pallets, a forklift waiting. A small team
> of engineers and workers stand around a single crate, looking at the empty
> trailer and then at each other. Cold dawn light, warm light from inside the
> workshop, breath visible in the air. Urgency and doubt. Landscape 1536×1024,
> subjects in the central band. No text on the lorry or crates.

---

## Batch 4: Life (homes, love, fame) — testers: "not much visuals"

Added 30 Nov 2026 for the Life tab and Life part two (see
`COMMUNICATION.md`, "a Life tab in every career" and "life, part two").
These show above the matching message in the phone, and in the Life shop.

**Upload as references:** `art-source/visuals/purchases/homes/` (any of the
homes) and two of the lifestyle pictures, e.g.
`art-source/visuals/purchases/lifestyle/lifestyle-holiday-home.png`.

**Save to:** `art-source/visuals/life/` (new folder). Landscape 1536×1024,
subject in the central band, no readable text, no recognisable real people.

### 4.1 `home-first-flat-v1.png`: "A flat of your own" (the shop)
> A small one-bedroom city flat at dusk, seen from the doorway: a sofa with a
> folded blanket, a narrow kitchen counter with two mugs, a window onto
> lit-up flats across the street, a few unopened moving boxes. Warm lamp
> light against the blue evening outside. Modest, new, and clearly someone's
> first place of their own.

### 4.2 `life-setup-drinks-v1.png`: your friend sets you up
> A busy neighbourhood wine bar in the evening, seen over the shoulder of
> one person waiting at a small table with two glasses. The door is opening
> and a second figure, out of focus, steps in. Warm amber light, rain on the
> window, a sense of nerves and possibility.

### 4.3 `life-moving-in-v1.png`: moving in together
> Two people carrying a large potted plant up the last steps into a flat
> full of half-unpacked boxes, seen from inside the doorway. Late afternoon
> sun across wooden floors. Faces turned away or in soft focus.

### 4.4 `life-wedding-v1.png`: the wedding
> A long table under strings of warm bulbs in a courtyard at night after a
> small wedding: glasses raised, a cake half-eaten, guests laughing out of
> focus. The couple seen from behind, at the head of the table. Joyful but
> unshowy; nobody's face clear.

### 4.5 `life-invitation-gala-v1.png`: an invitation from someone famous
> The entrance of a glamorous evening event: a red-carpeted step, a bank of
> photographers' flashes as soft bokeh, a guest in evening wear seen from
> behind about to go in. City lights beyond. No logos, no readable signs,
> no recognisable person.

### 4.6 `life-holiday-v1.png`: a week away
> A small terrace above a quiet Mediterranean sea in the early evening: two
> chairs, a phone face-down on the table, a book, a glass of wine. Nobody
> in frame. The feeling of switching off.

### 4.7 `life-party-v1.png`: a party at your place
> A large modern living room opening onto a garden at night, full of guests
> talking and laughing in soft focus, warm light from inside, a pool
> glowing blue outside. The host seen from behind in the doorway.

### 4.8 `life-burglary-v1.png`: a break-in at home
> A front door left ajar at night, the hallway beyond dark, a drawer pulled
> open and a lamp knocked over, a police car's blue light reflected faintly
> on the wall. Unsettling but not violent; nobody in frame.

**For the coding AI:** add the files to `CAREER_ART_FILES` in
`scripts/build-purchase-art.ts` (group `life`), run `npm run build:art`,
then: `first_flat` in `PURCHASE_ART` (`lib/ui/purchaseArt.ts`), and a picture
above a life message in `components/phone/MessagesApp.tsx` keyed by the
note's key in `lib/game/lifeEvents.ts` (`setup…` → 4.2, `movein` → 4.3,
`propose` → 4.4, `invite…` → 4.5, `holiday…` → 4.6, `party…` → 4.7,
`burglary…` → 4.8).

## Batch 5: Faces for Life

Square 1024×1024 head-and-shoulders portraits in the same photographic style
as `art-source/visuals/characters/` (upload two of those as references).
Invented people; no likeness to anyone real.

- `partner-{name}-v1.png` for each of the ten partner names in
  `lib/game/lifeEvents.ts` (`PARTNER_NAMES`): Alex, Noor, Jamie, Elena, Kofi,
  Mira, Luca, Sasha, Ren, Camille. Late twenties to thirties, warm, natural
  light, everyday clothes.
- `celebrity-{name}-v1.png` for the eight invented famous people in
  `CELEBRITIES`: Marlowe Vance (film director, fifties), Ines Okafor
  (singer, thirties), Teo Lindqvist (tennis champion, late twenties),
  Celeste Arno (novelist, sixties), Dario Benedetti (fashion designer,
  forties), Hana Mori (architect, forties), Rafe Calloway (actor, thirties),
  Yara Haddad (tech founder, thirties). Polished, editorial, a hint of their
  world in the background.

**For the coding AI:** add them under `public/visuals/characters/` the way
the Physician's cast portraits are, and map the names in
`components/ui/Avatar.tsx` (it already shows a portrait when one is
registered for a handle; life messages use the handles `life-partner` and
`life-world-<name>`).

## Batches 6–10: the Physician and the Chef (the two open careers)

Added 30 Nov 2026 after the testers said the game "misses being alive" and
"a lot of images are missing". These are every picture the two open careers
show today without one, in the order players meet them. **Do Batch 7 and
Batch 8 first:** the Chef is the career new players are told to start with.

**For every batch:** paste the [house style](#the-house-style) first,
landscape 1536×1024 unless the batch says square, no readable text, no logos,
no recognisable real people. Save into the folder each batch names.

### Batch 6: Physician events (`art-source/visuals/events/`)

**Upload as references:** `event-regulatory-inspection.png` and two of
`art-source/visuals/careers/` Physician scenes.

| File | The picture |
|---|---|
| `event-registrar-struggling-v1.png` | A young doctor at a ward desk at night, head in hands over a stack of notes, a senior colleague's hand on the desk beside them. |
| `event-registrar-passed-v1.png` | The same young doctor in a corridor, holding a certificate envelope, a quiet smile; a senior consultant walking past, nodding. |
| `event-registrar-fallout-v1.png` | An empty registrar's locker with the name tag removed, a coat still on the hook. Cool morning light. |
| `event-coding-audit-v1.png` | A practice office after hours: an auditor's laptop open beside towers of patient files with coloured tabs, two coffee cups. |
| `event-audit-clean-v1.png` | The same office in the morning, files neatly stacked and closed, sunlight on the desk, a closed laptop. |
| `event-insurer-clawback-v1.png` | A formal letter (blurred) on a desk beside a calculator and a cold coffee, a doctor's hand flat on the page. |
| `event-investor-meeting-v1.png` | A glass meeting room: a sharply dressed investor with a tablet of charts facing a doctor in scrubs across a long table. |
| `event-investor-numbers-v1.png` | Close on a printed spreadsheet with highlighted rows (illegible), a pen circling one line, the investor's watch in frame. |
| `event-chair-invitation-v1.png` | A wood-panelled committee room before a meeting: empty chairs around a long table, name cards (blank), water glasses. |
| `event-chair-appointed-v1.png` | A doctor shaking hands with an older professor in a university corridor, a portrait gallery of past chairs on the wall behind. |
| `event-chair-lost-v1.png` | A doctor alone in a car park at dusk, phone in hand, looking up at a lit university building. |
| `event-chair-rematch-v1.png` | Two doctors of the same age talking quietly by a hospital window, one handing the other a folder. |
| `event-burnout-wall-v1.png` | A doctor sitting on the floor of a supply room, back against the shelves, white coat still on, eyes closed. |
| `event-consultant-approach-v1.png` | A senior consultant leaning in a doorway of a small clinic office, arms folded, smiling, as if offering something. |
| `event-flu-surge-v1.png` | A packed waiting room in winter: coats, scarves, tissues, a queue at the desk, rain on the windows. |

### Batch 7: Chef events (`art-source/visuals/events/`)

**Upload as references:** `art-source/visuals/careers/chef-dinner-service-v1.png`
and `chef-larder-fresh-v1.png`.

| File | The picture |
|---|---|
| `event-chef-supplier-cash-v1.png` | A supplier at the kitchen back door at dawn, crates on a trolley, holding out an invoice; the chef in whites, arms folded. |
| `event-chef-walkout-v1.png` | A sous chef's jacket hung over the pass mid-service, tickets still on the rail, the line busy and out of focus behind. |
| `event-chef-glut-v1.png` | A covered market stall overflowing with beautiful produce at half-light, hand-written price boards (illegible) slashed. |
| `event-chef-shortage-v1.png` | An empty walk-in shelf with one lonely crate, a chef staring at it with a phone to their ear. |
| `event-chef-breakdown-v1.png` | A commercial oven with its door open and a technician's toolbag on the floor, smoke curling, a chef in the background. |
| `event-chef-big-booking-v1.png` | A dining room laid as one long table for a hundred, napkins folded, before anybody arrives. Evening light. |
| `event-chef-illness-v1.png` | A cook at home on a sofa under a blanket, phone in hand, chef's whites hanging on the door behind. |
| `event-chef-inspection-v1.png` | A health inspector with a clipboard and torch checking under a steel prep bench while the chef watches. |
| `event-chef-festival-v1.png` | A street food festival at dusk: rows of lit stalls, crowds, smoke from grills, the chef's own stall in the foreground. |
| `event-chef-seasonal-v1.png` | First asparagus or wild mushrooms in a wooden box on a steel bench, morning light, a chef's hands lifting one. |
| `event-chef-influencer-v1.png` | A diner photographing a plate with a ring light at a table, other diners glancing over, the kitchen visible behind. |
| `event-chef-celebrity-v1.png` | A reserved corner table set with extra care, a "reserved" card (blank), the maître d' adjusting a glass. |
| `event-chef-power-cut-v1.png` | A dark kitchen lit by head torches and candles, a generator cable running through the back door. |
| `event-chef-allergy-v1.png` | A worried server at the pass holding a returned plate, the chef reading an allergy card (illegible) under the heat lamp. |
| `event-chef-rival-promo-v1.png` | A rival bistro across the street with a bright sale board (illegible) and a queue, seen from the chef's own window. |
| `event-chef-private-dinner-v1.png` | Candlelit private dining room, one long table mid-service, servers carrying plates in a line. |

### Batch 8: Chef dishes (`art-source/visuals/dishes/`) — square 1024×1024

Overhead or 45° plated food on a dark stone or wood table, warm side light,
one plate per image, no hands, no text. These show on the Menu screen.

`dish-soup-v1.png` (soup of the day, rustic bowl) ·
`dish-bread-v1.png` (house bread and butter) ·
`dish-roast-chicken-v1.png` (roast chicken, root vegetables) ·
`dish-tomato-salad-v1.png` (tomato salad, herbs) ·
`dish-pasta-v1.png` (hand-rolled pasta, butter and herbs) ·
`dish-fish-meuniere-v1.png` (white fish meunière) ·
`dish-steak-v1.png` (dry-aged rib, jus) ·
`dish-shellfish-plate-v1.png` (shellfish, cream and cider) ·
`dish-lamb-spring-v1.png` (spring lamb, first greens) ·
`dish-chocolate-tart-v1.png` (chocolate tart, cream) ·
`dish-truffle-pasta-v1.png` (truffle pasta) ·
`dish-tasting-course-v1.png` (one small precise tasting-menu plate) ·
`dish-langoustine-v1.png` (langoustines, grilled) ·
`dish-aged-rib-v1.png` (aged beef, bone marrow butter) ·
`dish-souffle-v1.png` (a risen soufflé) ·
`dish-caviar-v1.png` (caviar service, mother-of-pearl spoon) ·
`dish-counter-course-v1.png` (a plate being finished at a chef's counter).

### Batch 9: Chef kitchen and people (`art-source/visuals/careers/`)

Kitchen equipment, one per image, in a real working kitchen:
`chef-equip-range-v1.png` (six-burner range, pans going) ·
`chef-equip-prep-station-v1.png` ·
`chef-equip-dishwasher-v1.png` (pass-through dishwasher, steam) ·
`chef-equip-cold-room-v1.png` (walk-in cold room, crates) ·
`chef-equip-deck-oven-v1.png` (bread coming out) ·
`chef-equip-blast-chiller-v1.png` ·
`chef-equip-pastry-section-v1.png` (marble, mixer) ·
`chef-equip-wine-store-v1.png` (racks of bottles) ·
`chef-equip-counter-v1.png` (eight stools facing the pass) ·
`chef-equip-porcelain-v1.png` (hand-thrown plates, stemware) ·
`chef-equip-private-room-v1.png` (a small private dining room).

The brigade, one person each, square 1024×1024 portraits in whites at their
station: `chef-staff-commis-v1.png`, `chef-staff-partie-v1.png`,
`chef-staff-sous-v1.png`, `chef-staff-front-v1.png`,
`chef-staff-pastry-v1.png`, `chef-staff-porter-v1.png`,
`chef-staff-sommelier-v1.png`, `chef-staff-manager-v1.png`.

The suppliers, one scene each: `chef-supplier-market-v1.png` (the covered
market), `chef-supplier-wholesale-v1.png` (pallets in a warehouse),
`chef-supplier-farm-v1.png` (a farm gate at dawn),
`chef-supplier-dayboat-v1.png` (a small boat landing fish),
`chef-supplier-premium-v1.png` (a refrigerated van with a discreet livery,
no logo), `chef-supplier-emergency-v1.png` (a cash-and-carry at night).

### Batch 10: Chef faces (`art-source/visuals/characters/cast/`) — square

The five critics in `lib/game/careers/critics.ts` and the Chef's old mentor,
invented people, editorial portraits: `chef-critic-arnaud-v1.png`
(Pascale Arnaud, fifties, sharp), `chef-critic-gallo-v1.png` (Ines Gallo,
thirties), `chef-critic-rowntree-v1.png` (Tom Rowntree, sixties, tweed),
`chef-critic-halasz-v1.png` (Margit Halász, forties),
`chef-critic-fenn-v1.png` (Ola Fenn, thirties, food writer),
`chef-renard-v1.png` (Chef Renard, seventies, retired chef, kind eyes).

**For the coding AI:** register each file in `scripts/build-purchase-art.ts`
and run `npm run build:art`; events go in `EVENT_VISUALS`
(`lib/ui/visuals.ts`) keyed by the event id in the tables above (the ids are
in `lib/game/careers/doctor.ts` and `chefEvents.ts`); dishes and equipment
in `PURCHASE_ART` / the Menu screen; portraits in `components/ui/Avatar.tsx`.

## Later batches (not written yet)

These are real gaps, but each needs scoping before prompts are written. Ask
the coding AI to look into them first:

- **Portraits for the newer careers' casts.** Only the Physician's characters
  have faces (`art-source/visuals/characters/`). Other careers' contacts show
  initials. The names are in `lib/game/phone/packs.ts` and the career cast files (e.g. `lib/game/careers/lawyerCast.ts`).
  Portraits are square and need a tighter facial style than the scenes.
- **Event art for the Chef and the Solicitor.** The Chef has 13 events and only
  the critic has a picture.
- **A city picture for the other careers' start screens.** The 14 city images
  all show a hospital, and only the Physician's network screen uses them.

---

## For the coding AI, after the images land

Do this on a branch, and read [`COMMUNICATION.md`](COMMUNICATION.md) first.

1. **Register the masters with the build script.** Add each new filename to
   `CAREER_ART_FILES` in `scripts/build-purchase-art.ts`. That script only
   converts files it lists. Run `npm run build:art`. It writes 720px and 1200px
   WebPs into `public/visuals/<group>/` and records their sizes in
   `lib/ui/purchaseArt.generated.ts`.
2. **Wire each batch in:**
   - **Batch 1 (victory):** `components/Outcome.tsx` uses the single
     `MILESTONE_VISUAL` for every career. Replace it with a per-career lookup
     (keyed by career id: `doctor`, `chef`, `lawyer`, `founder`, `politician`,
     `architect`, `engineer`). The Physician keeps
     `milestone-hospital-victory`. Use the `@2x` file, since the frame is
     672px wide.
   - **Batch 2 (screens):** add `constituents: scene("careers",
     "politician-postbag", …)` and `product: scene("careers",
     "founder-product", …)` to `CAREER_SCREEN_ART` in
     `lib/ui/careerSceneArt.ts`. The keys are the screen ids in
     `lib/ui/navigation.ts`.
   - **Batch 3 (events):** add one entry per event to `EVENT_VISUALS` in
     `lib/ui/visuals.ts`, keyed by the event id (`founder_acquihire`,
     `pol_crisis` and so on), with the category from the tables above.
     Decorative images get `alt: ""`. Set `focus` so the subject survives the
     21:9 crop.
3. **Look at every image in the game** at 375px and desktop width. Check
   that the crop keeps the subject and that the overlaid text stays readable.
4. **Run the gates:** `npm run typecheck`, `npm run lint`, `npm run check`,
   `npm run build`, and the browser tests.
5. **Log it** in `COMMUNICATION.md`.
