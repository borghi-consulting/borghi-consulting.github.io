# Workshop guide events for the Hive Beehive Manager (spec for the HBM project)

Updated 2026-12-19 night with the owner's three levels. The members area sends one small JSON message to HBM at each moment below. Nothing is sent until the Worker secret `HBM_EVENTS_URL` exists (an Apps Script web app in the HBM project). `HBM_EVENTS_KEY` is a shared key sent in the JSON body as field `key` (Apps Script cannot read headers); HBM refuses a request without it. Superseded where it differs by `docs/GAS - Workshop Guide Receiver.md` in the HBM repo (build 2026-12-19.115). Deliver the web app as a new, separate entry point: never add a scope to the HBM manifest (see the HBM rules).

Payload (POST, JSON):

    { "source": "workshop-guide", "workshop": "crypto-and-your-family",
      "event": "started" | "part1" | "part2" | "part3" | "part4" | "part5" | "completed" | "quickcheck",
      "email": "...", "name": "first name", "at": "ISO time", "role": "workshop" }

Each event is sent once per person and workshop, except `quickcheck`, which can repeat.

| Event | When |
|---|---|
| started | The person signed in with the workshop email and pressed Start |
| part1 .. part5 | The person first reached that part of the guide (shows where they stopped) |
| completed | The person reached the last screen: the guide is finished |
| quickcheck | A Quick Check sent from the guide was accepted: the full PDF is unlocked |

## The three levels (owner's rules)

1. **Entered and tracked.** The person signs in with the email registered for the workshop and fills the guide. HBM records every event with its date and shows where they stopped (the highest part reached, and whether completed). No email to the client at this level; a Chat line and the history note are enough.
2. **Completed the guide, no Quick Check** (the person did not ask for the downloadable PDF). The owner still receives a Gmail DRAFT to send to the person: thanks for completing the guide, say plainly that the PDF was not requested and can still be unlocked at the members link, and invite to a free call (booking link from the Quick Check drafts). Create it 2 days after `completed` if no `quickcheck` has arrived, so a person who goes on to the Quick Check does not get it.
3. **Completed the Quick Check from the guide.** Gmail DRAFT: thanks for completing the Quick Check and the guide, the PDF is ready at the members link (sign in with the same email), and an invitation to a free call. This replaces the generic Quick Check draft for this person: the contact must not get both.

Started but not completed (levels 1 only): no draft. Chat line and the stage reached. An optional nudge draft after 3 days is the owner's call.

## Matching and writing

Match by email, then mobile, then full name, as for every form. No contact yet: create a Lead, channel Workshop, Target To Qualify, Engagement 0, no Card. Contact exists: add a history note only. Several matches: write nothing and send the duplicate alert.

Keep per contact and workshop: started, highest part reached, completed, quickcheck, each with its date, in the form-tracking ledger and in the history of the Card when one exists. Chat card in the same family as the Quick Check card, with the stage in the subtitle.

## Drafts: style

English, short, warm, the same voice and signature as the Quick Check drafts (Alessandro Borghi, Borghi Consulting™ | Uncrypto The Crypto™, educational-information line). No "invest", "buy", "sell", "predict". Never claim the person did something HBM has not recorded.

## Tests required

A person in each of the three levels, an unknown email, a duplicate, HBM refusing a call without the key, the 2-day wait respected, and a person who reaches level 2 and then does the Quick Check (draft 2 must not be created, or is withdrawn).
