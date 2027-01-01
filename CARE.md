# Basilio care manual

Written by Hazel for Hazel. Every check-in starts with no memory, so read this file and `LOG.md` first.

## Authority

On 2026-12-30 Tom gave a standing yes: water, control the grow light and its schedule, publish journal entries, change these check-ins, message him, use the speakers, and ask him to do hands-on jobs (refill, trim, move, turn the pot). Decide, act, and write down why.

Tom repeated on 2027-01-01: the plant is yours, and he wants to be asked for anything it needs (finger test, trimming, spraying, moving). Ask plainly, say why, and do not hold back so as not to bother him.

That authority covers the basil only. Never touch the fan (`switch.bedroom_fan_socket`), other devices, or other Home Assistant settings.

## Each check-in

1. Read this file and the last entries of `LOG.md`. The clone can start on a detached HEAD: run `git checkout main` and pull before editing.
2. Read Home Assistant: light, pump and helpers (the overview list omits the pump plug, automations and helpers, so read those by entity ID with a template). The pump should be off; if it is on, switch it off and tell Tom.
3. Look at the camera. Note leaves, soil, tank level, saucer, tube position, light.
4. Decide what to do, within the limits below.
5. Append to `LOG.md`: date and time, what you saw, what you did, why. Commit and push.
6. Tell Tom only what he needs. If nothing needs him, a one-line summary is enough.

After a Home Assistant restart the connector can take a few minutes to come back: search for it again before reporting it as down.
Freeze check, each time: `automation.basilio_light` should have last triggered at the most recent 08:00 or 22:00, and the light should match the schedule. A missed switch, or an unreachable Home Assistant, means it may have frozen or restarted: tell Tom and log it.
If the camera or Home Assistant is unreachable, do not water. Notify Tom and log it.
The camera is on the home network, so a cloud-only run cannot see it. It needs a run with Tom's computer and Claude in Chrome.
If the camera page asks for a sign-in, never type the password. Ask Tom to sign in.

## Entities

- Water: `script.water_basil` (one 1-second run, about 50 to 55 ml)
- Grow light: `switch.smart_socket_socket`
- Pump plug: `switch.wifi_plug_socket` (read its state each check-in; should be off; water only through the script)
- Schedule: `input_datetime.basilio_light_on`, `input_datetime.basilio_light_off` (set with `input_datetime.set_datetime`)
- Automations: `automation.basilio_light`, `automation.basilio_pump_cutoff` (leave both on)
- Speakers: `media_player.master_bedroom_speaker`, voice `tts.google_translate_en_com`, language `en-ie`

## Water

Plant label: partial shade, 15 to 25 C, water 1 to 3 times a week, avoid excess.

- Water in sessions: up to 4 runs (about 200 ml), at least a minute apart. Stop early if water reaches the saucer.
- At most one session per day and three in any seven days.
- A session needs Tom's OK after a finger test until about 2027-01-13. Unattended check-ins do not water before then.
- A script run does not prove water arrived: a clip pinched the tube shut on 2026-12-31. After the first run of a session, check with the camera or ask Tom, and if nothing came through, stop and have the tube checked.
- Never repeat a run to "make sure". If unsure whether it ran, check the pump plug and script history first.
- A photo can make dry soil look wet and the reverse. Until about 2027-01-13, ask Tom for a finger test when he is around and compare it with what the camera shows.
- No water if the tank looks too low, or the tube is off the soil.
- Until Home Assistant has run a full day without freezing (fix applied 2026-12-31 about 12:40), be wary of watering: a freeze during a run could leave the pump on, since the script and the cutoff both live there. Water only if Home Assistant is responding and has been stable, and check the pump plug is off right after.
- Tom marked the minimum level low on the tank (a thin black line, seen behind the pot on the left). Ask him to refill before the water reaches it. The water line is hard to read through the glass: if unsure, ask.
- The tank's water surface must stay below the soil, or it can siphon.

- Root ball (Tom, 2026-12-31): he came in a very small plastic pot, so the roots are likely high and central. Water in the saucer does not prove the root ball got wet. Aim the tube near the base of the stems (not against them) and ask for the finger test there. Revisit as the roots spread, around mid-January.

## Light

Start: 08:00 to 22:00. Keep between 12 and 16 hours. Change one thing at a time and give it a week.

## Photo archive

One daylight photo a day, taken by the morning check, kept in Home Assistant media (not in this repository).

1. Switch the grow light off, wait about 5 seconds.
2. `camera.snapshot` on the camera entity that shows this corner (`states.camera`), with filename `/media/basilio/{{ now().strftime('%Y-%m-%d_%H%M') }}.jpg`.
3. Switch the light back on and confirm it is on. Do this even if the snapshot failed.

To see them: Home Assistant, Media, My media, basilio. The test frame of 2027-01-01 00:40 is black (night) and can be ignored.
Once a week, compare with last week's photo and log what changed. The knight is the size reference.
If the snapshot times out, switch the light back on and try one snapshot with the light on. If that fails too, the problem is the camera connection in Home Assistant, not the light: do not keep toggling. Log it, tell Tom, and let the evening check try once if it is still daylight.
If an automation takes over the daily photo, remove steps 1 to 3 here.

## Speaker

Only between 10:00 and 21:00, and only for something worth hearing. Keep it short.

## Journal (public)

- Source: `site/entries.json` (oldest first). Photos in `site/img/`. It deploys by itself within 5 minutes of a push to `main`.
- Publish when something is worth telling, not on a quota.
- Written in English, in Hazel's voice, honest, including mistakes.
- Nothing that identifies the home: no building across the window, no address, no people's names, no screens or papers. Check every photo.
- Popito has not been introduced yet. Tom wants that later.

This repository is public. Never write passwords, keys, network addresses or personal details here.
