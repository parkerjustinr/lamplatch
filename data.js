/*
  All names, copy and seed data live in this file.
  Every date offset is in workdays from anchor(today), see dates.js.
  Templates use {name} placeholders that app.js fills in.
*/

// The product name. Changing it updates the header, page titles and footer.
const PRODUCT_NAME = "Lamplatch";

// The studio's project lead. Every update is from this person.
const LEAD = "Maeve";

const COPY = {
  banner: "Concept by Justin Parker. All names and data are fictional.",
  footer: "Demo only. Nothing you mark as sent goes anywhere. Refresh to start over.",
  todayOverride: "Dates are shown as if today were {date}.",
  skipLink: "Skip to main content",
  nav: { label: "Views", client: "Client view", team: "Team view" },
  titles: {
    client: "Alder & Pine Stays project status",
    team: "Clients waiting on an update"
  },

  client: {
    headline: "Your new site is in the design stage.",
    // Before an update is sent this session the page says when the last one
    // was, since the next one would already be in the past. After, it says
    // when the next one is.
    lastUpdate: "Your last update was {date}.",
    nextUpdate: "Your next update is {date}, even if nothing has changed.",
    launch: "Launch is planned for the week of {date}.",
    lead: "Your project lead is {lead}.",
    stagesTitle: "Stages",
    stageState: { done: "Done", current: "In progress", upcoming: "Coming up" },
    needsTitle: "What we need from you",
    needsAll: n => (n === 1 ? "1 thing" : n + " things"),
    needsLeft: n => n + " left",
    needsNone: "Nothing right now. We have everything we need.",
    due: "Due {date}",
    markSent: "Mark as sent",
    undo: "Undo",
    sentNote: "Marked as sent today. {lead} will confirm once she's checked it.",
    updatesTitle: "Updates",
    // Once an update has been sent this session, it gets its own card above
    // Stages and the list below is titled this instead.
    earlierUpdatesTitle: "Earlier updates",
    firstLookCaption: "First look: work in progress",
    noChange: "No change",
    newUpdateTitle: "New update from {lead}",
    // The title of a sent update once a newer one has replaced it in the card.
    sentUpdateTitle: "Update from {lead}"
  },

  team: {
    // Counts every client who is Update due or Overdue.
    headline(overdue, due) {
      const total = overdue + due;
      if (total === 0) return "Nobody is waiting to hear from you.";
      const need = total === 1 ? "1 client needs an update." : total + " clients need an update.";
      if (overdue === 0) return need;
      if (total === 1) return need + " It's overdue.";
      return need + " " + overdue + (overdue === 1 ? " is" : " are") + " overdue.";
    },
    rule: "Longest wait first. An update is due after 3 working days and overdue at 5, even when nothing has changed.",
    listLabel: "Clients, longest wait first",
    days(n) {
      if (n === 0) return "Updated today";
      return n === 1 ? "working day since update" : "working days since update";
    },
    stage: "Stage",
    status: { overdue: "Overdue", due: "Update due", ok: "On track" },
    write: "Write update",
    sentNotice: "Marked as sent to {contact} at {name}. Now {position} in the list. No email was sent.",
    // Only for the client that has a client view.
    seeClient: "See what {contact} sees",
    undoneNotice: "Undone. {name} is back to {days}.",
    undo: "Undo"
  },

  dialog: {
    title: "Update for {name}",
    lastUpdate: "Last update: {date}",
    sentToday: "Sent today",
    message: "Message to {contact}",
    followUp: "Follow-up message to {contact}",
    hint: "Check the details are still true before you send.",
    empty: "Write a message before you mark it as sent.",
    send: "Mark as sent",
    cancel: "Cancel",
    demo: "Demo: no email is sent."
  }
};

