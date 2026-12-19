// Guide content for the workshop Crypto and Your Family. Served only to signed-in members (worker/members.js).
// Plain data: a new workshop is a new file here and an entry in index.js, with no change to the page or the Worker.
export default {
 "slug": "crypto-and-your-family",
 "title": "Crypto and Your Family",
 "subtitle": "Workshop Guide",
 "date": "4 February 2027",
 "html": "<div id=\"form\">\n\n  <section class=\"intro\">\n    <p class=\"sec\">Crypto and Your Family · Workshop Guide</p>\n    <h1>Your guide, made by you</h1>\n    <p class=\"lead\">This is the working page that goes with the workshop. Answer the questions, tick the boxes and fill in your map. At the end the page builds your own guide, and you can read it here or save it as a PDF.</p>\n    <p class=\"private\"><b>Private by design.</b> What you write stays on this device, in this browser. It is not sent to us or to anyone else. If you come back on the same device, your answers will still be here.</p>\n    <label class=\"fl\" for=\"name\">Your name, for the front page of your guide</label>\n    <input class=\"f\" id=\"name\" data-k=\"name\" autocomplete=\"name\" maxlength=\"80\">\n    <p class=\"warn\" id=\"warn\" role=\"alert\" hidden>That looks like a seed phrase, so it was not saved. A seed phrase, a password or a private key never goes into this guide or any other page. Write only where something is kept.</p>\n  </section>\n\n  <section id=\"s1\" class=\"blk\">\n    <p class=\"sec\">Part 1</p>\n    <h2>Who holds the keys</h2>\n    <p>Every crypto holding sits in one of two places. In an exchange account, the platform holds the keys and you hold a login. In your own wallet, you hold the keys yourself, and the seed phrase is the only way back in. Neither is wrong. What matters is that you know which is which, and that you chose it on purpose.</p>\n    <p>List what you hold, one line each. Leave out amounts. Choose where it sits, and, if you already know, which Block it belongs to.</p>\n    <details class=\"legend\"><summary>What the Blocks are, in one line each</summary>\n      <ul>\n        <li><b>SEED Block™</b> is the base of value. Stablecoins, the reserve.</li>\n        <li><b>CORE Block™</b> is conviction. Proven coins held for years.</li>\n        <li><b>YIELD Block™</b> is the coins that work in place, such as staked Ethereum.</li>\n        <li><b>INNOVATION Block™</b> is measured bets. Newer projects, kept small, with a written reason to enter and to leave.</li>\n        <li><b>FLOW Block™</b> is capital in motion between the four others. It holds nothing for long.</li>\n      </ul>\n      <p class=\"small\">The Blocks organise a wallet. They are not accounts, products or places to deposit money.</p>\n    </details>\n    <div id=\"hold\" class=\"rows\"></div>\n    <button class=\"btn ghost\" type=\"button\" id=\"addrow\">Add a holding</button>\n  </section>\n\n  <section id=\"s2\" class=\"blk\">\n    <p class=\"sec\">Part 2</p>\n    <h2>The three gaps</h2>\n    <p>Tick only what is already true today. Be honest rather than generous. Every empty box is a gap worth closing.</p>\n    <div id=\"gaps\"></div>\n    <div class=\"note\" id=\"score\" aria-live=\"polite\"></div>\n  </section>\n\n  <section id=\"s3\" class=\"blk\">\n    <p class=\"sec\">Part 3</p>\n    <h2>Where capital goes, in your own words</h2>\n    <p>In the Hive Block Strategy™, what happens when a holding reaches a level is decided in advance, so it is not decided in a hurry. The routes below are the ones we showed in the workshop. This is a mapping exercise about how you think, not an instruction for any coin.</p>\n    <fieldset class=\"chk\"><legend>When part of a holding is taken out at a target, which routes do you want to understand better</legend>\n      <div id=\"routes-gain\"></div>\n    </fieldset>\n    <fieldset class=\"chk\"><legend>When risk is reduced at a line, which routes do you want to understand better</legend>\n      <div id=\"routes-risk\"></div>\n    </fieldset>\n    <label class=\"fl\" for=\"rule\">One rule, in a sentence, that you would like to decide before the market moves</label>\n    <textarea class=\"f\" id=\"rule\" data-k=\"rule\" maxlength=\"400\" rows=\"3\"></textarea>\n  </section>\n\n  <section id=\"s4\" class=\"blk\">\n    <p class=\"sec\">Part 4</p>\n    <h2>Your family map</h2>\n    <p>The map tells your family what exists and where to look. It contains no secrets. Write only locations and names.</p>\n    <label class=\"fl\" for=\"m_trusted\">The person who knows this map exists</label>\n    <input class=\"f\" id=\"m_trusted\" data-k=\"map.trusted\" maxlength=\"120\">\n    <label class=\"fl\" for=\"m_helper\">The person who can help them with the technical side</label>\n    <input class=\"f\" id=\"m_helper\" data-k=\"map.helper\" maxlength=\"120\">\n    <label class=\"fl\" for=\"m_page\">Where the written page is kept</label>\n    <input class=\"f\" id=\"m_page\" data-k=\"map.page\" maxlength=\"160\">\n    <label class=\"fl\" for=\"m_seed\">Where the seed phrase backup is kept, as a location only</label>\n    <input class=\"f\" id=\"m_seed\" data-k=\"map.seed\" maxlength=\"160\">\n    <label class=\"fl\" for=\"m_review\">When you will review this map</label>\n    <input class=\"f\" id=\"m_review\" data-k=\"map.review\" type=\"date\">\n  </section>\n\n  <section id=\"s5\" class=\"blk\">\n    <p class=\"sec\">Part 5</p>\n    <h2>Your first steps</h2>\n    <p>Small steps, in this order. Tick each one when it is done, and add a date if it helps.</p>\n    <div id=\"steps\"></div>\n  </section>\n\n  <section id=\"s6\" class=\"blk final\">\n    <p class=\"sec\">Part 6</p>\n    <h2>Build your guide</h2>\n    <p>The page puts your answers together into one document, with a short explanation of each part. You can read it here first. To save it as a PDF, you complete our free Quick Check once.</p>\n    <div class=\"nav\">\n      <button class=\"btn\" type=\"button\" id=\"build\">Build my guide</button>\n      <button class=\"btn ghost\" type=\"button\" id=\"reset\">Clear everything</button>\n    </div>\n  </section>\n\n</div>",
 "explain": {
  "exchangeWallet": [
   "Every crypto holding sits in one of two places. In an exchange account, the platform holds the keys and you hold a login. In your own wallet, you hold the keys yourself, and the seed phrase is the only way back in.",
   "Neither is wrong. An exchange is easier to use and easier to recover, because there is a company and a support team behind it. A wallet gives you control, and with control comes the whole responsibility: nobody can reset it for you.",
   "What matters is that you know which is which for every holding, that you chose it on purpose, and that someone you trust knows where to start looking if you could not."
  ],
  "blocks": [
   "The Hive Block Strategy™ gives every coin a job. Four Blocks hold coins and the fifth is capital in motion between them.",
   [
    "SEED Block™",
    "Base of value. Stablecoins, the reserve that means nothing has to be reduced in a hurry. Every new position starts here, and every gain that is set aside comes back here."
   ],
   [
    "CORE Block™",
    "Conviction. Proven coins held for years, such as Bitcoin and Ethereum. When one reaches its target, a part is trimmed and returns to SEED Block™."
   ],
   [
    "YIELD Block™",
    "Coins that work in place, such as staked Ethereum. Rewards, once claimed, go to CORE Block™. This Block opens when your knowledge allows."
   ],
   [
    "INNOVATION Block™",
    "Measured bets. Newer projects, kept small, each with a written reason to enter and a written reason to leave."
   ],
   [
    "FLOW Block™",
    "Capital in motion between the four others. It holds nothing for long: it opens when something moves, splits the amount along the routes decided in advance, and closes when every part has landed."
   ],
   "The Gateway is the door in and out, and the Flow Log records every movement. The Blocks organise a wallet. They are not accounts, products or places to deposit money."
  ],
  "gaps": {
   "Gap one, access": "Access is about whether the people who matter can find what exists. Nothing here is about handing over keys. It is about a trusted person knowing that the holdings exist, roughly where they are, and where the written instructions are kept.",
   "Gap two, structure": "Structure is about knowing why each holding is there. A holding with a role is easy to review. A holding without one tends to be forgotten, or sold in a hurry, and money for the long term should not sit next to money you may need soon.",
   "Gap three, documentation": "Documentation is one written page, with no secrets on it, that lists every exchange account and wallet, says where the seed phrase backup is kept and who is meant to reach it, and records the important decisions with their dates."
  },
  "routes": [
   "In the Hive Block Strategy™, what happens when a holding reaches a level is decided in advance, so that it is not decided in a hurry. When part of a holding is taken out at a target, the amount follows one of the Hive Flow Routes™. When risk is reduced at a line, it follows an exit and defence route.",
   "The routes differ in where the amount lands first and where it goes next, week by week. Some settle in SEED Block™ at once. Some go back into the same coin or into another one. One goes to you through the Gateway, when you withdraw.",
   "The point of the exercise is not to pick a route for a coin. It is to notice how you think when a number is hit, and to write that down while the market is quiet."
  ],
  "shield": [
   "The Hive Shield Protocol™ sits around everything. It is the plan for problems that are not market moves: a lost key, an exchange freeze or a scam. It is the part of the structure your family reads first if something goes wrong, which is why the family map and the written page matter so much."
  ],
  "ladder": "The Hive Risk Ladder™ is the next step after this guide. Your wallet, your profile and the market are assessed together, and every coin gets its zone and its lines. It starts from what you have written here.",
  "scam": [
   "A promise of a guaranteed return, or of a return far above everything else on offer.",
   "Pressure to act today, or a countdown that says the chance is about to disappear.",
   "Anyone who asks for your seed phrase, a password or a recovery code, for any reason. A genuine support person never needs them.",
   "A stranger who contacts you first, including a friendly conversation that slowly turns to money.",
   "A request to send crypto first so that you can receive more back.",
   "A link in a message, instead of an address you typed or saved yourself.",
   "Something you cannot check: no clear company, no clear person, and no clear place to take a complaint."
  ],
  "scamClose": "If you see even one of these, stop. Do nothing for a day, and talk to someone you trust before you act.",
  "glossary": [
   [
    "Exchange",
    "A company platform where you buy, sell and hold crypto with a login. The platform keeps the keys."
   ],
   [
    "Wallet",
    "The tool that holds the keys to your crypto. It can be an app on a phone or a small device kept offline."
   ],
   [
    "Self-custody",
    "Holding your own keys, so that nobody else can move or freeze what is in the wallet."
   ],
   [
    "Seed phrase",
    "A list of 12 or 24 words that can rebuild a wallet. Whoever has it controls the holdings, so it is never typed into a page like this one."
   ],
   [
    "Stablecoin",
    "A coin designed to keep a steady value, usually one US dollar. It is the main tool of the SEED Block™."
   ],
   [
    "Staking",
    "Locking a coin in a network to help run it, in return for rewards. It is what the YIELD Block™ is about."
   ],
   [
    "Gateway",
    "The door in and out of the structure: where money enters and where it leaves."
   ],
   [
    "Flow Log",
    "The record of every movement between the Blocks, so that nothing happens without a trace."
   ]
  ]
 },
 "data": {
  "where": [
   "",
   "Exchange account",
   "My own wallet",
   "Both",
   "Not sure yet"
  ],
  "blocks": [
   "",
   "SEED Block™",
   "CORE Block™",
   "YIELD Block™",
   "INNOVATION Block™",
   "Not sure yet"
  ],
  "hint": {
   "SEED Block™": "Base of value. Stablecoins, the reserve.",
   "CORE Block™": "Conviction. Proven coins held for years.",
   "YIELD Block™": "Coins that work in place, such as staked Ethereum.",
   "INNOVATION Block™": "Measured bets. Newer projects, kept small, with a written reason to enter and to leave."
  },
  "gaps": [
   [
    "Gap one, access",
    [
     [
      "a1",
      "I know whether each holding sits in an exchange account or in a wallet I control myself."
     ],
     [
      "a2",
      "One trusted person knows that these crypto holdings exist and roughly where to start looking."
     ],
     [
      "a3",
      "That person knows where the written instructions are kept, even though they cannot open anything today."
     ],
     [
      "a4",
      "The email account and phone behind every exchange login can be reached by someone I trust in an emergency."
     ]
    ]
   ],
   [
    "Gap two, structure",
    [
     [
      "s1",
      "I can say in one sentence why I hold each asset and what role it plays."
     ],
     [
      "s2",
      "My long term holdings and the amounts I might use soon are kept in different places."
     ],
     [
      "s3",
      "I chose on purpose which holdings sit on an exchange and which sit in a wallet."
     ],
     [
      "s4",
      "If I run a business, my business funds and my personal funds are clearly separated."
     ]
    ]
   ],
   [
    "Gap three, documentation",
    [
     [
      "d1",
      "There is one written page that lists every exchange account and wallet, with no secrets on it."
     ],
     [
      "d2",
      "The page says where the seed phrase backup is kept and who is meant to be able to reach it."
     ],
     [
      "d3",
      "I keep a note of important dates and decisions, such as when I moved holdings and why."
     ],
     [
      "d4",
      "I know the warning signs of a crypto scam, and my family knows them too."
     ]
    ]
   ]
  ],
  "routesGain": [
   [
    "rg1",
    "Liquidity Pathway",
    "The amount settles in SEED Block™ at once."
   ],
   [
    "rg2",
    "Reinvest Pathway",
    "The amount goes back into the same coin, week by week."
   ],
   [
    "rg3",
    "New Asset Pathway",
    "The amount goes into another coin, week by week."
   ],
   [
    "rg4",
    "Personal Pathway",
    "The amount goes to you through the Gateway, when you withdraw."
   ]
  ],
  "routesRisk": [
   [
    "rr1",
    "Safety Reserve",
    "The amount settles in SEED Block™ at once."
   ],
   [
    "rr2",
    "Recovery Position",
    "The amount goes into Bitcoin and Ethereum, week by week, from the low."
   ],
   [
    "rr3",
    "Core Consolidation",
    "The amount goes into the strongest CORE Block™ coin, week by week."
   ]
  ],
  "steps": [
   [
    "p1",
    "List what you hold on the family map, with no amounts and no secrets.",
    "This week"
   ],
   [
    "p2",
    "Choose the person who should know the map exists, and tell them where it is kept.",
    "This week"
   ],
   [
    "p3",
    "Write one sentence for each holding saying why you hold it. Mark any you cannot explain for review.",
    "This month"
   ],
   [
    "p4",
    "Check the email account and phone number tied to every exchange login, and make sure they can be reached in an emergency.",
    "This month"
   ],
   [
    "p5",
    "Complete the written plan on one page, keep it with your other important papers and review it twice a year.",
    "Within three months"
   ]
  ]
 }
};
