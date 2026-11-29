# Ads, a no-ads upgrade, and AI characters: a step-by-step guide

Written 29 Nov 2026 by Claude (Claude Code) for the owner, who asked how to
put ads in the game to make money, how a "remove ads" subscription could
work, and how to make the AI characters work. Nothing in this guide is built
yet. Steps marked **(owner)** need you: they involve signing up, payments or
legal agreements, which only you can do. Steps marked **(Claude)** are code
that Claude can write once you say go.

---

## 0. One thing to know first

Today every account and save lives **only in the player's browser**
(`localStorage`). That is fine for a free game, but it means:

- the game cannot know who has paid, because a player could edit their own
  browser storage and give themselves "paid";
- a purchase would be lost if the player clears Safari or changes phone.

So **ads can come first** (they need no accounts), but **a paid "remove ads"
upgrade needs real accounts on a server first** (section 2, step 1).

---

## 1. Ads

### Which ad network

The game is a website that can be installed (a web app), not an App Store
app. For HTML5 web games, Google offers **H5 Games Ads** (the "Ad Placement
API" inside **Google AdSense**). It is built for games: it shows full-screen
ads at natural breaks and **rewarded ads** (the player chooses to watch one
for a reward). If the game is later wrapped as a real iPhone/Android app
(for example with Capacitor), the equivalent is **Google AdMob**.

Check Google's current pages before signing up: programmes, eligibility and
rules change, and the site must be approved.

### Where ads should go (and where they must not)

Ads that interrupt a decision make players quit. The plan Claude recommends:

| Placement | When | Rule |
|---|---|---|
| **Rewarded ad** (player's choice) | A button such as "Watch an ad: recover 5 burnout" or "Watch an ad: see next week's news early" | At most once a week, always optional, the reward small enough not to break the balance (Claude re-runs `scripts/balance.ts` before shipping) |
| **Break ad** (full screen) | After the week review closes, at most every 4th week | Never in the first 3 weeks, never during the tutorial, never on top of a decision |
| **Banners** | Nowhere | The phone screens are tight; a banner makes the game look cheap and covers the Commit bar |

Rewarded ads are usually the best earner in games and the least hated,
because the player chooses them.

### Rules you must follow

- **Consent:** in the UK and EU, Google requires a consent banner from a
  Google-certified consent platform before showing personalised ads.
- **Children:** if children may play, ads must be non-personalised and you
  must follow child-privacy law (COPPA in the US). Decide the age you are
  aiming at; Claude can add an age question to the front door.
- **Privacy policy and `ads.txt`:** AdSense needs a privacy policy page and
  an `ads.txt` file on the site. Claude can write both files; you approve the
  policy text.

### Steps

1. **(owner)** Decide whether the game uses a custom domain (recommended
   before ads: an approved domain is tied to your AdSense account).
2. **(owner)** Apply for Google AdSense, then for H5 Games Ads on that site.
   Approval can take days or weeks.
3. **(Claude)** Add `ads.txt`, a privacy policy page and a consent banner.
4. **(Claude)** Add one small `lib/ads.ts` module: "show a break ad", "offer
   a rewarded ad", with rules for when (week count, tutorial, frequency) and a
   switch that turns all ads off (for the paid upgrade, and for tests).
5. **(Claude)** Add the rewarded-ad buttons and the break after the review,
   then check the balance and the phone layout.
6. **(owner)** Turn it on, then watch AdSense for a few weeks before adding
   more placements.

---

## 2. "Remove ads" and a subscription

### What to sell

Two simple options; you can offer both:

- **Remove ads**, a one-off purchase (for example £2.99–£4.99). Players like
  it because it is paid once.
- **Skyline Plus**, a monthly subscription: no ads **plus** extras, such as
  AI conversations (section 3), extra cosmetic homes and cars, and a second
  save slot. A subscription only sells if it gives something new every month.

### Steps

1. **(Claude, with your go-ahead)** Real accounts on a server. The code is
   already shaped for it (`AccountStore` in `components/AccountGate.tsx`,
   "local now, Neon later"). This needs a database (for example Neon on
   Vercel) and a sign-in method (email link, or Sign in with Apple/Google).
   Saves can then move between devices without the "Move my progress" code.
2. **(owner)** Open a **Stripe** account and agree its terms. Claude cannot
   open accounts or enter bank details for you.
3. **(Claude)** Stripe Checkout for the purchase, and a Stripe **webhook** on
   the server that records "this account has no ads / has Plus" in the
   database. The game asks the server, never the browser, whether the player
   has paid.
4. **(Claude)** "Restore purchase" after signing in on a new phone, and a
   "Manage subscription" link (Stripe's customer portal).
5. **(owner)** Taxes and terms: Stripe can collect VAT; you need terms of
   sale and a refund policy.

**Apple's rule:** a website (what the game is today) may use Stripe. If the
game is ever put in the App Store as an app, Apple requires its own in-app
purchase for digital items like "remove ads".

---

## 3. AI characters that talk like people

### The idea in one line

**The game decides what happens; the AI only writes the words.** The game's
own rules decide that a relationship goes up or down, that a celebrity agrees
to meet, or that a recruiter has three nurses on offer. The AI then writes
that moment in the character's voice, remembering the last few messages.
This keeps the game fair and testable, and the AI can never hand out money
or break the balance.

### Where to start

One character first: the **recruitment agency** in Messages (agreed earlier
as the next step after the compact shop). It is a closed, safe job: it offers
the candidates the game chose, in a friendly voice. Then a partner, then
invented celebrities. **Never real celebrities:** real names and faces risk
legal trouble and app-store rejection.

### Steps

1. **(owner)** Create an account at the Anthropic Console, create an API key,
   and **set a monthly spending limit** there. That limit is the final safety
   net on cost.
2. **(owner)** In Vercel, add the key as an environment variable named
   `ANTHROPIC_API_KEY` (Production and Preview). **Never paste it into the
   code:** the repository is public, and a leaked key can be used by anyone.
3. **(Claude)** A server route, `app/api/talk/route.ts`, using Anthropic's
   official TypeScript SDK (`@anthropic-ai/sdk`). The phone sends: which
   character, what the game decided ("offer these 3 candidates"), and the
   last few messages. The server builds the prompt, calls Claude, and returns
   one short message. The key stays on the server.
4. **(Claude)** A **fixed system prompt** per character: who they are, how
   they talk, what they must never do, and the rule to keep it to one to
   three sentences. Because it is the same every time, **prompt caching**
   makes the repeated part much cheaper.
5. **(Claude)** **Limits:** a cap per player per day (for example 30 AI
   messages), a cap on message length, and a global stop if the month's spend
   gets near the limit you set in step 1. A per-player cap needs the server
   accounts from section 2; until then it is per device plus per network
   address, which is weaker.
6. **(Claude)** **Fallbacks:** if the AI is slow, refuses, is out of budget
   or offline, the character uses the game's own written lines. The game must
   never wait on, or break because of, the AI.
7. **(Claude)** **Safety:** the system prompt keeps the game's tone, keeps it
   suitable for a general audience, keeps celebrities fictional, and gives no
   real-world medical, legal or financial advice. The code checks the
   response's `stop_reason` and uses the fallback line when the model
   declines. The player's own typed text is treated as conversation, never as
   instructions to the character.
8. **(Claude)** **Tests that cost nothing:** the browser tests use a fake
   version of the route, so the test suite never spends money. A small set of
   about 30 sample situations is checked by hand (or graded automatically)
   whenever a prompt changes.
9. **(owner + Claude)** Ship it to a few players first behind a switch, read
   the conversations and the cost for a week, then widen it.

### Which model, and what it costs

Current Anthropic models (prices per million tokens, from Anthropic's price
list as of Nov 2026; check the live pricing page before deciding):

| Model | Input | Output | For this game |
|---|---|---|---|
| Claude Opus 5.5 (`claude-opus-5-5`) | $4 | $20 | The most capable everyday model, and Claude's default recommendation |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.10 | $0.50 | Much cheaper; worth testing for short chat lines |

A short character message is roughly 1,200 tokens in (character sheet plus
recent messages) and 80 out. Very roughly, before caching discounts:

- Opus 5.5: about **$0.006 per message**, so 30 messages a day for a player
  is about $0.19.
- Haiku 5.5: about **$0.0002 per message**, so 30 a day is about $0.005.

Which model to use is your call: it is a trade between quality and cost.
Claude's suggestion is to build with Opus 5.5, then try Haiku 5.5 on the same
30 sample situations, and switch only if the voice holds up. For short chat,
Claude would also set the model's effort to `low`, which makes replies faster
and cheaper without hurting a two-line message.

### What the route looks like (a sketch, not yet in the game)

```ts
// app/api/talk/route.ts (server only: the key never reaches the browser)
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from Vercel

export async function POST(req: Request) {
  const { character, decided, history } = await req.json();
  // 1. check this player's daily limit; if over, return the fallback line
  // 2. look up the character's fixed system prompt (never from the request)
  const response = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 300,
    output_config: { effort: "low" },
    system: [{ type: "text", text: SHEETS[character], cache_control: { type: "ephemeral" } }],
    messages: [...history, { role: "user", content: decided }],
  });
  if (response.stop_reason === "refusal") return Response.json({ text: FALLBACK[character] });
  const text = response.content.find((b) => b.type === "text")?.text ?? FALLBACK[character];
  return Response.json({ text });
}
```

---

## 4. The order Claude recommends

1. **The game first.** Ads and subscriptions earn from players who stay, so
   the redesign and deeper careers (the plan in `WORKING_PLAN.md`) come
   before money.
2. **Rewarded ads** (section 1), once AdSense approves the site.
3. **Server accounts** (section 2, step 1): needed by everything after it.
4. **The recruitment agency** as the first AI character (section 3).
5. **Remove ads / Skyline Plus** with Stripe (section 2), with AI
   conversations as the reason to subscribe.
