---
title: From a laptop in a drawer to a homelab I trust. Kinda.
date: 2026-12-08
description: How an old EliteBook became the server that holds my photos, my DNS and my experiments, and everything I fixed along the way.
tags: [homelab, self-hosting, linux]
draft: false
---

Early this year I picked up an old laptop on sale. I figured I'd try a bit of
homelabbing. An HP EliteBook 840 G3. i7-6600U, 8 GB of RAM, a 512 GB NVMe
drive. Not exactly a beast. Still, it makes almost no noise, it sips power,
and it comes with something most tiny servers don't have: a battery.

So I made it a server.

<!-- Screenshot: the laptop on its shelf
![The EliteBook sitting on a shelf with the lid closed](/blog/homelab/laptop.jpg)
-->

## Version one

I installed Arch on it and set `systemd-logind` to ignore the lid switch, so I
could close it and shove it on a shelf. The battery turned into a free little
UPS. I wrote a tiny script that beeps when the charge gets low, so if the
power went out I'd at least hear about it.

I've been woken up in the middle of the night by a laptop beeping on a shelf
more than once. Not exactly fun. But hey, it works.

The first real job was photos. I set up [Immich](https://immich.app) in Docker
and pointed my phone at it. The laptop finally had a purpose. Honestly, that
alone made the whole thing kinda worth it.

Then the usual stuff piled on:

- **AdGuard Home** as DNS for the house. It blocked ads, and it let me give my
  services names instead of remembering IP addresses.
- **Caddy** in front of everything.
- **ngrok** so I could reach Immich from outside, on a subdomain of my own
  domain.

I also installed Nextcloud, Navidrome and a Samba share. I tested all of them
but none of them ever really ended up fitting well into my life.

Here's roughly what it looked like:

```mermaid
flowchart TB
  internet((internet)) --> ngrok["ngrok<br/>photos on my own domain"]
  ngrok --> laptop
  subgraph laptop["EliteBook · Arch Linux, by the way"]
    caddy[Caddy] --> immich[Immich]
    adguard["AdGuard<br/>DNS for the house"]
    idle["Samba, Nextcloud,<br/>Navidrome · zzz"]
    disk[("one NVMe drive")]
    adguard ~~~ idle
    immich ~~~ disk
  end
```

But it worked. My phone backed up photos, ads were blocked, and I mostly
forgot it existed.

## Then I tried to update it

One day I decided to go back, check on everything and update it all. I ran
`pacman -Syu` and checked the containers for new images. Immich was two
versions behind. AdGuard had just hit 1.0. Easy.

But once I started poking around properly, I didn't love what I found:

- **Nothing ever left the machine.** Photos, the Immich database, every dump
  I'd ever made, all on one drive. If that NVMe died, everything died with it.
- **Two network managers were fighting each other.** NetworkManager and
  systemd-networkd were both doing DHCP. The Ethernet port had two addresses
  and Wi-Fi had grabbed a third.
- **The server's DNS depended on itself.** It only asked AdGuard, which ran on
  the same box. So if AdGuard went down, the server couldn't even look up the
  registry to pull a fixed AdGuard. Great.
- **SSH still took passwords.**
- **Docker logs could grow forever.**
- **My experiments were everywhere.** I'd been running a long fuzzing job for
  another project straight out of my home folder. Code, database, logs, all
  scattered around with nothing holding them together.

Honestly, it was a mess. One dead drive and every photo was gone. And the DNS
problem wasn't hypothetical. It happened once. AdGuard went down, and my devices were
connected with no internet. Very helpful. It worked,
sure. Mostly by luck.

## Cleaning house

So I cleaned it up.

I started with the network. I turned off Wi-Fi and moved the server to
Ethernet with a static address, managed by `systemd-networkd` alone. Then the
quick wins. I made SSH key-only and set up log rotation for Docker. I deleted
Samba, Navidrome and Nextcloud, and cleared out old images to free about 7 GB.

The bigger change was putting everything in git. Yes, I know. I use
git every day, and none of this was in it. In my defence, this was supposed
to be a quick experiment.

Every compose file and config lives in one repo now. The system files I
touched outside of it, like the SSH config, the network setup and the battery
script, live in a `host/` folder at their real paths. A small `host-sync`
script tells me if the repo and the machine have drifted apart, and copies
changes either way. I went with copies instead of symlinks on purpose. A file
I can edit without sudo shouldn't be in charge of root's config.

```mermaid
treeView-beta
  "homelab"
    "compose" ## one folder per stack: immich, caddy, dns, dashboard
    "config" ## Caddyfile and friends
    "host" ## system files at their real paths, e.g. etc/ssh/sshd_config.d/
    "bin" ## lab, host-sync
    "docs" ## runbook for when things go wrong
```

For experiments I wrote a little tool called `lab`. Well, Claude did. Every
experiment gets its own folder and its own Compose project:

```sh
lab new something
lab up something
lab logs something
lab rm something
```

That fuzzing job from my other side project, the one running loose in my home
folder, moved in there. When an experiment is done now, it actually leaves
nothing behind.

## Bye ngrok, hello Tailscale

ngrok was fine. But the only people who ever needed Immich were me and close
family. Putting it on the open internet for that was overkill.

[Tailscale](https://tailscale.com) was a much better fit, and the personal
plan is free. My Mac, my phone and the server are all on one private network.
Tailscale Serve gives the server a real HTTPS certificate, and I didn't have
to open a single port on my router. Immich works on my phone from anywhere.
So does SSH.

At first I sent all my devices' DNS to AdGuard through Tailscale, so ads
stayed blocked wherever I was. That turned out to be a bad idea. On mobile
data, every single lookup bounced through my home connection first. So now
it's simple. At home, everything goes through AdGuard. Away from home, I just
use whatever network I'm on.

Tailscale handles getting in from outside. At home, Caddy still does the
local names. AdGuard points every `*.home` name at the server, and Caddy sends
each one to the right service. Caddy can also check where a request comes
from. The Plakar UI is a good example. Caddy only lets it through from my
home network. Open the Plakar UI from anywhere else and you get a 403:

```caddy
http://plakar.home.tracepanic.com {
	@lan remote_ip 192.168.100.0/24
	handle @lan {
		reverse_proxy host.docker.internal:9090
	}
	respond "Plakar is only available on the home network" 403
}
```

## Backups, finally

I work at [Plakar](https://plakar.io), so picking a backup tool took about
zero seconds. Everything goes into an encrypted store in a Backblaze B2
bucket. It's one store for everything, with tags like `immich` and `homelab` to keep
things apart. One place to check, one place to clean up.

Every night at 03:30 a systemd timer:

1. Backs up the Immich originals. It skips thumbnails and transcoded videos,
   because Immich can just rebuild those.
2. Backs up the homelab folder, configs and service data included.
3. Prunes old snapshots. I keep one a day for 30 days, then one a week for 26
   weeks.
4. Runs a fast check.

The script itself is pretty boring, which is what you want from a backup
script:

```bash
run plakar at "$STORE" backup -tag immich,nightly \
  -ignore "$HOMELAB/data/immich/photos/thumbs" \
  -ignore "$HOMELAB/data/immich/photos/encoded-video" \
  "$HOMELAB/data/immich/photos"

run plakar at "$STORE" prune -tag nightly -group-by tag \
  -days 30 -per-day 1 -weeks 26 -per-week 1 -apply

run plakar at "$STORE" check -fast
```

On Sundays it also does a full check of the latest snapshots, plus
maintenance to reclaim space from whatever got pruned.

<!-- Screenshot: the Plakar UI showing the snapshot list
![Plakar UI listing nightly immich and homelab snapshots](/blog/homelab/plakar.png)
-->

I also restored a folder from a snapshot and compared it against the live
files. A backup you've never tested restoring from is just a hope.

Deduplication paid off later too. I switched Immich to a year/month/day
folder layout, which moved every single photo on disk. The next backup took
about two minutes. The photos hadn't changed, so Plakar didn't upload them
again.

## A dashboard with real graphs

I started with [Homepage](https://gethomepage.dev). It's a great project, but
it's built to be a start page for your services. I wanted graphs, and for that
`btop` in a terminal was honestly giving me more. So I switched to
[Beszel](https://beszel.dev).

Now I've got proper graphs for CPU, memory, disk, network and every
container. Its agent talks to Docker through a read-only proxy, so it can see
everything but can't touch anything. It also runs network monitors that keep
an eye on my home DNS, Immich over Tailscale, the B2 endpoint and plain old
internet reachability.

<!-- Screenshot: the Beszel system page with graphs
![Beszel showing CPU, memory and disk graphs for the server](/blog/homelab/beszel.png)
-->

<!-- Screenshot: Beszel's container list or network monitors
![Beszel listing every container as healthy](/blog/homelab/beszel-containers.png)
-->

Every container has a health check now too. So "running" actually means
"working", not just "hasn't crashed yet".

## The little things

- **Battery shutdown.** The beeping script now also shuts the server down
  properly when the battery hits 5%. It waits for three low readings in a
  row, so one weird reading can't take it down.

  ```bash
  if [[ "$status" == "Discharging" && "$capacity" -le 5 ]]; then
    low_readings=$((low_readings + 1))
    if [[ "$low_readings" -ge 3 ]]; then
      systemctl poweroff
    fi
  fi
  ```

- **Hardware transcoding.** Immich now uses the laptop's Intel GPU for video.
  Immich's Quick Sync option wants a 7th-gen CPU and mine's 6th gen, so it
  uses VAAPI on the same GPU instead.
- **A backup DNS upstream.** One evening my internet felt broken. Turns out
  AdGuard's only upstream, Quad9, was failing every few minutes. Yes, I know.
  You should always have a backup DNS. Stupid of me. Now AdGuard asks Quad9
  and Cloudflare at the same time and takes whichever answers first.

<!-- Screenshot: Immich on your phone or in the browser
![Immich photo timeline](/blog/homelab/immich.png)
-->

## Where it's at now

Same old laptop. Here's the picture now:

```mermaid
flowchart TB
  devices["my phone / my Mac, anywhere"] -->|"Tailscale<br/>HTTPS, no open ports"| laptop
  subgraph laptop["EliteBook · Arch, by the way"]
    caddy[Caddy] --> apps["Immich · Intel GPU<br/>AdGuard · Quad9 + Cloudflare<br/>Beszel · graphs, monitors<br/>Plakar UI · home only"]
    lab["~/lab/*<br/>throwaway experiments"]
  end
  laptop -->|"Plakar<br/>every night, 03:30"| b2[("Backblaze B2 · encrypted")]
```

And the full list:

| Service      | What it does                                                |
| ------------ | ----------------------------------------------------------- |
| Immich       | Photos and videos from all my devices, with GPU transcoding |
| AdGuard Home | DNS and ad blocking for the house, plus local names         |
| Caddy        | Nice `*.home` names for everything on the LAN               |
| Tailscale    | Private access from anywhere, with HTTPS                    |
| Plakar       | Encrypted nightly backups to B2, checked and pruned         |
| Beszel       | Graphs, container health and network monitors               |
| `lab`        | A clean, throwaway space for experiments                    |

Everything's in one git repo, documented, with a runbook for rebuilding the
whole thing from scratch.

It's still just an old laptop on a shelf. A small backup battery now keeps it
and the Wi-Fi going when the power drops. My photos live in two places, the
config lives in git, and when something breaks I'll know how to put it back.
So do I trust it? Kinda. Ask me again in a year, if I haven't broken DNS by
then.