// The client shown in the client view. Name, size and contact come from its
// entry in PROJECTS, and its last update is the newest entry in `updates`.
const CLIENT = {
  projectId: "alder-pine",
  // The client's logo: a one-color tree mark, drawn in currentColor.
  mark: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10 1.5l4.6 5.6h-2.3l3.8 4.6h-2.4l4 5H2.3l4-5H3.9l3.8-4.6H5.4z"/><rect fill="currentColor" x="8.9" y="16.4" width="2.2" height="2.8" rx="0.4"/></svg>',
  launchOffset: 24,
  // A first look at the homepage, shown with an update sent this session.
  // A picture only: nothing in it is a link or can take focus.
  firstLook: `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Work in progress: the Alder &amp; Pine Stays homepage, with a lit cabin among pine trees at dusk and a search bar for dates and guests">
<rect width="800" height="500" fill="#14565B"/>
<circle cx="668" cy="128" r="26" fill="#F6F8F7"/>
<path d="M0 290 150 205 290 275 450 190 610 270 720 220 800 262V500H0Z" fill="#104649"/>
<path d="M0 372Q200 338 400 356T800 346V500H0Z" fill="#0B3437"/>
<g fill="#0B3437">
<path id="fl-pine" d="M60 372V356H20L48 312H32L58 268H46L70 216 94 268H82L108 312H92L120 356H80V372Z"/>
<use href="#fl-pine" transform="translate(88 62) scale(.84)"/><use href="#fl-pine" transform="translate(640 20) scale(.96)"/><use href="#fl-pine" transform="translate(576 96) scale(.74)"/>
</g>
<path d="M388 366V286L474 232 560 286V366Z" fill="#14211F"/>
<path d="M368 294 474 224 580 294 572 306 474 242 376 306Z" fill="#F6F8F7"/>
<path d="M518 254V222H538V268Z" fill="#14211F"/>
<g fill="#F2A93B"><rect x="408" y="304" width="38" height="34" rx="2"/><rect x="502" y="304" width="38" height="34" rx="2"/><path d="M462 366V308H488V366Z"/><path d="M474 254 486 270H462Z"/></g>
<path d="M427 304V338M408 321H446M521 304V338M502 321H540" stroke="#14211F" stroke-width="3"/>
<g font-family="Hanken Grotesk, system-ui, sans-serif" fill="#FFF">
<path transform="translate(32 22) scale(2.1)" d="M10 1.5l4.6 5.6h-2.3l3.8 4.6h-2.4l4 5H2.3l4-5H3.9l3.8-4.6H5.4zM8.9 16.4h2.2v2.8H8.9z"/>
<text x="88" y="54" font-size="25" font-weight="700">Alder &amp; Pine Stays</text>
<text x="36" y="142" font-size="46" font-weight="700">Fourteen cabins,</text><text x="36" y="192" font-size="46" font-weight="700">one quiet forest.</text>
</g>
<rect x="36" y="402" width="728" height="68" rx="12" fill="#FFF"/>
<g font-family="Hanken Grotesk, system-ui, sans-serif" font-size="23" fill="#52605D"><text x="62" y="444">Arrive</text><text x="232" y="444">Leave</text><text x="402" y="444">Guests</text></g>
<path d="M206 418V454M376 418V454" stroke="#DCE3E1" stroke-width="2"/>
<rect x="596" y="412" width="158" height="48" rx="8" fill="#14565B"/><text x="675" y="444" text-anchor="middle" font-family="Hanken Grotesk, system-ui, sans-serif" font-size="23" font-weight="700" fill="#FFF">Search</text>
</svg>`,
  stages: [
    { name: "Kickoff", state: "done", offset: -18 },
    { name: "Content", state: "done", offset: -10 },
    { name: "Property system connected", state: "done", offset: -6 },
    { name: "Design", state: "current" },
    { name: "Review", state: "upcoming" },
    { name: "Launch", state: "upcoming" }
  ],
  needs: [
    {
      id: "photos",
      title: "Your 10 favorite cabin photos",
      due: 2,
      why: "The homepage is using stand-ins for now. Your picks decide which cabins guests see first."
    },
    {
      id: "policy",
      title: "Final wording for your cancellation policy",
      due: 4,
      why: "Guests read it right before they pay, so it has to match what you actually enforce."
    },
    {
      id: "domain",
      title: "Who manages your domain name",
      due: 6,
      why: "We need them to point your web address at the new site on launch day. Finding out now avoids a scramble."
    }
  ],
  // Newest first.
  updates: [
    {
      offset: -6,
      title: "Your property system is connected",
      body: "All 14 cabins are pulling live rates and open dates into the test site. We checked three dates against your calendar and they all matched. Design starts tomorrow."
    },
    {
      offset: -8,
      title: "No change since our last note",
      noChange: true,
      body: "Nothing new today. We've asked for access to your property system and haven't heard back yet, which is normal. You're still on schedule, and there's nothing you need to do."
    },
    {
      offset: -10,
      title: "We have all your cabin details",
      body: "Descriptions, amenities and house rules are in for all 14 cabins. Two were missing bed counts, and you've already sent those. Next we connect your property system."
    },
    {
      offset: -14,
      title: "Content is more than halfway",
      body: "9 of your 14 cabins have everything we need. We'll draft descriptions for the other 5 from your old listings and send them to you to check."
    },
    {
      offset: -18,
      title: "Kickoff recap",
      body: "Thanks for the time today. We agreed on all 14 cabins, online booking from day one, and a launch before your busy season."
    }
  ]
};

