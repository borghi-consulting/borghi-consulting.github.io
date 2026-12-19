// Guide content for the workshop Crypto and Your Family. Served only to signed-in members (worker/members.js).
// Plain data: a new workshop is a new file here and an entry in index.js. The step-by-step page is built from `data` and `explain`.
// Block rules follow the Hive Block Strategy Operating System Manual V5 (Blocks, Hive Risk Ladder zones). YIELD is never chosen by coin: it is whatever is staked, lent or pooled.
export default {
 "slug": "crypto-and-your-family",
 "title": "Crypto and Your Family",
 "subtitle": "Workshop Guide",
 "date": "4 February 2027",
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
   "YIELD Block™": "Anything staked, lent or pooled, producing rewards.",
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
  ],
  "coins": [
   [
    "Bitcoin",
    "BTC"
   ],
   [
    "Ethereum",
    "ETH"
   ],
   [
    "Tether",
    "USDT"
   ],
   [
    "USD Coin",
    "USDC"
   ],
   [
    "XRP",
    "XRP"
   ],
   [
    "BNB",
    "BNB"
   ],
   [
    "Solana",
    "SOL"
   ],
   [
    "TRON",
    "TRX"
   ],
   [
    "Dogecoin",
    "DOGE"
   ],
   [
    "Cardano",
    "ADA"
   ],
   [
    "Chainlink",
    "LINK"
   ],
   [
    "Avalanche",
    "AVAX"
   ],
   [
    "Stellar",
    "XLM"
   ],
   [
    "Sui",
    "SUI"
   ],
   [
    "Hedera",
    "HBAR"
   ],
   [
    "Bitcoin Cash",
    "BCH"
   ],
   [
    "Litecoin",
    "LTC"
   ],
   [
    "Toncoin",
    "TON"
   ],
   [
    "Shiba Inu",
    "SHIB"
   ],
   [
    "Polkadot",
    "DOT"
   ],
   [
    "Uniswap",
    "UNI"
   ],
   [
    "Monero",
    "XMR"
   ],
   [
    "NEAR Protocol",
    "NEAR"
   ],
   [
    "Aave",
    "AAVE"
   ],
   [
    "Cosmos",
    "ATOM"
   ],
   [
    "Polygon",
    "POL"
   ],
   [
    "Arbitrum",
    "ARB"
   ],
   [
    "Optimism",
    "OP"
   ],
   [
    "Algorand",
    "ALGO"
   ],
   [
    "Ethereum Classic",
    "ETC"
   ],
   [
    "Filecoin",
    "FIL"
   ],
   [
    "VeChain",
    "VET"
   ],
   [
    "Internet Computer",
    "ICP"
   ],
   [
    "Aptos",
    "APT"
   ],
   [
    "Render",
    "RENDER"
   ],
   [
    "Injective",
    "INJ"
   ],
   [
    "Dai",
    "DAI"
   ],
   [
    "Ethena USDe",
    "USDe"
   ],
   [
    "PayPal USD",
    "PYUSD"
   ],
   [
    "Lido Staked Ether",
    "stETH"
   ],
   [
    "Pepe",
    "PEPE"
   ],
   [
    "Bonk",
    "BONK"
   ],
   [
    "Cronos",
    "CRO"
   ],
   [
    "Kaspa",
    "KAS"
   ],
   [
    "Hyperliquid",
    "HYPE"
   ],
   [
    "Ondo",
    "ONDO"
   ],
   [
    "Maker",
    "MKR"
   ],
   [
    "The Graph",
    "GRT"
   ],
   [
    "Sei",
    "SEI"
   ],
   [
    "Tezos",
    "XTZ"
   ],
   [
    "Immutable",
    "IMX"
   ],
   [
    "Quant",
    "QNT"
   ],
   [
    "Stacks",
    "STX"
   ],
   [
    "Celestia",
    "TIA"
   ],
   [
    "Jupiter",
    "JUP"
   ],
   [
    "Worldcoin",
    "WLD"
   ],
   [
    "First Digital USD",
    "FDUSD"
   ]
  ],
  "whereTypes": [
   [
    "exchange",
    "On an exchange",
    "A company platform such as Binance or Coinbase. You hold a login, and the platform holds the keys."
   ],
   [
    "wallet",
    "In a wallet app I control",
    "An app on your phone or computer, such as MetaMask or Phantom. You hold the keys and the seed phrase, and nobody can reset it for you."
   ],
   [
    "hardware",
    "On a hardware wallet",
    "A small device kept offline, such as a Ledger or Trezor. You hold the keys, and the seed phrase is the way back in."
   ],
   [
    "unsure",
    "I am not sure",
    "That is a fine answer. It is the first thing the guide will help you find out."
   ]
  ],
  "venues": {
   "exchange": [
    "Binance",
    "Coinbase",
    "Kraken",
    "Bybit",
    "OKX",
    "Crypto.com",
    "CoinSpot",
    "Swyftx",
    "Independent Reserve",
    "BTC Markets",
    "Gemini",
    "Bitget",
    "KuCoin"
   ],
   "wallet": [
    "MetaMask",
    "Phantom",
    "Trust Wallet",
    "Exodus",
    "Coinbase Wallet",
    "Rabby",
    "Solflare"
   ],
   "hardware": [
    "Ledger",
    "Trezor",
    "Tangem",
    "Keystone",
    "BitBox"
   ]
  },
  "blockCards": [
   [
    "SEED Block™",
    "Base of value",
    "Stablecoins from recognised issuers, the reserve. Nothing has to be reduced in a hurry."
   ],
   [
    "CORE Block™",
    "Conviction",
    "Bitcoin, Ethereum and other proven networks, held for years."
   ],
   [
    "YIELD Block™",
    "Working in place",
    "Anything staked, lent or pooled, producing rewards. It needs an adequate level of knowledge."
   ],
   [
    "INNOVATION Block™",
    "Measured bets",
    "Newer or smaller projects, kept small, with a written reason to enter and to leave."
   ],
   [
    "Not sure yet",
    "Not sure yet",
    "A fine answer. You can place it later."
   ]
  ],
  "suggest": {
   "USDT": [
    "SEED Block™",
    "A stablecoin from a recognised issuer. The SEED Block holds the base of value and the reserve."
   ],
   "USDC": [
    "SEED Block™",
    "A stablecoin from a recognised issuer. The SEED Block holds the base of value and the reserve."
   ],
   "DAI": [
    "SEED Block™",
    "A stablecoin from a recognised issuer. The SEED Block holds the base of value and the reserve."
   ],
   "PYUSD": [
    "SEED Block™",
    "A stablecoin from a recognised issuer. The SEED Block holds the base of value and the reserve."
   ],
   "BTC": [
    "CORE Block™",
    "Bitcoin and Ethereum are the main long-term holdings of the CORE Block."
   ],
   "ETH": [
    "CORE Block™",
    "Bitcoin and Ethereum are the main long-term holdings of the CORE Block."
   ],
   "SOL": [
    "CORE Block™",
    "A top layer-1 or infrastructure network with a long record. It belongs in CORE when it meets the proven-asset criteria, which we check together."
   ],
   "ADA": [
    "CORE Block™",
    "A top layer-1 or infrastructure network with a long record. It belongs in CORE when it meets the proven-asset criteria, which we check together."
   ],
   "DOT": [
    "CORE Block™",
    "A top layer-1 or infrastructure network with a long record. It belongs in CORE when it meets the proven-asset criteria, which we check together."
   ],
   "AVAX": [
    "CORE Block™",
    "A top layer-1 or infrastructure network with a long record. It belongs in CORE when it meets the proven-asset criteria, which we check together."
   ],
   "LINK": [
    "CORE Block™",
    "A top layer-1 or infrastructure network with a long record. It belongs in CORE when it meets the proven-asset criteria, which we check together."
   ],
   "BNB": [
    "CORE Block™",
    "It can sit in CORE on stricter lines, because it depends on one exchange."
   ],
   "ARB": [
    "INNOVATION Block™",
    "An emerging leader with a shorter record. These sit in INNOVATION, sized small, with a written reason to enter and to leave."
   ],
   "OP": [
    "INNOVATION Block™",
    "An emerging leader with a shorter record. These sit in INNOVATION, sized small, with a written reason to enter and to leave."
   ],
   "POL": [
    "INNOVATION Block™",
    "An emerging leader with a shorter record. These sit in INNOVATION, sized small, with a written reason to enter and to leave."
   ],
   "AAVE": [
    "INNOVATION Block™",
    "An emerging leader with a shorter record. These sit in INNOVATION, sized small, with a written reason to enter and to leave."
   ],
   "UNI": [
    "INNOVATION Block™",
    "An emerging leader with a shorter record. These sit in INNOVATION, sized small, with a written reason to enter and to leave."
   ]
  },
  "suggestDefault": null,
  "why": [
   "A long-term holding for my family",
   "A reserve I can reach quickly",
   "I want it to earn rewards",
   "A small bet on something new",
   "Someone recommended it",
   "I am not sure any more"
  ],
  "family": {
   "trusted": [
    "My partner",
    "A parent",
    "A brother or sister",
    "An adult child",
    "A close friend",
    "A lawyer or accountant",
    "No one yet"
   ],
   "helper": [
    "My partner",
    "A relative who knows crypto",
    "A friend who knows crypto",
    "My lawyer or accountant",
    "No one yet"
   ],
   "page": [
    "A home safe",
    "A locked drawer or filing cabinet",
    "A bank safe deposit box",
    "With my lawyer",
    "I have not written it yet"
   ],
   "seed": [
    "A home safe",
    "A bank safe deposit box",
    "Split between two safe places",
    "I am not sure where it is"
   ]
  },
  "review": [
   [
    "In 3 months",
    3
   ],
   [
    "In 6 months",
    6
   ],
   [
    "In 12 months",
    12
   ]
  ],
  "suggestNone": "We do not guess on this one. Where a coin goes depends on its score on five criteria: size and liquidity, track record, security, volatility and clarity of use. Not sure yet is the right answer for now. We place it together later.",
  "working": [
   [
    "no",
    "No, it just sits",
    "It is held as it is, with no rewards."
   ],
   [
    "staked",
    "Staked",
    "Locked in a network to help run it, in return for rewards."
   ],
   [
    "lent",
    "Lent",
    "Lent out through a lending service or protocol, in return for interest."
   ],
   [
    "pooled",
    "In a liquidity pool",
    "Supplied to a pool so others can trade against it, in return for fees."
   ],
   [
    "unsure",
    "I am not sure",
    "That is a fine answer."
   ]
  ],
  "stakeable": [
   "ETH",
   "SOL",
   "ADA",
   "DOT",
   "ATOM",
   "AVAX",
   "NEAR",
   "SUI",
   "APT",
   "TON",
   "TRX",
   "XTZ",
   "ALGO",
   "INJ",
   "SEI",
   "TIA",
   "stETH"
  ],
  "yieldNote": "Staking, lending and pools are operations that need an adequate level of knowledge. They carry their own risks, such as a fault in the protocol, a pool that loses value against holding, or a loan that is closed out. In the Hive Block Strategy this Block opens only when your knowledge allows, so we look at it together in the Risk Profile before anything is put to work."
 }
};
