<div align="center">

<img src="banner.svg" alt="urldate — active domain blocklists" width="100%">

# Active Blocklists - Educational Reference

</div>

**This repository is published for educational and research purposes only.** It documents
domains that are commonly classified as blocked, malicious, censored or infringing, so that
students, researchers, security analysts and network administrators can study how
blocklists are built and how fast such domains disappear.

<p align="center">
  <a href="https://urldate.github.io/active-blocklists/"><b>🌐 Open the browsable directory →</b></a><br>
  <sub>Search by category and re-check any domain live in your browser (DNS-over-HTTPS).</sub>
</p>

> **Only the active lists are published here.** Each file contains just the domains that
> still resolved in DNS at the time of the last scan. Dead, expired and non-resolving
> entries - and the raw/all-domain collection - are intentionally **not** included in this
> repository.

## What is in this repository

Every file is a plain text list with **one domain per line** (no `hosts` prefixes, no
comments), UTF-8 encoded and fully de-duplicated. The same domain never appears twice,
and every entry was confirmed reachable (it had a DNS `A` record) during the last scan.

**Total: 20 categories - 4,394,157 active domains - 85.4 MB**

## Active lists

| File | Category | Active domains | Size |
|---|---|---|---|
| [ads.txt](active/ads.txt) | Ads & Adware | 426,019 | 8.82 MB |
| [adult.txt](active/adult.txt) | Adult Content | 908,032 | 17.23 MB |
| [crypto-mining.txt](active/crypto-mining.txt) | Crypto Mining | 149 | 0.00 MB |
| [downloads.txt](active/downloads.txt) | Direct Download Portals | 3,114 | 0.08 MB |
| [drugs.txt](active/drugs.txt) | Drugs & Narcotics | 5,608 | 0.10 MB |
| [file-hosting.txt](active/file-hosting.txt) | File Hosting | 689 | 0.01 MB |
| [forums.txt](active/forums.txt) | Forums & Boards | 142 | 0.00 MB |
| [gambling.txt](active/gambling.txt) | Gambling | 342,237 | 5.81 MB |
| [government-censorship.txt](active/government-censorship.txt) | Government Censorship | 1,115,112 | 21.90 MB |
| [leaks.txt](active/leaks.txt) | Leaks & Hacking Forums | 101 | 0.00 MB |
| [malware.txt](active/malware.txt) | Malware & Botnets | 1,243,609 | 23.89 MB |
| [movies.txt](active/movies.txt) | Movie & Streaming Piracy | 3,586 | 0.05 MB |
| [music.txt](active/music.txt) | Music Piracy | 54 | 0.00 MB |
| [phishing.txt](active/phishing.txt) | Phishing | 141,393 | 2.99 MB |
| [piracy.txt](active/piracy.txt) | Piracy & Torrents | 4,875 | 0.08 MB |
| [ransomware.txt](active/ransomware.txt) | Ransomware | 49 | 0.00 MB |
| [scam.txt](active/scam.txt) | Scams & Fraud | 6,345 | 0.12 MB |
| [social.txt](active/social.txt) | Social Media | 68,223 | 1.67 MB |
| [software.txt](active/software.txt) | Software / Warez | 959 | 0.01 MB |
| [tracking.txt](active/tracking.txt) | Tracking & Telemetry | 123,861 | 2.64 MB |

A category for free course / e-learning piracy is **not** published: no public, verifiable
blocklist of that kind exists. Pirated course material is normally shared through the
file-hosting and warez domains already listed above.

## Resources and sources

The lists were aggregated from public, openly licensed blocklist projects. Please support
and cite the original maintainers:

- [UT1 / Université Toulouse 1 Capitole blacklists](https://dsi.ut-capitole.fr/blacklists/) - the broadest public category-based domain archive
- [The Block List Project](https://github.com/blocklistproject/Lists) - ads, tracking, malware, piracy, scam
- [StevenBlack/hosts](https://github.com/StevenBlack/hosts) - unified adware/malware hosts
- [AdGuard DNS filter](https://github.com/AdguardTeam/AdguardFilters) and [EasyList](https://easylist.to/)
- [OISD](https://oisd.nl/) - big ad/tracking list
- [Peter Lowe's list](https://pgl.yoyo.org/adservers/)
- [URLhaus (abuse.ch)](https://urlhaus.abuse.ch/) - malware URLs, via the malware-filter mirror
- [Phishing Army](https://phishing.army/) and [PhishTank](https://phishtank.org/) - phishing feeds
- [hagezi/dns-blocklists](https://github.com/hagezi/dns-blocklists) - DNS blocklist collection
- [emtee40/piracy-blocklists-NextDNS](https://github.com/emtee40/piracy-blocklists-NextDNS) - piracy, streaming, warez, torrent and file-hosting categories
- [ezoblocker](https://github.com/ezoblocker/ezoblocker.app) - piracy and sports-piracy domains
- [armanlife/iran-blocked-domains](https://github.com/armanlife/iran-blocked-domains) - state censorship
- [malware-filter](https://gitlab.com/malware-filter) - URLhaus and phishing mirrors

## How "active" was determined

Every domain was queried directly against a public DNS resolver. A domain is marked
**active** only when the query returned records (an `A` answer). Domains that returned
`NXDOMAIN`, no data, a server failure response or nothing before the timeout were treated
as inactive and excluded from these files.

Because this is a point-in-time snapshot, a domain can go offline or come back at any
moment. Re-run your own resolution check before relying on a list for filtering.

## Intended use

- Studying blocklist composition, overlap and decay rates
- Academic research on censorship, malware and online piracy ecosystems
- Testing DNS filtering pipelines, resolvers and reporting tools
- Building your own filtered DNS/hosts configuration

## Disclaimer

This repository does **not** host, mirror or link to illegal content, and it does not
provide instructions for accessing it. It contains domain names only, collected from
public blocklists, for defensive and educational use. Do not use these lists to attack,
harass or defame anyone. If you are a rights holder or domain owner and believe an entry
is incorrect, open an issue and it will be reviewed.

*Last generated: 2026-12-09*