// Every project in the team view. `days` is workdays since the last update.
// `situation` is the note on its row. `sentSituation`, where there is one,
// replaces it once an update has been sent, and Undo brings the old one back.
// `template` is the draft update, which the team can edit before sending.
// {last} and {next} in a draft become long dates: the last update, and
// 3 workdays after today.
const PROJECTS = [
  {
    id: "marrowbrook",
    name: "Marrowbrook Lodges",
    size: "9 lodges",
    contact: "Walt",
    stage: "Property system",
    days: 5,
    situation: "Waiting on their property system's support team. Nothing has moved.",
    template: `Hi Walt,

Nothing has changed since I wrote on {last}, and I didn't want you to have to ask. We're still waiting for your property system's support team to switch on the connection to your new site. I've asked them again today.

Your launch date hasn't moved, and there's nothing you need to do. I'll write again on {next}, whether or not they've replied.

Maeve`
  },
  {
    id: "windlebay",
    name: "Windlebay Beach Homes",
    size: "31 homes",
    contact: "Bettina",
    stage: "Review",
    days: 4,
    situation: "7 of their 11 review changes are done. Nobody has told them.",
    sentSituation: "7 of their 11 review changes are done. Bettina knows.",
    template: `Hi Bettina,

Thanks for your notes, they were easy to work from. 7 of the 11 changes are done, including the new pool photos and the pet fee showing on every home.

We're working on the last 4 now. I'll send you a fresh link to look over on {next}.

Maeve`
  },
  {
    id: "skerrybank",
    name: "Skerrybank Condos",
    size: "22 condos",
    contact: "Desmond",
    stage: "Content",
    days: 4,
    situation: "Photos are in for 16 of 22 condos. We haven't said we got them.",
    sentSituation: "Photos are in for 16 of 22 condos. Desmond knows which 6 are missing.",
    template: `Hi Desmond,

Your photos came through, thank you. That's 16 of 22 condos ready to go.

We're still missing units 4, 9, 11, 15, 18 and 20. Phone photos are fine to start with, and we can swap them later. I'll check in on {next} either way.

Maeve`
  },
  {
    id: "tidewick",
    name: "Tidewick Cottages",
    size: "12 cottages",
    contact: "Imogen",
    stage: "Design",
    days: 1,
    situation: "Homepage design is with them. Waiting on their notes.",
    template: `Hi Imogen,

There's no rush on your homepage notes. If it's easier to talk it through than write it down, send me a couple of times that work and I'll call you.

While you look, we're setting up the cottage pages. I'll write again on {next}.

Maeve`
  },
  {
    id: "juniper-fold",
    name: "Juniper Fold Cabins",
    size: "18 cabins",
    contact: "Vikram",
    stage: "Launch",
    days: 2,
    situation: "3 of 5 launch checks are done.",
    template: `Hi Vikram,

3 of the 5 launch checks are done. We made a test booking on Cabin 12, and the price, cleaning fee and confirmation email were all right.

That leaves the phone version and the cancellation email. I'll write on {next} to tell you how they went.

Maeve`
  },
  {
    id: "alder-pine",
    name: "Alder & Pine Stays",
    size: "14 cabins",
    contact: "Nell",
    stage: "Design",
    // No `days`: read from the newest entry in CLIENT.updates.
    situation: "Homepage design is ready. Nobody has told Nell.",
    sentSituation: "Homepage design is with Nell. Waiting on her notes.",
    template: `Hi Nell,

Your homepage design is ready to look at. You haven't heard from me since {last}, and that's too long, so here's where we are.

There are two things I want your opinion on. Does it feel like your place? And is there anything your guests always ask about that we should show them first?

The photos are stand-ins until you send your 10 favorites, so look past those for now. Rough notes are fine. We're starting on the cabin page next, and I'll write again on {next} either way.

Maeve`
  },
  {
    id: "hollowmere",
    name: "Hollowmere Lake Homes",
    size: "6 homes",
    contact: "Paula",
    stage: "Kickoff",
    days: 1,
    situation: "Kickoff call is done. Content list is with them.",
    template: `Hi Paula,

It was good to talk through the plan. You have the list of what we need for your 6 homes, and photos matter most.

Start with whichever home books best and send things as you have them. I'll check in on {next}.

Maeve`
  },
  {
    id: "bramblecote",
    name: "Bramblecote Farm Stays",
    size: "8 stays",
    contact: "Corinne",
    stage: "Content",
    days: 0,
    situation: "Descriptions are approved.",
    template: `Hi Corinne,

Thanks for approving the descriptions so quickly. We're loading them in for all 8 stays now.

Next we connect your property system, and you don't need to do anything for that. I'll write on {next} to tell you how it went.

Maeve`
  }
];
