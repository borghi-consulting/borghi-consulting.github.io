# Workshop guide events for the Hive Beehive Manager (spec for the HBM project)

The members area sends one small JSON message to HBM at three moments. Nothing is sent until the Worker secret `HBM_EVENTS_URL` exists (an Apps Script web app in the HBM project). `HBM_EVENTS_KEY` is a shared key sent in the header `x-bc-key`; HBM must refuse a request without it.

Payload (POST, JSON):

    { "source": "workshop-guide", "workshop": "crypto-and-your-family", "event": "started" | "completed" | "quickcheck",
      "email": "...", "name": "first name", "at": "ISO time", "role": "workshop" }

| Event | When | Meaning |
|---|---|---|
| started | The member pressed Start on the first screen | Opened the guide |
| completed | The member reached the last screen | Finished all five parts |
| quickcheck | A Quick Check submitted from the guide was accepted by Google | The full PDF is unlocked |

What HBM should do (match by email, then mobile, then full name, as for every form):
1. No contact yet: create a Lead, channel Workshop, Target To Qualify, Engagement 0, no Card. Contact exists: add a history note only. Several matches: write nothing, send the duplicate alert.
2. Keep three states per contact for this workshop: started, completed, quickcheck, each with its date. Show where the person stopped.
3. Gmail drafts, one per outcome: (a) quickcheck: thanks, link to download the guide (`https://borghiconsulting.com/members`, sign in with the same email); (b) completed but no Quick Check after 2 days: a short invitation to finish it; (c) started but not completed after 3 days: a short nudge.
4. Chat card: the same card family as the Quick Check.
