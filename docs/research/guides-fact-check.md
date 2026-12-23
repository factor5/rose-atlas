# Guides and calendar: fact-check

Checked 2026-12-23 against `origin/main`: all twelve guides in `data/curated/guides/` and the 42 tasks in `data/curated/calendar.yaml`. Each concrete claim (a timing, amount, depth, product, cause or method) is marked ✅ supported, ⚠️ differs or ❓ not confirmed, with links. The sources were read and summarised; nothing from them is copied into the app.

**Read this first: the evidence is weaker than intended.** This session's network refused direct page reads from the RHS, the American Rose Society, every university extension site, the Bulgarian Food Safety Agency (БАБХ) and the EU pesticides database. Only en.wikipedia.org could be opened. So most verdicts rest on search-engine summaries of the linked pages, not on reading them in full. Treat ✅ as "very likely" and re-open the link before relying on a number. **The БАБХ register of authorised plant protection products was not checked at all.**

## Summary

| File | ✅ | ⚠️ | ❓ |
|---|---|---|---|
| `pests-diseases` | 17 | 4 | 2 |
| `pruning` | 13 | 1 | 5 |
| `winter` | 10 | 3 | 4 |
| `feeding` | 8 | 1 | 10 |
| `planting` | 12 | 5 | 5 |
| `watering` | 9 | 3 | 6 |
| `choosing` | 11 | 1 | 3 |
| `planning` | 11 | 3 | 3 |
| `buying` | 14 | 0 | 3 |
| `cuttings` | 12 | 1 | 4 |
| `cut-roses` | 10 | 2 | 6 |
| `calendar` (guide) | 3 | 1 | 2 |
| `calendar.yaml` | 32 | 1 | 5 |

A few rows split ✅/❓ are left out of the counts. The batches' own notes on method follow each batch.

**Most important, in order:**
1. **Safety, `pests-diseases`:** "ordinary soap, 20 g/L" for aphids should go. Recommend only products authorised in Bulgaria for roses and home use, at the label rate, and tested on a few leaves first. The same applies to copper or sulphur and to baking soda with soap. Copper is an EU "candidate for substitution" and a last resort.
2. **Winter mound:** 15–20 cm (`winter`, `planting`) is below extension advice for cold winters. Change it to 20–30 cm, and 25–30 cm for tender roses, with soil from elsewhere in the garden.
3. **Rose sickness (`planting`):** the soil stays unsuitable for years, not just "recently". Replace about 45 × 45 cm of soil with soil where no roses have grown.
4. **Calendar shift (`calendar` guide, and `suggestShift` in `src/lib/guides/calendar.ts`):** "2 °C colder ≈ half a month later" is too strong. Ruse's spring warms about 5.5 °C a month, so half a month is about 2.7 °C; phenology studies give 4–6 days per °C. This affects the code, not just the text.
5. **Guides contradict each other:** new-rose watering (`planting` vs `watering`), hedge spacing (`choosing` vs `planning`), and the nitrogen cut-off (`winter` vs `feeding`). Hybrid-tea spacing of 50–60 cm is tighter than usual (75–90 cm).
6. **Cuttings:** 20–25 cm suits autumn hardwood cuttings, but June softwood cuttings are 10–15 cm. Semi-ripe cuttings need cover; the open-ground method is for ripe wood after leaf fall.
7. **Ruse timings:** "last frosts mid-April" and "forsythia in late March" have no source. Ruse's April record low is −2.8 °C, so "by mid-April" is safer wording.
8. **Smaller:** "seven leaflets" doesn't identify a rootstock sucker (where it starts does). Compost and manure don't "slightly acidify" the soil. A drooping cut-rose head can also come from bacteria in the stem.

---

## Batch A: pests-diseases, pruning, winter, feeding

Checked 2026-12-23 against `origin/main`.

**How this was checked.** This session's network blocked direct page fetches from every primary host tried: rhs.org.uk, rose.org, ipm.ucanr.edu, extension.umn.edu, hort.extension.wisc.edu, babh.government.bg and ec.europa.eu. Web search still worked. So each verdict rests on what the search tool reported from the linked page, not on a full reading of that page. Treat a ✅ as "the linked source says this, according to the search summary", and re-open the link before quoting a number in the app. No blog or retailer page was used as the sole evidence for a verdict. Where only such a page said something, it is named as such.

### Болести и неприятели (`pests-diseases`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Prevention: a sunny, airy site and not planting too densely reduce disease | ✅ supported | https://extension.sdstate.edu/black-spot-disease-roses ; https://extension.colostate.edu/?p=5566 |
| 2 | Prevention: water at the base in the morning, not on the leaves and not in the evening; leaves wet overnight lead to black spot | ✅ supported. Infection needs about 7 h of leaf wetness at roughly >20 °C, and splashing water spreads spores. | https://www.canr.msu.edu/resources/black_spot ; https://extension.psu.edu/rose-black-spot ; https://ipm.ucanr.edu/home-and-landscape/black-spot/ |
| 3 | Prevention: collect fallen diseased leaves during the season and all leaves in autumn; cut out diseased canes in spring | ✅ supported | https://pddc.wisc.edu/?p=3532 ; https://extension.sdstate.edu/black-spot-disease-roses |
| 4 | Prevention: too much nitrogen gives soft leaves that aphids and mildew like | ❓ not confirmed. It is common advice, but no primary source was found in this pass. | — |
| 5 | Black spot: round black or brown spots with a fringed edge, lower leaves first, yellowing, leaf drop | ✅ supported | https://www.missouribotanicalgarden.org/gardens-gardening/your-garden/help-for-the-home-gardener/advice-tips-resources/pests-and-problems/diseases/fungal-spots/black-spot.aspx ; https://extension.okstate.edu/programs/digital-diagnostics/plant-diseases/black-spot-of-rose |
| 6 | Black spot: favoured by warm, wet weather; the fungus overwinters in fallen leaves and on canes | ✅ supported | https://www.maine.gov/DACF/php/gotpests/diseases/factsheets/black-spot-rose-ill.pdf ; https://PORTAL.CT.GOV/-/media/caes/documents/publications/fact_sheets/plant_pathology_and_ecology/blackspotofrosepdf.pdf |
| 7 | Black spot step 1: remove spotted leaves and don't compost them | ✅ supported. Sources say to remove and dispose of them. | https://pddc.wisc.edu/?p=3532 |
| 8 | Black spot step 3: on susceptible varieties, spray preventively from early May and after rainy spells with a fungicide authorised for roses, e.g. copper or sulphur products; follow the label | ⚠️ differs (wording and safety). US extension services list sulphur (every 5–10 days) and copper as protectant options, and fungicides only protect new leaves. In the EU, copper compounds are "candidates for substitution", capped at 28 kg Cu/ha over 7 years (Reg. 2018/1981), and their renewal is still running on extensions. Whether any copper or sulphur product is authorised in Bulgaria for roses *and* for non-professional (home) use could not be checked, because the БАБХ register was blocked. | https://extension.umaine.edu/ipm/?p=4551 ; https://eur-lex.europa.eu/eli/reg_impl/2018/1981/oj/eng ; https://eur-lex.europa.eu/eli/reg_impl/2025/1489/oj/eng |
| 9 | Black spot step 4: spring mulch stops spores in the soil from reaching new leaves | ✅ supported. Mulch reduces rain splash from old leaves. The source text says "from fallen leaves" rather than "from the soil". | https://extensionpubs.unl.edu/publication/g1060/2006/html/view ; https://extension.psu.edu/rose-black-spot |
| 10 | Powdery mildew: white powdery coating on young leaves, buds and stems; distorted leaves; buds fail to open | ✅ supported | https://extension.okstate.edu/programs/digital-diagnostics/plant-diseases/powdery-mildew-on-rose ; https://www.rhs.org.uk/disease/rose-powdery-mildew (search summary only) |
| 11 | Powdery mildew: warm days and cool or humid nights, dry roots with humid air, does not need wet leaves | ✅ supported | https://extension.arizona.edu/sites/extension.arizona.edu/files/pubs/az1033.pdf ; https://extension.oregonstate.edu/sites/default/files/documents/ec1520.pdf ; https://www.rhs.org.uk/Advice/profile.aspx?PID=748 (search summary only) |
| 12 | Powdery mildew step 2: water regularly and mulch so the roots don't dry out | ✅ supported. Drought stress raises susceptibility. | https://www.rhs.org.uk/Advice/profile.aspx?PID=748 (search summary only) |
| 13 | Powdery mildew step 3: sulphur, but not above 28–30 °C because it scorches leaves | ✅ supported. Labels say not above 85 °F (29 °C) or 90 °F (32 °C). Sources also say to keep sulphur well apart from oil sprays (2–4 weeks). | https://picol.cahnrs.wsu.edu/DownloadLabel/23859/WA ; https://fieldreport.caes.uga.edu/wp-content/uploads/2024/02/SB-48-06.pdf ; https://extension.uconn.edu/?p=19798 |
| 14 | Powdery mildew step 3: baking soda, 1 teaspoon per litre with a few drops of liquid soap, helps early on | ⚠️ differs. 1 tsp/L is about 0.5 %, inside the range tested without much damage (0.5–1 %); 2 % scorched leaves. Trials found baking soda on its own weak or unreliable. It worked mainly with 1 % horticultural oil, and even then it reduced mildew rather than stopping it. In the EU, sodium hydrogen carbonate is approved (basic substance, Reg. 2015/2069; later a low-risk active substance, Reg. 2020/1263). Adding household soap makes a mix that is not itself approved. | https://Puyallup.WSU.edu/wp-content/uploads/sites/403/2015/03/baking-soda.pdf ; https://apsnet.org/publications/plantdisease/backissues/Documents/1992Abstracts/PD_76_247.htm ; https://eur-lex.europa.eu/eli/reg_impl/2015/2069/oj/eng ; https://legislation.gov.uk/eur/2020/1263/pdfs/eur_20201263_adopted_en.pdf |
| 15 | Aphids: small green or pink insects in colonies on tips, buds and under young leaves; curled leaves, sticky honeydew, then sooty mould | ✅ supported | https://ipm.ucanr.edu/PMG/PESTNOTES/pn7466.html ; https://solvepestproblems.oregonstate.edu/plant-problems/rose/aphid |
| 16 | Aphids: mostly April–May on new shoots, less again in autumn | ✅ supported. Sources say rose aphids are heat-intolerant and mostly gone by midsummer. No source on an autumn return was found. | https://ipm.ucanr.edu/QT/aphidscard.html |
| 17 | Aphids step 1: crush by hand or hose off with a strong jet of water | ✅ supported | https://ipm.ucanr.edu/QT/aphidscard.html ; https://ucanr.edu/blog/community-pest-news/article/hose-those-aphids |
| 18 | Aphids step 2: ladybirds, lacewings and hoverflies eat aphids; avoid insecticides that kill them | ✅ supported | https://solvepestproblems.oregonstate.edu/plant-problems/rose/aphid ; https://ipm.ucanr.edu/QT/aphidscard.html |
| 19 | Aphids step 3: potassium soap **or ordinary soap**, about 20 g/L, early morning or evening, wetting leaf undersides; repeat after 5–7 days | ⚠️ differs (safety). 20 g/L = 2 %, the top of the 1–2 % range for *commercial* insecticidal soaps. The American Rose Society advises against dish or household soaps on roses: they are not registered and can damage leaves. Labels warn against going over the rate, and sources recommend a test patch first. In the EU, only authorised products (fatty acids C7–C20 potassium salts) may legally be used as plant protection. That substance's approval was last extended to 1 Dec 2026, and its current status could not be confirmed. No source gave a 5–7 day interval; one says too many sprays harm rose leaves. | https://rose.org/?p=5838 (search summary only) ; https://hgic.clemson.edu/factsheet/insecticidal-soap/ ; https://lancaster.unl.edu/washing-pests-away/ ; https://eur-lex.europa.eu/eli/reg_impl/2025/1092/oj |
| 20 | Aphids step 4: don't feed much nitrogen while aphids are present | ❓ not confirmed (no primary source found) | — |
| 21 | Rust: orange powdery spots on leaf undersides; treated like black spot | ✅ supported. Many black-spot fungicides also help against rust. They only prevent infection, and rust is hard to stop once visible. | https://pnwhandbooks.org/plantdisease/host-disease/rose-rosa-spp-hybrids-rust ; https://solvepestproblems.oregonstate.edu/plant-problems/roses/rust ; https://extension.psu.edu/rose-rust-in-the-landscape |
| 22 | Spider mites: hot, dry summers; pale, finely speckled leaves with fine webbing underneath; hosing from below in cool hours helps | ✅ supported. Insecticides tend to make mite outbreaks worse. | https://ipm.ucanr.edu/home-and-landscape/roses-insects-and-mites/ |
| 23 | Rose sawflies: larvae roll leaves into tubes **or eat them down to the veins**; pick off rolled leaves | ⚠️ differs. Rolled leaves are the leaf-rolling sawfly (*Blennocampa phyllocolpa*), egg-laying late April–early June. Leaves eaten down to the veins are a different pest (rose slug sawflies). The RHS says picking leaves only helps when few are affected; removing many does more harm than the sawfly, and roses usually recover. | https://www.rhs.org.uk/biodiversity/rose-leaf-rolling-sawfly (search summary only) ; https://ipm.ucanr.edu/home-and-landscape/roses-insects-and-mites/ |

### Резитба според вида роза (`pruning`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Кога: repeat-flowering roses are pruned in spring when the forsythia flowers | ✅ supported | https://yardandgarden.extension.iastate.edu/faq/when-should-i-prune-hybrid-tea-roses-spring ; https://hgic.clemson.edu/factsheet/pruning-roses/ |
| 2 | Кога: in Ruse that is usually the end of March | ❓ not confirmed. No phenology source for Ruse was found. A Ruse climate summary puts the average last frost around mid-March, while the brief says mid-April. | https://weatherandclimate.com/bulgaria/ruse-bulgaria (secondary) |
| 3 | Кога: once-flowering roses flower on last year's wood; prune right after flowering (June–July), not in spring | ✅ supported. The RHS puts rambler pruning in late summer, after flowers (and hips). | https://extension.illinois.edu/roses/pruning ; https://hgic.clemson.edu/factsheet/pruning-roses/ ; https://www.rhs.org.uk/plants/roses/rambler/pruning-guide (search summary only) |
| 4 | Кога: deadhead in summer, stop in September so canes ripen | ✅ supported. Iowa State says September; Illinois says by 1 October. | https://yardandgarden.extension.iastate.edu/faq/when-should-i-stop-deadheading-my-roses ; https://extension.illinois.edu/roses/care |
| 5 | Кога: no autumn pruning except shortening very long canes by a third against wind damage | ❓ not confirmed. This is the RHS "wind-rock" advice, but the RHS was blocked. | — |
| 6 | Инструментът: bypass pruners, not anvil pruners, which crush; loppers or a saw for canes thicker than a finger | ❓ not confirmed (RHS blocked; no extension page found) | — |
| 7 | Инструментът: clean blades with alcohol before work and between diseased plants | ❓ not confirmed (no source found in this pass) | — |
| 8 | Срезът: 0.5–1 cm above an outward-facing bud, slanted away from the bud | ✅ supported. Sources say ¼ in (≈0.6 cm) at about 45°. | https://extension.illinois.edu/roses/pruning ; https://hgic.clemson.edu/factsheet/pruning-roses/ |
| 9 | Срезът: cut back to healthy white pith; brown pith means frost or disease damage | ✅ supported | https://lancaster.unl.edu/spring-rose-pruning ; https://www.ucanr.edu/node/129797 |
| 10 | Първо за всяка роза: remove dead, diseased, crossing and inward canes, and canes thinner than a pencil | ✅ supported | https://lancaster.unl.edu/spring-rose-pruning ; https://extension.illinois.edu/roses/pruning |
| 11 | Първо за всяка роза: rootstock suckers come from below the graft, **usually with smaller leaves of seven leaflets**; tear them off at the root rather than cutting at soil level | ⚠️ differs. Counting leaflets is not a reliable test (many modern roses have 7). Identify suckers by where they start: below the graft union. Sources agree the sucker must be removed where it joins the root; they disagree on tearing versus a flush cut. | https://ucanr.edu/node/125761 ; https://www.davidaustinroses.com/blogs/rose-care/understanding-and-managing-rose-suckers (breeder; context only) |
| 12 | Hybrid teas: keep 3–5 canes, cut to 15–25 cm | ✅ supported. The RHS gives 10–15 cm; Oregon State's moderate pruning gives 30–45 cm. | https://www.rhs.org.uk/plants/roses/modern-bush/pruning-guide (search summary only) ; https://extension.oregonstate.edu/gardening/flowers-shrubs-trees/pruning-roses |
| 13 | Hybrid teas: hard pruning gives fewer but larger flowers | ✅ supported | https://extension.illinois.edu/roses/pruning |
| 14 | Floribundas: keep 5–7 canes, cut to 25–40 cm | ✅ supported. Oregon State gives 30–45 cm; NYBG gives about 15–30 cm. | https://extension.oregonstate.edu/gardening/flowers-shrubs-trees/pruning-roses ; https://libguides.nybg.org/c.php?g=655057 |
| 15 | English and shrub roses: cut by a third to a half; every 2–3 years remove one old cane at the base | ✅ supported. The RHS says up to a third; Nebraska says remove up to a third of the oldest, thickest stems at the base. | https://www.rhs.org.uk/plants/roses/shrub/pruning-guide/ (search summary only) ; https://lancaster.unl.edu/spring-rose-pruning |
| 16 | Climbers: tie main canes as horizontally as possible for flowers along their length; shorten flowered laterals to 2–3 buds; replace an old main cane every few years | ✅ supported | https://homegarden.cahnr.uconn.edu/2024/05/24/tying-climbing-roses ; https://libguides.nybg.org/c.php?g=655057 |
| 17 | Ramblers: after flowering, cut some flowered canes at the base and tie in new ones | ✅ supported | https://www.rhs.org.uk/plants/roses/rambler/pruning-guide (search summary only) |
| 18 | Gallicas, damasks, albas: prune lightly after flowering, by a third, and remove some of the oldest canes | ✅ supported for the timing (after flowering). ❓ for the amount: no source checked gives "a third". | https://extension.illinois.edu/roses/pruning |
| 19 | След резитбата: burn or bin prunings and leaves, don't compost them | ❓ not confirmed. Disposal is supported (Wisconsin). "Burn" may conflict with local rules on burning garden waste, which were not checked. | https://pddc.wisc.edu/?p=3532 |
| 20 | След резитбата: then feed and mulch | ✅ supported | https://yardandgarden.extension.iastate.edu/faq/how-often-should-i-fertilize-hybrid-tea-roses |

### Зимна защита (`winter`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Intro: on the Danube plain, every few years temperatures fall below −15 °C | ❓ not confirmed as a frequency. BTA reports −16.9 °C in Ruse on 20 January, a record for that date (the previous one, −15.6 °C, was from 1977). This shows it happens, but no source gave how often. NIMH normals were not found. | https://www.bta.bg/en/news/158718-Record-low-Temperatures-Measured-in-Northern-Bulgaria |
| 2 | Коя роза: Papa Meilland, Old Blush and Rosa banksiae are zone 7 and need full protection; banksiae only on a warm south wall in Ruse | ⚠️ minor. This matches the app's own catalogue (all three are `hardinessZone: 7`). Outside sources rate Old Blush zone 6 (NC State: 6a–10b; Fine Gardening: 6). R. banksiae is rated zone 6 to 8 depending on the source. Advising protection is still reasonable. | https://plants.ces.ncsu.edu/plants/rosa-old-blush/common-name/old-china-monthly/ ; https://finegardening.com/article/28-antique-roses-for-specimens-hedges-containers-and-climbers |
| 3 | Коя роза: wild roses such as rugosa and dog rose need no protection | ❓ not confirmed (no primary source fetched; widely regarded as very hardy) | — |
| 4 | Коя роза: grafted roses need their base mounded | ✅ supported | https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters |
| 5 | Подготовка: no nitrogen after mid-July | ⚠️ differs (stricter than sources). Extension cut-offs are 31 July (Iowa State), mid-August (Missouri Botanical Garden) and 15 August (Illinois, Colorado State), or 6–8 weeks before the first frost. Mid-July is safe but earlier than needed; "end of July" would match the sources. Must stay consistent with `feeding`. | https://yardandgarden.extension.iastate.edu/faq/how-often-should-i-fertilize-hybrid-tea-roses ; https://extension.illinois.edu/roses/care ; https://pueblo.extension.colostate.edu/winterizing-your-rose-beds/ |
| 6 | Подготовка: stop deadheading from September | ✅ supported | https://yardandgarden.extension.iastate.edu/faq/when-should-i-stop-deadheading-my-roses |
| 7 | Подготовка: if autumn is dry, water deeply at the end of October | ✅ supported (water before the ground freezes) | https://lancaster.unl.edu/preparing-roses-winter |
| 8 | Подготовка: collect fallen leaves, where black spot overwinters | ✅ supported | https://pddc.wisc.edu/?p=3532 |
| 9 | Кога: end of November or early December, after the first frosts, before the soil freezes; too early is harmful | ✅ supported. Nebraska says to wait for 2–3 hard freezes and leaf drop. | https://lancaster.unl.edu/rose-winter-protection ; https://lancaster.unl.edu/preparing-roses-winter |
| 10 | Как 1: mound 15–20 cm high, up to 30 cm for tender varieties | ⚠️ differs. Extension sources give 25–30 cm (10–12 in) for hybrid teas and floribundas, and Penn State about 30 cm. 15–20 cm is below every source checked, for a site that reaches −15 °C. Suggest 20–30 cm (25–30 for tender). | https://lancaster.unl.edu/rose-winter-protection ; https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters ; https://extension.unh.edu/resource/winter-protection-roses |
| 11 | Как 1: take the soil from elsewhere in the garden, not from around the rose's roots | ✅ supported | https://lancaster.unl.edu/preparing-roses-winter |
| 12 | Как 2: cover the mound with straw, pine boughs or dry leaves | ❓ not confirmed in this pass | — |
| 13 | Как 3: tender roses wrapped in two layers of fleece or burlap; never plastic, because moisture condenses | ✅ supported | https://espacepourlavie.ca/en/winter-protection-roses |
| 14 | Как 5: standard (tree) roses have the graft at the top; wrap the crown | ✅ supported | https://yardandgarden.extension.iastate.edu/faq/how-do-i-over-winter-tree-rose |
| 15 | Как 6: potted roses go to a sheltered or cold, frost-free place, or the pot is wrapped and raised off the ground | ✅ supported | https://yardandgarden.extension.iastate.edu/how-to/how-overwinter-roses ; https://rose.org/?p=4372 (search summary only) |
| 16 | Напролет: uncover gradually at the end of March or early April, when forsythia flowers; top cover first, then the mound after 1–2 weeks | ✅ supported for the timing (Iowa State: mid-March, in its climate; Montréal: after the frost risk). ❓ for the gradual two-step removal (no source). | https://yardandgarden.extension.iastate.edu/how-to/how-overwinter-roses ; https://espacepourlavie.ca/en/winter-protection-roses |
| 17 | Напролет: uncover on a cloudy day, because bright sun can scorch pale new buds | ❓ not confirmed (no source found) | — |
| 18 | Brown or black canes after uncovering are frozen; cut back to white pith | ✅ supported | https://lancaster.unl.edu/spring-rose-pruning |

### Торене и почва (`feeding`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Почвата: roses grow best at pH about 6–7 | ✅ supported (sources say 6.0–6.5) | https://pnwhandbooks.org/plantdisease/host-disease/rose-rosa-spp-hybrids-lime-induced-chlorosis ; https://wpcdn.web.wsu.edu/extension/uploads/sites/57/2019/07/The-Rose-Our-National-Flower-Its-Care.pdf |
| 2 | Почвата: chernozems around Ruse are often slightly alkaline and calcareous | ❓ not confirmed (no soil-survey source found) | — |
| 3 | Почвата: compost and manure improve the soil **and slightly acidify it** | ❓ not confirmed, and doubtful. No source supports manure or compost lowering pH meaningfully on calcareous soil, and manure is often alkaline. Suggest dropping "подкисляват". | — |
| 4 | Почвата: heavy clay is improved with compost and **a little coarse sand** | ❓ not confirmed. Extension services often warn that small amounts of sand can make clay worse. No source was checked in this pass, so verify before keeping. | — |
| 5 | Почвата: test pH (lab or a home test) | ✅ supported | https://extension.arizona.edu:443/sites/extension.arizona.edu/files/pubs/az1415.pdf |
| 6 | С какво: use only well-rotted manure; fresh manure burns roots | ❓ not confirmed (no source found) | — |
| 7 | С какво: rose fertiliser at the package dose; more harms | ✅ supported | https://ask.extension.org/kb/faq.php?id=931368 |
| 8 | С какво: nitrogen for leaves, phosphorus for roots and flowers, potassium for ripe canes and cold/disease resistance | ❓ not confirmed (a common simplification; not checked) | — |
| 9 | Кога 1: in spring after pruning, as buds break: compost plus the first dose | ✅ supported | https://yardandgarden.extension.iastate.edu/faq/how-often-should-i-fertilize-hybrid-tea-roses |
| 10 | Кога 2: after the first flush (June): second dose | ✅ supported | https://yardandgarden.extension.iastate.edu/faq/how-often-should-i-fertilize-hybrid-tea-roses ; https://missouribotanicalgarden.org/gardens-gardening/your-garden/help-for-the-home-gardener/advice-tips-resources/gardening-help-faqs/question/1439/how-do-i-fertilize-my-roses |
| 11 | Кога 3: early July is the last dose; no nitrogen after mid-July because late soft growth will freeze | ⚠️ differs (stricter than sources). The reason is supported. Cut-offs in sources: 31 July (Iowa State), mid-August (Missouri Botanical Garden, Illinois, Colorado State). Mid-July is conservative. Suggest "до края на юли" or keep it, but match `winter`. | https://yardandgarden.extension.iastate.edu/faq/how-often-should-i-fertilize-hybrid-tea-roses ; https://pueblo.extension.colostate.edu/winterizing-your-rose-beds/ |
| 12 | Кога 4: compost mulch in October | ❓ not confirmed | — |
| 13 | Once-flowering roses need only the spring feed; new plants aren't fed in their first month | ❓ not confirmed | — |
| 14 | Правила: feed only moist soil, water before and after; fertiliser on dry soil burns roots | ✅ supported | https://ask.extension.org/kb/faq.php?id=931368 |
| 15 | Правила: scatter granules in a ring 15–30 cm from the stems and work them in lightly | ❓ not confirmed (no source gave a distance) | — |
| 16 | Правила: don't feed a drought-stressed rose; water it first | ✅ supported | https://ask.extension.org/kb/faq.php?id=866919 |
| 17 | Признаци: pale, yellowish leaves all over mean nitrogen shortage | ❓ not confirmed in this pass | — |
| 18 | Признаци: yellow leaves with green veins, mostly at the tips, mean chlorosis, common on calcareous soils; iron chelate and compost help | ✅ supported. Plain iron sulphate doesn't work at high pH. EDDHA chelate is the form that stays available above pH 7, so naming it would help. | https://pnwhandbooks.org/plantdisease/host-disease/rose-rosa-spp-hybrids-lime-induced-chlorosis ; https://extension.arizona.edu:443/sites/extension.arizona.edu/files/pubs/az1415.pdf ; https://www.umass.edu/agriculture-food-environment/greenhouse-floriculture/fact-sheets/how-to-prevent-iron-deficiency-in-iron-inefficient-greenhouse |
| 19 | Признаци: few, small flowers with healthy leaves mean too much nitrogen or too little sun | ❓ not confirmed | — |

### Suggested changes

#### `pests-diseases`
1. **[safety/legal]** Aphids step 3: drop "или обикновен сапун без добавки". Recommend only a *potassium soap product authorised in Bulgaria for roses*, at its label rate. Add "test on a few leaves first", and replace "повтори след 5–7 дни" with "повтори според етикета". The 20 g/L figure is only right for some commercial products.
2. **[safety/legal]** Black spot step 3: say "фунгицид, разрешен в България за рози и за непрофесионална употреба (виж регистъра на БАБХ)". Prefer sulphur. Mention that copper is an EU "candidate for substitution" and builds up in soil, so it is a last resort. Fungicides only protect new leaves; they don't cure spotted ones.
3. **[safety]** Powdery mildew: keep the baking-soda tip only as "partial, early", test on a few leaves first, and drop the household soap (or name a registered potassium bicarbonate product). Add "don't spray sulphur within 2–4 weeks of an oil spray".
4. Sawflies: split the pests. Rolled leaves come from the leaf-rolling sawfly; skeletonised leaves are a different sawfly. Pick off rolled leaves only when they are few.
5. Optional: check the "too much nitrogen attracts aphids and mildew" claim, or soften it.

#### `pruning`
1. Suckers: remove "със седем листчета" as an identifier. Say a sucker is recognised by starting below the graft (dig to see).
2. "In Ruse, end of March": keep, but make forsythia the rule and the date a typical example; it varies by year.
3. "Изгори" the prunings: check local rules on burning garden waste, or just say "изхвърли".
4. Bypass pruners, alcohol and wind-rock: unverified here (RHS blocked); recheck once the RHS is reachable.

#### `winter`
1. **[important]** Mound height: raise it from 15–20 cm to **20–30 cm, and 25–30 cm for tender varieties**, matching extension advice for cold winters.
2. Nitrogen cut-off: mid-July is stricter than any source. Either keep it as a deliberate safety margin or change it to "края на юли". Keep `winter` and `feeding` consistent.
3. "Every few years below −15 °C": soften it to "в студени зими" unless an NIMH source is found.
4. Old Blush zone: the catalogue says 7, while NC State and Fine Gardening say 6. Consider checking the catalogue value; the guide advice can stay.

#### `feeding`
1. Remove the claim that compost and manure "леко подкисляват" calcareous soil; say they improve structure and help iron availability.
2. Clay plus "малко едър пясък": recheck against an extension source, and consider dropping the sand.
3. Chlorosis: name the EDDHA iron chelate for soils above pH 7, and say plain iron sulphate doesn't help there.
4. Nitrogen cut-off: see winter item 2.

### Sources that could not be reached
Direct fetch was blocked (DNS refused by this session's network) for every host below. Search summaries were used where available.
- www.rhs.org.uk (black spot, powdery mildew, pruning guides, rose leaf-rolling sawfly)
- www.rose.org / rose.org (pruning, soaps)
- ipm.ucanr.edu (rose diseases, insects and mites)
- extension.umn.edu
- hort.extension.wisc.edu
- www.babh.government.bg: **the Bulgarian register of authorised plant protection products was not checked at all**, so whether any named product type is authorised in Bulgaria for roses or home use is unconfirmed.
- ec.europa.eu (EU pesticides database): the current approval status of sulphur and of fatty acids C7–C20 potassium salts (extended to 1 Dec 2026) is unconfirmed, and so is the end date of the latest copper extension (Reg. 2025/1489).

---

## Batch B: planting, watering, choosing, planning

Checked 2026-12-23 against `origin/main`. **Method note:** this session could not fetch web pages directly (WebFetch got DNS failures for rhs.org.uk and extension.umn.edu). The evidence below comes from web-search results, which show summaries and snippets of the linked pages, not the full pages. Where only a nursery or magazine source turned up, the verdict is ❓ or says so. All summaries are in my own words.

### Засаждане стъпка по стъпка (`planting`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Кога, l.16: autumn, mid-Oct to mid-Nov, is the *best* time in Ruse | ⚠️ differs | RHS gives Nov–Mar for bare-root roses. Cold-climate guidance (US) prefers spring for bare-root, or autumn at least ~6 weeks before the first frost. In Ruse the average first frost is ~14 Nov, so mid-Oct fits but mid-Nov is late. Suggest: "October to early November", and drop "най-доброто" or soften it to "добро". https://www.rhs.org.uk/plants/roses/planting ; https://weatherandclimate.com/bulgaria/ruse-bulgaria ; https://www.gardeningknowhow.com/ornamental/flowers/roses/planting-rose-bushes-in-the-fall.htm (magazine, weak) |
| 2 | Кога, l.17: spring, end of March to mid-April, once the soil has thawed and is not muddy | ✅ supported | Iowa State says to plant once the ground thaws. Ruse's average last frost is ~18 Mar, after 6 Apr in 1 year in 10. https://yardandgarden.extension.iastate.edu/how-to/how-plant-bare-root-shrubs-and-roses ; https://weatherandclimate.com/bulgaria/ruse-bulgaria |
| 3 | l.18: container roses can be planted almost any time; avoid frost and July–Aug heat | ✅ supported | RHS: container roses can be planted at any time. https://www.rhs.org.uk/plants/roses/planting |
| 4 | Мястото, l.22: at least 6 h sun; morning sun is best because it dries dew | ✅ supported | 6+ h direct sun, with morning sun preferred. https://extension.msstate.edu/lawn-and-garden/flower-gardens/site-selection-bed-preparation-and-planting-roses ; https://extension.missouri.edu/publications/g6601 |
| 5 | l.23: leave at least 40–50 cm from a wall or fence | ❓ not confirmed | Only nursery sources turned up; no primary source found. RHS wall-planting advice was not reachable. |
| 6 | l.24: drainage test, no puddle for more than an hour after heavy rain | ✅ supported (strict end) | UGA: water left after 1 h may mean poor drainage. Mississippi State uses 6 h. https://fieldreport.caes.uga.edu/wp-content/uploads/2025/08/B-932_5.pdf ; https://extension.msstate.edu/publications/installing-trees-and-shrubs |
| 7 | l.25: don't plant a new rose where an old one was **recently** removed; otherwise replace the soil in the hole | ⚠️ differs | RHS (replant disease): soil is "rose-sick" even if the old roots were there only a few months, and the problem lasts for years, not just "recently". Remedy: dig out the soil about 45 × 45 cm and swap it with soil from a part of the garden where roses have not grown. Suggest dropping "наскоро" and giving the 45 cm size and the source of the new soil. https://www.rhs.org.uk/prevention-protection/replant-disease |
| 8 | Преди засаждането, l.31: soak bare roots 2–12 h | ❓ partly | Sources say 30 min to 2 h (Iowa State 1–2 h; roses.co.uk at least 2 h). No primary source found for the 12 h upper limit. Suggest "2 часа, най-много една нощ". https://yardandgarden.extension.iastate.edu/how-to/how-plant-bare-root-shrubs-and-roses ; https://support.roses.co.uk/support/solutions/articles/77000588412-planting-your-rose-bare-root- |
| 9 | l.31: trim damaged/very long roots to about 25 cm | ❓ not confirmed | No source gives a length. The RHS planting page could not be reached. |
| 10 | l.32: water a container rose an hour before planting | ❓ not confirmed | This is common practice, but the search found no primary source. |
| 11 | l.33: hole about 50 cm wide × 45 cm deep; loosen the bottom | ✅ supported | Missouri Botanical Garden: at least 18–20 in (46–51 cm) wide, larger is better. The RHS replant hole is 45 cm. https://www.missouribotanicalgarden.org/Portals/0/Gardening/Gardening%20Help/Factsheets/Roses40.pdf ; https://www.rhs.org.uk/prevention-protection/replant-disease |
| 12 | l.34: mix in 1–2 spades of well-rotted manure or compost; no fresh manure or synthetic fertiliser in the hole (they burn roots) | ✅ supported (wording) | Extension sources favour well-rotted manure over fresh. Root "burn" warnings apply mainly to granular chemical fertiliser. Missouri warns that too much organic matter in a hole can hold water. https://publications.ca.uky.edu/sites/publications.ca.uky.edu/files/ID237.pdf ; https://extension.missouri.edu/publications/g6955 |
| 13 | Засаждането, l.38–39: make a mound in the hole and spread bare roots over it; tease circling roots of a container plant | ✅ supported | Standard extension method. https://yardandgarden.extension.iastate.edu/how-to/how-plant-and-transplant-roses |
| 14 | l.40: graft union 3–5 cm below soil, for cold winters | ✅ supported | Cold-climate extension advice: Oregon State 1–2 in (2.5–5 cm), Iowa State 2–3 in, Colorado State 2–4 in. RHS (UK, mild) says at soil level, so the guide is right to bury it for Ruse. https://extension.oregonstate.edu/sites/default/files/catalog/auto/EC1624.pdf ; https://yardandgarden.extension.iastate.edu/faq/what-proper-planting-depth-when-planting-hybrid-tea-roses ; https://extension.colostate.edu/resource/selecting-and-planting-roses/ ; https://www.rhs.org.uk/plants/roses/planting |
| 15 | l.40: winters in Ruse reach −15 °C and lower | ✅ supported | Wikipedia: record low −27.7 °C; −21 °C in Dec 1997 and Jan 2010. https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 16 | l.41: backfill in 2–3 stages and firm to remove air pockets | ✅ supported | Standard extension method. https://yardandgarden.extension.iastate.edu/how-to/how-plant-and-transplant-roses |
| 17 | l.42: water basin; 10–15 L at planting | ✅ supported | Rose sources give 2–5 US gal (7.5–19 L) per watering. https://hortnews.extension.iastate.edu/2001/7-20-2001/waterguide.html ; https://www.epicgardening.com/water-roses/ (blog, figures only) |
| 18 | След засаждането, l.46: mound 15–20 cm of soil or compost for winter; remove in spring | ⚠️ differs | Extension sources say 8–12 in (20–30 cm) and say to take the soil from elsewhere in the garden, not from around the rose. Suggest "20–30 см, с пръст донесена отдругаде". https://lancaster.unl.edu/rose-winter-protection ; https://www.purdue.edu/hla/sites/yardandgarden/hibernation-for-roses/?cat=21 ; https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters |
| 19 | l.47: cut a spring-planted rose back to 3–4 buds on each stem | ⚠️ differs | RHS: prune newly planted roses hard **except climbers and shrub roses**. The guide's own sample roses include 'New Dawn' (a climber) and Rosa rugosa (a shrub). Suggest limiting this to hybrid teas and floribundas. https://www.rhs.org.uk/plants/roses/pruning-guide ; https://www.rhs.org.uk/plants/roses/planting |
| 20 | l.48: first 6 weeks, water once or twice a week if no rain | ⚠️ inconsistent | This conflicts with `watering` l.16 ("every 2–3 days for the first 3–4 weeks"). No primary source found for either figure. Pick one and use it in both guides. |
| 21 | l.49: no synthetic fertiliser in the first year | ❓ not confirmed | No source found. RHS advises a general fertiliser every spring and does not mention a first-year exception. https://www.rhs.org.uk/plants/roses/planting |
| 22 | l.50: 5 cm bark or compost mulch, not piled against the stem | ✅ supported | Missouri: 2–3 in, kept away from the base. https://extension.missouri.edu/publications/g6601 |

**Suggested changes (planting)**
1. Rose sickness (l.25): remove "наскоро" and explain that the soil stays sick for years. If there's no other spot, swap a hole of about 45 × 45 cm with soil from where no roses have grown.
2. Winter mound (l.46): raise it to 20–30 cm and say to bring the soil from elsewhere in the garden.
3. Pruning after spring planting (l.47): limit it to bush roses (hybrid teas, floribundas). Don't cut back climbers or shrub roses hard.
4. Make the watering of new roses match the `watering` guide (l.48 vs `watering` l.16).
5. Autumn window (l.16): "October to early November", and don't call autumn the "best" time without qualification. In Ruse the first frost averages ~14 Nov.
6. Soak time (l.31): "2 hours, at most overnight".

### Поливане (`watering`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | l.9: water deeply and rarely, not shallowly and often; roots are at 30–40 cm | ⚠️ minor | The principle is supported. Rose sources aim to wet 16–18 in (40–45 cm). Suggest "30–45 см" or "около 40 см". https://hortnews.extension.iastate.edu/2001/7-20-2001/waterguide.html ; https://www.epicgardening.com/water-roses/ (blog) |
| 2 | Колко и колко често, l.13: mature rose 10–15 L once a week when it doesn't rain | ✅ supported | Iowa State: one deep watering a week, 1–1.5 in. Rose sources: 2–5 gal (7.5–19 L) per week. https://hortnews.extension.iastate.edu/2001/7-20-2001/waterguide.html ; https://yardandgarden.extension.iastate.edu/faq/how-often-should-i-water-my-roses |
| 3 | l.13: in Ruse heat above 30 °C, water twice a week | ✅ supported | Sources say to water more in heat (Arizona: 3–4 times a week in desert summers). https://www.extension.arizona.edu/publication/rose-care-low-desert |
| 4 | l.14: climber by a wall 15–20 L, because the wall keeps off rain and dries the soil | ❓ not confirmed | This is the standard "rain shadow" point, but the RHS page could not be reached and the search found no other primary source. |
| 5 | l.15: pot roses daily or every other day in summer, until water runs out of the drainage holes | ✅ supported | Arizona: container roses may need water daily in warm weather. https://www.extension.arizona.edu/publication/rose-care-low-desert |
| 6 | l.16: newly planted rose every 2–3 days for 3–4 weeks | ⚠️ inconsistent | Conflicts with `planting` l.48 (1–2 times a week for 6 weeks). No primary figure found. |
| 7 | l.18: finger test to the second knuckle | ❓ not confirmed | Common advice; the search found no primary source. |
| 8 | Как, l.22: water the base, not the leaves; wet leaves get black spot | ✅ supported | https://extension.missouri.edu/publications/g6601 ; https://yardandgarden.extension.iastate.edu/how-to/watering-tips-garden-lawn-and-landscape |
| 9 | l.23: water in the morning; evening watering leaves foliage wet overnight | ✅ supported | Same sources. |
| 10 | l.24–25: water slowly; drip and soaker hoses water at the base and save water | ✅ supported | Missouri: drip is one of the best methods. Soaker hoses can wet the lower leaves. https://extension.missouri.edu/publications/g6601 |
| 11 | Мулчът, l.29: 5–8 cm mulch, keep a few cm clear of the stems | ✅ supported | Missouri: 2–3 in (5–7.5 cm), kept away from the base. https://extension.missouri.edu/publications/g6601 |
| 12 | l.33: April–May usually wet enough in Ruse; water only after a dry week | ❓ not confirmed | The monthly rainfall for Ruse was not checked in detail; the Wikipedia table was not fetched. https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 13 | l.35: in autumn, reduce watering so the wood ripens; in a dry autumn give one deep watering in late Oct or early Nov | ✅ supported | Colorado State: reduce water to harden off. Mississippi State: don't let roses dry out. https://planttalk.colostate.edu/topics/trees-shrubs-vines/1761-rose-care-fall/ ; https://extension.msstate.edu/newsletters/garden-tips-newsletter/2016/rose-care-tips-for-the-fall-and-winter |
| 14 | l.36: no watering in winter | ⚠️ differs | Nebraska: keep giving a deep soak every 2–3 weeks until the ground freezes. Ruse soil is often unfrozen in winter. Suggest: "only in a long dry spell when the soil isn't frozen, e.g. a dry December". https://lancaster.unl.edu/preparing-roses-winter |
| 15 | Как розата казва, l.40: morning wilting means thirst; afternoon wilting can be heat and recovers | ❓ not confirmed | Common diagnostic; the search found no primary source. |
| 16 | l.41: yellow lower leaves and a soft base can mean too much water | ❓ not confirmed | Plausible; the search found no primary source. |
| 17 | l.42: small, short-lived flowers often mean drought during bloom | ❓ not confirmed | The search found no primary source. |
| 18 | l.44: rugosa, dog rose and R. spinosissima are the most drought tolerant | ✅ rugosa / ❓ others | Rugosa is drought and salt tolerant (NC State, Oregon State). No primary source was found for R. canina or R. spinosissima. https://plants.ces.ncsu.edu/plants/rosa-rugosa/common-name/shrub-rose ; https://landscapeplants.oregonstate.edu/plants/rosa-rugosa |

**Suggested changes (watering)**
1. Make the new-rose schedule match `planting` (l.16 here vs `planting` l.48).
2. Winter (l.36): change "не се полива" to "only in a long dry spell, when the ground isn't frozen".
3. Root depth (l.9): "30–45 см" or "около 40 см".

### Как да избера роза за мястото си (`choosing`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Колко слънце, l.12: 6+ h of sun suits almost any rose | ✅ supported | https://extension.msstate.edu/lawn-and-garden/flower-gardens/site-selection-bed-preparation-and-planting-roses |
| 2 | l.13: 4–6 h, ideally morning, suits shade-tolerant roses; albas are an example | ✅ supported | RHS lists the alba 'Alba Semiplena' and 'Blanche de Belgique' as suited to part shade. https://www.rhs.org.uk/plants/57281/rosa-x-alba-alba-semiplena-a/details ; https://www.rhs.org.uk/plants/217877/rosa-blanche-de-belgique-a/details |
| 3 | l.13: 'Bonica 82' and 'New Dawn' tolerate part shade | ❓ not confirmed | Not checked against a primary source. |
| 4 | l.14: under 4 h, roses flower poorly and get more disease | ✅ supported | About 4 h is the usual minimum (Gardeners' World; magazine). https://www.gardenersworld.com/plants/roses-for-partial-shade/ |
| 5 | l.16: morning sun dries dew and helps against black spot | ✅ supported | https://extension.missouri.edu/publications/g6601 |
| 6 | Колко място, l.22: floribundas, low shrub and groundcover roses up to about 1 m for small beds | ✅ supported (roughly) | The RHS classes are as stated. https://rhs.org.uk/plants/roses/modern-bush |
| 7 | l.24: climbers grow 2–4 m and flower along the whole stem if it is trained horizontally | ✅ supported | RHS: tie stems close to horizontal to get flowering side shoots. https://www.rhs.org.uk/plants/roses/climbing |
| 8 | l.25: ramblers grow 5 m and more | ✅ supported | RHS list of roses for climbing into trees: 6–10 m. https://www.rhs.org.uk/plants/roses/choosing-the-best |
| 9 | Климатът, l.30: Danube plain has hot dry summers and cold windy winters | ✅ supported | Wikipedia: Dfa, hot summers and cold winters. https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 10 | l.32: the ADR award goes only to roses tested for years without spraying | ✅ supported | Bundessortenamt: a 3-year trial at 11 sites, no chemical plant protection (since 1997, per Wikipedia). https://www.bundessortenamt.de/bsa/en/press-and-public-relations/further-information/general-test-for-new-roses-adr ; https://en.wikipedia.org/wiki/ADR_rose |
| 11 | l.33: zone 6 or lower survives Ruse with hilling; zone 7 needs full protection | ❓ not confirmed | No source gives Ruse's zone. Zone 6b is −20.6 to −17.8 °C and 7a is −17.8 to −15 °C. The Ruse record of −27.7 °C (zone 5 territory) shows rare winters are harder. The logic is reasonable; consider adding "in a severe winter even zone 6 roses can freeze back". https://plantmaps.com/interactive-bulgaria-plant-hardiness-zone-map-celsius.php ; https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 12 | l.35: wild roses (rugosa, dog rose) tolerate heat, cold, drought and poor soil | ✅ rugosa / ❓ dog rose | Rugosa: zone 2–3, drought and salt tolerant. https://landscapeplants.oregonstate.edu/plants/rosa-rugosa ; https://plants.ces.ncsu.edu/plants/rosa-rugosa/common-name/shrub-rose |
| 13 | За какво, l.39: 'Munstead Wood' and the Kazanlak oil rose are among the most fragrant | ✅ supported | RHS describes 'Kazanlik' as very fragrant. David Austin puts 'Munstead Wood' among its strongly scented roses (breeder source). https://www.rhs.org.uk/plants/332616/rosa-x-damascena-kazanlik-d/details ; https://davidaustinroses.com/pages/rose-fragrance-guide |
| 14 | l.40: once-flowering old roses give one big flush in June | ❓ not confirmed | General knowledge; no source pulled. June timing for Ruse is plausible. |
| 15 | l.41: hybrid teas have long stems with one flower each | ✅ supported | https://en.wikipedia.org/wiki/Hybrid_tea_rose ; https://libguides.nybg.org/classificationroses |
| 16 | l.42: hedge of rugosa or dense shrub roses at 60–80 cm apart | ⚠️ differs | Hedging sources give 30–60 cm for rugosa (nurseries, no RHS page found). The `planning` guide says 50–80 cm. Suggest 50–60 cm in both. https://www.hedging.co.uk/plants/shrubs-conifers/rose-rugosa |
| 17 | l.43: species roses and roses left un-deadheaded give hips | ✅ supported (general) | Basic botany: removing spent flowers removes the hips. |

**Suggested changes (choosing)**
1. Hedge spacing (l.42): make it match `planting`/`planning`; about 50–60 cm for rugosa.
2. Hardiness note (l.33): add that rare severe winters (record −27.7 °C) can damage even zone 6 roses.
3. Check the shade-tolerance claim for 'Bonica 82' and 'New Dawn' against their catalogue entries.

### Планиране на розова леха (`planning`)
| # | Claim (short English paraphrase, with the guide's line or heading) | Verdict | Evidence |
|---|---|---|---|
| 1 | Формата, l.12: bed up to ~1.2 m wide if reached from one side, 2 m from both | ❓ not confirmed | A reach-based rule of thumb; no source found. |
| 2 | l.13: tall roses at the back, low ones in front | ✅ supported (design convention) | The opinion itself was skipped. |
| 3 | Разстояния, l.20: hybrid teas and floribundas 50–60 cm apart | ⚠️ differs | Growers give floribundas ~60 cm and hybrid teas 75–90 cm. RHS says spacing depends on type and habit. Suggest "флорибунди 50–60 см, чайно-хибридни 60–80 см". https://www.jacksonandperkins.com/rosespacing/a/513/ ; https://www.heirloomroses.com/info/spacing-roses ; https://www.rhs.org.uk/plants/roses/planting |
| 4 | l.21: English and shrub roses 80–100 cm; large ones up to 1.5 m | ✅ supported | Growers: large shrubs 75–90 cm or more. https://www.heirloomroses.com/info/spacing-roses ; https://eu.davidaustinroses.com/blogs/news/how-far-apart-should-rose-shrubs-be-planted |
| 5 | l.22: groundcover roses 60–100 cm | ❓ not confirmed | No source found. |
| 6 | l.23: hedge 50–80 cm, in one row or staggered in two | ⚠️ differs | Rugosa hedges: 30–60 cm (nurseries). Also differs from `choosing` (60–80 cm). https://www.hedging.co.uk/plants/shrubs-conifers/rose-rugosa |
| 7 | l.24: climbers 2–3 m apart, 40–50 cm from the wall | ⚠️ minor / ❓ | Growers give 1.2–1.5 m between climbers; 2–3 m is generous but fine for vigorous ones. Suggest "1,5–3 м". No primary source found for the wall distance. https://www.jacksonandperkins.com/rosespacing/a/513/ |
| 8 | l.25: one rambler per tree, pergola or long fence section | ✅ supported | RHS: ramblers reach 6–10 m. https://www.rhs.org.uk/plants/roses/choosing-the-best |
| 9 | l.27: roses planted close together get more disease later | ✅ supported | Spacing for air circulation is standard advice. https://extension.msstate.edu/lawn-and-garden/flower-gardens/site-selection-bed-preparation-and-planting-roses |
| 10 | Съседи, l.31: plant companions at least 30–40 cm from the rose's base | ❓ partly | One (nursery) source says about 50 cm. No primary source found. |
| 11 | l.33: lavender, catmint and salvias go well with roses and tolerate drought | ✅ supported | These are widely named companions; most sources are horticultural media. Their drought tolerance is well known. https://www.gardenersworld.com/plants/what-to-grow-with-roses ; https://www.crocus.co.uk/features/advice/companion-plants-for-roses/ |
| 12 | l.34: hardy Geranium and Alchemilla cover the soil under roses | ✅ supported | Same sources. |
| 13 | l.35: ornamental Allium flowers in May–June above low roses | ✅ supported | Same sources. |
| 14 | l.36: clematis on a climbing rose gives a second flowering on the same support | ✅ supported | Late-flowering clematis are the usual partners for climbers and ramblers. https://www.davidaustinroses.co.uk/blogs/news/how-to-use-companion-plants (breeder source) |
| 15 | l.39: avoid aggressively spreading plants like mint, and tall plants that shade roses | ✅ supported (general) | Follows from the sun requirement. |
| 16 | Цветове, l.46: Rosa glauca has grey-purple leaves; it is called червенолистна роза | ✅ supported | Foliage is described as grey-purple or reddish purple. https://ashridgetrees.co.uk/glaucous-rose-rosa-glauca (nursery) |
| 17 | Планът, l.51: scale 1 cm = 10 cm | ✅ (a 1:10 scale; no claim to check) | — |

**Suggested changes (planning)**
1. Hybrid tea spacing (l.20): widen it to 60–80 cm and keep floribundas at 50–60 cm.
2. Hedge spacing (l.23): make it match `choosing` l.42, about 50–60 cm for rugosa.
3. Climber spacing (l.24): "1,5–3 м".

### Sources that could not be reached
- **www.rhs.org.uk**: WebFetch got DNS failures because the host is outside the session's allowed network. RHS facts above come from search-result summaries of the linked RHS pages and were not read in full.
- **extension.umn.edu**: same DNS failure.
- No other hosts were tried by direct fetch after these two failed. All other evidence comes from search-result summaries. To check the details, allow these hosts (and ideally the extension domains above) and re-run with full-page reads.

---

## Batch C: buying, cuttings, cut-roses, the calendar guide, calendar.yaml

**About the evidence.** This session's network allowed only `en.wikipedia.org`. Every other host was refused, including rhs.org.uk, rose.org, all the extension sites (umn, psu, illinois, iastate, ucanr, clemson, missouri, ncsu, k-state…), fps.ucdavis.edu, meteo.bg and bg.wikipedia.org. So wherever this file cites a page other than Wikipedia, the evidence is the search engine's excerpt of that page, not the page itself ("excerpt" in the Evidence column). Treat those ✅ as likely but worth a second look once the hosts are allowed. Ruse climate figures are from the en.wikipedia "Ruse, Bulgaria" climate table, which I opened: monthly mean Mar 7.6 / Apr 13.3 / May 18.7 °C; mean minimum Mar 3.1, Apr 8.0, Nov 3.9, Dec −1.1 °C; record lows Jan −27.7, Mar −18.0, Apr −2.8, May +2.4, Oct −5.4, Nov −11.7 °C.

### Купуване: голи корени, контейнер, присадени или на собствен корен (`buying`)
| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Bare-root season: late Oct to Nov and late Feb to early Apr, while dormant ("Кога") | ✅ supported. RHS says late autumn, or late winter to early spring, while the plant is dormant. Ruse's frozen ground in Dec–Jan fits the gap. | https://www.rhs.org.uk/plants/roses/planting (excerpt) |
| 2 | Bare-root roses are cheaper, have the widest choice of varieties and establish well | ✅ supported. RHS calls them good value with a wider root spread than container plants. | https://www.rhs.org.uk/plants/roses/planting (excerpt); https://ucanr.edu/site/mg-sonoma/article/what-best-way-buy-roses-bare-root-or-pot-sonoma-county-master-gardeners (excerpt) |
| 3 | Plant bare-root roses straight away and never let the roots dry | ✅ supported | https://extension.illinois.edu/roses/selecting-rose-plants (excerpt) |
| 4 | Heeling in: a shallow trench, roses at an angle, roots under moist soil; they wait for weeks | ✅ supported. NYBG gives a 45° angle. Illinois gives up to 2 weeks for packaged roses kept cool; a heeled-in rose lasts longer. | https://libguides.nybg.org/plantingroses (excerpt); https://sunset.com/garden/garden-basics/planting-bare-root (excerpt) |
| 5 | Soak the roots for a few hours up to one night before planting | ✅ supported. Illinois says 8–12 h, NYBG says overnight, others say 1–2 h. | https://extension.illinois.edu/roses/selecting-rose-plants (excerpt); https://libguides.nybg.org/plantingroses (excerpt) |
| 6 | Container roses can be planted almost all season; summer-planted ones need a lot of water | ✅ supported | https://www.rhs.org.uk/plants/roses/planting (excerpt) |
| 7 | Lift a container rose by its base: if the soil holds together it grew in the pot, if not, plant it as bare-root | ❓ not confirmed. It is a sensible check, but I found no primary source for it. | — |
| 8 | Roses sold in peat bags are often dried out; buy them only with green, smooth canes and no long pale shoots | ✅ supported. Illinois says dried plants feel light with brittle twigs, and premature sprouting is a known warning sign. | https://extension.illinois.edu/roses/selecting-rose-plants (excerpt) |
| 9 | At least three healthy canes, each at least as thick as a pencil | ✅ supported. Grade 1 roses have at least 3 strong canes, and Illinois uses pencil thickness as the minimum. | https://extension.illinois.edu/roses/selecting-rose-plants (excerpt) |
| 10 | Many fresh, flexible roots, not dry and brittle | ✅ supported | same as 9 |
| 11 | Most modern roses are budded onto a rootstock, most often Rosa canina | ❓ not confirmed. Rosa canina is a common rootstock in Europe (R. multiflora / 'Dr Huey' in the US), but I could not open a source to confirm it. | — |
| 12 | Rootstock suckers have smaller leaves, must be removed, and can take over the variety | ✅ supported | https://forum.rose.org/t/grafted-or-own-root-roses/140 (excerpt); https://www.epicgardening.com/own-root-vs-grafted-roses/ (weak source) |
| 13 | If a grafted variety freezes down to the graft, the rose is lost | ✅ supported. Regrowth then comes from the rootstock. | https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters (excerpt) |
| 14 | In Ruse, plant grafted roses with the graft 3–5 cm below ground | ✅ supported. UMN says 1–2 in (2.5–5 cm), Iowa State 2–3 in, Colorado State 2–4 in. | https://yardandgarden.extension.iastate.edu/faq/what-proper-planting-depth-when-planting-hybrid-tea-roses (excerpt); https://extension.umn.edu/node/181116 (excerpt) |
| 15 | Own-root roses: no rootstock suckers, regrow true to type after freezing to the ground, a good choice for cold winters | ✅ supported. Some own-root sorts (gallicas) still sucker from their own roots. | https://UIdaho.edu/-/media/uidaho-responsive/files/extension/county/kootenai/gardening/roses-own-root-vs-grafted-root.pdf (excerpt) |
| 16 | Own-root roses grow more slowly for the first 2–3 years | ✅ supported. Sources say they catch up by about year 3. | same as 15 |
| 17 | Old and wild roses such as 'Old Blush' and rugosa do very well on their own roots | ❓ not confirmed. It is widely said, but no primary source opened. | — |

### Suggested changes (buying)
1. Claim 11: add "in Europe" ("най-често шипка, в Европа"). In the US the usual rootstock is R. multiflora or 'Dr Huey'. This is optional.
2. Claim 15: add a half-sentence that some own-root old roses (gallicas) send up their own suckers and spread. This is optional.
3. Nothing in this guide is wrong.

### Размножаване с резници (`cuttings`)
| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Ramblers, most climbers, Chinas, albas, damasks, rugosa and many shrub roses root easily; hybrid teas and some floribundas root less well | ❓ not confirmed. UC Davis Foundation Plant Services says rooting depends on the variety, and a Swedish (SLU) thesis found big differences between cultivars, but neither list could be opened. | https://fps.ucdavis.edu/roseprop.cfm (blocked); https://stud.epsilon.slu.se/12873/1/trojer_a_171121.pdf (not opened) |
| 2 | Protected new varieties may be propagated for your own use, but not sold | ✅ supported. UPOV 1991 Art. 15(1)(i) and EU Reg. 2100/94 Art. 15 exempt acts done privately and for non-commercial purposes. Giving plants away is outside "private" too. | https://www.upov.int/overview/en/exceptions.html (excerpt) |
| 3 | Sep–Nov: semi-ripe and ripe cuttings, left outdoors in the ground over winter, root in spring | ✅ mostly. RHS hardwood cuttings are taken mid-autumn to late winter after leaf fall; NC State says Nov–Feb. Semi-ripe cuttings (Sept) are normally kept under cover. | https://www.rhs.org.uk/propagation/hardwood-cuttings (excerpt); https://beaufort.ces.ncsu.edu/2024/01/how-do-i-propagate-roses-from-clippings (excerpt) |
| 4 | June, after the first flowering: softwood cuttings from a shoot that has just flowered | ✅ supported. Prime softwood comes from stems below spent blooms; Missouri gives June–July for shrubs. | https://extension.missouri.edu/g6970 (excerpt) |
| 5 | Softwood cuttings root in 4–8 weeks | ✅ supported. UC Davis says about 4 weeks, the UC ANR blog 6–8 weeks, Iowa State 6–8 weeks for shrubs. | https://fps.ucdavis.edu/roseprop.cfm (excerpt); https://ucanr.edu/blog/backyard-gardener/article/growing-roses-cuttings (excerpt); https://yardandgarden.extension.iastate.edu/how-to/propagation-deciduous-trees-and-shrubs-softwood-cuttings (excerpt) |
| 6 | Softwood cuttings need constant moisture and shade | ✅ supported (general softwood practice) | https://yardandgarden.extension.iastate.edu/how-to/propagation-stem-cuttings (excerpt) |
| 7 | A pencil-thick shoot of the year that has flowered; cut in the morning | ✅ supported (thickness). The morning timing is ❓, as no source excerpt mentions it. | same as 4 |
| 8 | Cuttings 20–25 cm long with at least 4 buds | ⚠️ differs for softwood. For autumn hardwood it fits (about 23 cm in UK guides; NC State says ≥30 cm). June softwood cuttings are usually shorter (about 10–15 cm, 3–4 nodes). | https://beaufort.ces.ncsu.edu/2024/01/how-do-i-propagate-roses-from-clippings (excerpt) |
| 9 | Lower cut just below a bud, upper cut 1 cm above a bud, slanted | ✅ supported (standard RHS hardwood method) | https://www.rhs.org.uk/propagation/hardwood-cuttings (excerpt; page blocked) |
| 10 | Remove all leaves except the top two, plus flowers and flower buds | ✅ supported for softwood. Autumn hardwood cuttings are usually leafless. | https://fps.ucdavis.edu/roseprop.cfm (excerpt) |
| 11 | Rooting hormone, if you have it | ✅ supported | https://ucanr.edu/blog/backyard-gardener/article/growing-roses-cuttings (excerpt) |
| 12 | Insert two-thirds of the length in loose, sandy soil | ❓ not confirmed. This is the standard RHS hardwood guidance, but the page was blocked. | https://www.rhs.org.uk/propagation/hardwood-cuttings (blocked) |
| 13 | Cover softwood cuttings with a cut-off clear plastic bottle; leave autumn ones open | ✅ supported (humidity for softwood; hardwood outdoors uncovered) | https://yardandgarden.extension.iastate.edu/how-to/propagation-stem-cuttings (excerpt) |
| 14 | Don't tug a cutting to check it; new leaves and growth mean it has rooted | ❓ differs slightly. Some guides suggest a gentle tug after a few weeks. New growth is a common sign, but it can appear before roots form. | — |
| 15 | Leave autumn cuttings in place until the next autumn, then transplant | ✅ supported. RHS says they callus over winter, root in spring, and should be left until the following autumn. | https://www.rhs.org.uk/propagation/hardwood-cuttings (excerpt) |
| 16 | Mound young roses for their first two winters | ❓ not confirmed. It is sensible practice, but I found no source with this exact advice. | — |
| 17 | Layering: wound the underside, bury 10 cm deep, pinned down; roots within a year | ✅ supported (rooted within a year, sever next autumn). The 10 cm depth is ❓. | https://www.rhs.org.uk/propagation/layering (excerpt; blocked); https://yardandgarden.extension.iastate.edu/how-to/how-propagate-shrubs-layering (excerpt) |

### Suggested changes (cuttings)
1. Step 2: give two lengths: about 10–15 cm (3–4 buds) for June softwood cuttings and 20–25 cm for autumn hardwood cuttings.
2. "Кога": say that September semi-ripe cuttings root better in a pot under cover (a cold frame, or the bottle), and that the "open ground over winter" method is for ripe October–November cuttings after leaf fall. Also align calendar.yaml, month 9, which says "semi-ripe" (see below).
3. Step 7: soften "don't tug". New leaves can appear before roots do. Suggest waiting for steady growth, or checking for roots through the drainage holes of a pot.

### Рози за ваза (`cut-roses`)
| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | With these rules, roses last 5–7 days in a vase | ❓ not confirmed. No source gave a day count for garden roses. | — |
| 2 | Cut early in the morning or in the evening, when cool and the stems are full of water; not in midday heat | ❓ not confirmed from an opened page. It is standard extension advice, but the hosts were blocked. | https://ucanr.edu/site/uc-marin-master-gardeners/article/extending-vase-life-garden-arrangement (blocked) |
| 3 | Hybrid teas: cut when the bud shows colour, the sepals have turned down and the petals are just loosening; tight green buds don't open | ✅ supported | https://ucanr.edu/site/uc-marin-master-gardeners/article/extending-vase-life-garden-arrangement (excerpt); https://extension.psu.edu/growing-cut-flowers-for-joy (excerpt) |
| 4 | Floribundas: cut the whole spray when 1–2 flowers are open | ❓ not confirmed | — |
| 5 | A rose watered the day before lasts longer | ❓ not confirmed | — |
| 6 | Take a bucket of lukewarm water and sharp, clean shears | ✅ supported. Sharp tools avoid crushing stems. | https://www.rhs.org.uk/plants/for-places/cut-flowers-conditioning (excerpt) |
| 7 | Cut above an outward-facing 5-leaflet leaf; a new flowering stem grows from its bud | ✅ supported | https://ipm.ucanr.edu/home-and-landscape/roses-cultural-practices-and-weed-control/ (excerpt); https://extension.illinois.edu/node/21434 (excerpt) |
| 8 | Leave 2–3 leaves on the stem; take no more than a third of the flowers at once | ❓ not confirmed (no source excerpt) | — |
| 9 | First year: cut only short stems, the young rose needs its leaves | ✅ supported (UC IPM rule for first-year plants; Illinois says pick a mid-stem leaf) | https://ipm.ucanr.edu/home-and-landscape/roses-cultural-practices-and-weed-control/ (excerpt) |
| 10 | Strip leaves that would sit under water: they rot and foul it | ✅ supported | https://extension.illinois.edu/blogs/flowers-fruits-and-frass/2023-02-10-extend-vase-life-your-fresh-flowers-little-care (excerpt) |
| 11 | Leave the thorns: the wounds from removing them shorten vase life | ⚠️ partly. UF/IFAS and Chrysal say the wounds let microbes in and shorten life in plain water. UC Davis found little effect when flower food is used. | https://gardeningsolutions.ifas.ufl.edu/design/outdoor-living/cut-flower-care/ (excerpt); https://postharvest.ucdavis.edu/node/9386 (excerpt) |
| 12 | Re-cut stems under water, 2–3 cm, slanted, so no air bubble blocks the stem | ✅ supported | https://ucanr.edu/site/uc-marin-master-gardeners/article/extending-vase-life-garden-arrangement (excerpt) |
| 13 | A clean vase, lukewarm water, and flower food if you have it | ✅ supported | https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ho-158-w.html (excerpt) |
| 14 | Change the water every 1–2 days and trim 1 cm each time | ✅ supported (refresh water regularly; the exact interval is not in the excerpts) | https://union.ces.ncsu.edu/2022/02/how-to-keep-cut-flowers-fresh (excerpt) |
| 15 | Keep away from sun, radiators and fruit: ripe fruit gives off a gas (ethylene) that speeds fading | ✅ supported. Many rose cultivars are ethylene-sensitive, and Purdue names fruit as a source. | https://postharvest.ucdavis.edu/node/9386 (excerpt); https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ho-158-w.html (excerpt) |
| 16 | A head that droops soon after cutting means an air bubble in the stem | ⚠️ partly. Bent neck also comes from bacteria blocking the stem and from cutting too tight a bud. | https://postharvest.ucdavis.edu/node/9386 (excerpt); https://d.lib.msu.edu/etd/18984/FULL_TEXT/view (excerpt) |
| 17 | Rescue: re-cut 3–5 cm under water and lay the whole rose in lukewarm water for 1–2 h | ✅ supported. K-State says the whole rose in warm water recovers in 1–2 h. | https://www.ksre.k-state.edu/news/stories/2023/02/horticulture-extending-rose-life.html (excerpt) |
| 18 | English and old roses fade in 2–3 days in the vase | ❓ not confirmed | — |

### Suggested changes (cut-roses)
1. "Ако цветът клюмне": say "most often an air bubble or bacteria in the stem". This also explains why the clean vase and frequent water changes help.
2. "Бодлите остави": add "especially if you don't use flower food". With flower food, removing thorns makes little difference.
3. The "5–7 days" and "2–3 days" figures are unsourced. Either soften them ("около седмица") or keep them as rough guides.

### Розов календар (`calendar`)
| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Ruse and the Danube plain: cold winter, early and fast spring, hot dry summer | ✅ supported. Köppen Dfa; record low −27.7 °C; summer highs of 35–40 °C. The fast spring shows as about +5.5 °C per month from March to May. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 2 | Last frosts in Ruse usually come in mid-April | ❓ not confirmed. The April record low is only −2.8 °C and the April mean minimum is 8.0 °C, so the *average* last frost is probably early April, and mid-April works as a safe date. NIMH data could not be reached. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 3 | Prune when forsythia flowers; that means the hard frosts are over and rose buds are swelling | ✅ supported as a traditional cue (Ohio State via Ask Extension; NC State calls it folklore but agrees on timing for repeat bloomers) | https://ask2.extension.org/kb/faq.php?id=890273 (excerpt); https://jackson.ces.ncsu.edu/news/when-to-prune-roses/ (excerpt) |
| 4 | In Ruse, forsythia usually flowers in late March | ❓ not confirmed. I found no phenology data for north Bulgaria. The March mean of 7.6 °C makes late March to early April plausible, but a March record low of −18 °C shows hard frost can still come after it. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 5 | Winter protection in late November, after the first frosts and before the soil freezes | ✅ supported. Extension sources say to mound after the first hard frosts, before the ground freezes (Missouri: December). Ruse's mean minimum crosses 0 °C between November (3.9) and December (−1.1). | https://extension.missouri.edu/news/winterize-roses-in-december (excerpt); https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters (excerpt); https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 6 | About 2 °C colder spring ≈ half a month later | ⚠️ differs. Ruse's spring warms about 5.5 °C a month (Mar 7.6 → Apr 13.3 → May 18.7), so 2 °C is about 11 days and half a month is about 2.7 °C. Phenology studies give about 4–6 days of delay per °C (recently 2.3–4), so 2 °C is about 5–12 days. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria; https://www.eea.europa.eu/ds_resolveuid/IND-192-en (excerpt); https://link.springer.com/article/10.1038/nature15402 (excerpt) |

### Suggested changes (calendar guide)
1. Change "около 2 °C" to "около 2,5–3 °C по-студена пролет ≈ половин месец по-късно", or keep 2 °C and say "около седмица и половина". Also check that the shift computed in Профил („Място“, `src/lib/guides/calendar.ts`) uses the same threshold.
2. "Последните слани… в средата на април": reword to "до средата на април" ("by mid-April"). That keeps the safe date without claiming it is the average.
3. Forsythia: add that a hard frost can still come after it flowers, so cover can go back on.

### Calendar tasks (`calendar.yaml`)
| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Jan: check winter cover after wind or a thaw | ✅ supported. Illinois warns mounds erode over winter. | https://extension.illinois.edu/roses/care (excerpt) |
| 2 | Jan: shake heavy snow off climbers and tall roses | ❓ not confirmed (common sense; no source) | — |
| 3 | Jan: browse catalogues, list roses for spring | — opinion, skipped | — |
| 4 | Feb: clean and sharpen pruning tools | — general, skipped | — |
| 5 | Feb: order bare-root roses for spring planting | ✅ supported. Illinois says to schedule delivery close to planting. | https://extension.illinois.edu/roses/selecting-rose-plants (excerpt) |
| 6 | Feb late: plant bare-root roses on mild days without frost | ✅ supported with caution. RHS allows late winter if the soil is not frozen or waterlogged. In Ruse the February mean minimum is −1.3 °C, so suitable days are few. | https://www.rhs.org.uk/plants/roses/planting (excerpt); https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 7 | Mar early: prepare soil, dig, add compost | ✅ supported (general) | https://extension.illinois.edu/roses/planting (excerpt) |
| 8 | Mar late: prune repeat-flowering roses when the forsythia flowers | ✅ supported as a cue; ❓ for the late-March timing in Ruse (see calendar #4) | https://ask2.extension.org/kb/faq.php?id=890273 (excerpt) |
| 9 | Mar late: start uncovering gradually once hard frosts are over | ✅ supported. Gradual is right: the March record low is −18 °C. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 10 | Mar late: plant bare-root once soil has thawed and isn't muddy | ✅ supported | https://www.rhs.org.uk/plants/roses/planting (excerpt) |
| 11 | Apr early: remove the last cover, spread the mound | ✅ supported, though "early April" comes before the mid-April last-frost date in calendar.md. Consistent enough: mounds come off once the buds break. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 12 | Apr: compost and first rose feed | ✅ supported (spring feeding at bud break) | https://yardandgarden.extension.iastate.edu/how-to/rose-care-season (excerpt) |
| 13 | Apr late: check young tips for aphids | ✅ supported (general; aphids on new growth in spring) | https://yardandgarden.extension.iastate.edu/how-to/pests-and-disease-roses (excerpt) |
| 14 | Apr: tie new long canes of climbers and ramblers horizontally | ❓ not confirmed (standard practice; no source opened) | — |
| 15 | May: check for black spot and powdery mildew, remove affected leaves | ✅ supported | https://extension.illinois.edu/roses/managing-diseases-and-pests (excerpt) |
| 16 | May early: mulch before the heat | ✅ supported (general) | https://hunterdon.njaes.rutgers.edu/garden/articles/summer-rose-care/ (excerpt) |
| 17 | May late: first roses for the vase, early morning | ✅ supported. Ruse's May mean of 18.7 °C fits a late-May first flush. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 18 | Jun: deadhead so the rose flowers again | ✅ supported | https://ucanr.edu/blog/spill-beans/article/rose-deadheading (excerpt) |
| 19 | Jun: water deeply and seldom, early morning, at the root | ✅ supported (general; UC IPM blocked) | https://ipm.ucanr.edu/home-and-landscape/roses-cultural-practices-and-weed-control/ (excerpt) |
| 20 | Jun early: feed after the first flush | ❓ not confirmed. Repeat feeding through summer is supported, but I found no source that ties it to the end of the first flush. | https://yardandgarden.extension.iastate.edu/how-to/rose-care-season (excerpt) |
| 21 | Jun late: softwood cuttings from shoots that have just flowered | ✅ supported | see cuttings #4 |
| 22 | Jun late: prune once-flowering roses (ramblers, gallicas, damasks, albas, centifolias, mosses) right after flowering | ✅ supported | https://jackson.ces.ncsu.edu/news/when-to-prune-roses/ (excerpt) |
| 23 | Jul: water regularly and deeply in the heat, best in the morning | ✅ supported (general) | as 19 |
| 24 | Jul early: last fertiliser; no nitrogen after mid-July | ✅ supported, and conservative. Sources say stop 6–8 weeks before the first frost. Ruse's first frosts come around late October, so early September would still do. | https://yardandgarden.extension.iastate.edu/how-to/rose-care-season (excerpt); https://libguides.nybg.org/winterroses (excerpt) |
| 25 | Jul: remove faded blooms and diseased leaves | ✅ supported | as 18 |
| 26 | Aug: keep watering in dry weather, top up mulch | ✅ supported (general). Ruse's August rainfall is 62 mm against a 24.8 °C mean. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 27 | Aug: watch for spider mites and powdery mildew in hot weather | ✅ supported. Mites thrive in hot, dry weather; mildew favours about 27 °C with moderate humidity. | https://extension.arizona.edu/sites/default/files/2024-08/az1528.pdf (excerpt); https://extension.okstate.edu/fact-sheets/diseases-of-roses (excerpt) |
| 28 | Aug late: plan beds, choose roses for autumn planting | — planning, skipped | — |
| 29 | Sep: stop deadheading so the canes ripen | ✅ supported. Stop about 6 weeks before the first hard frost (Ruse: about November). | https://chicagobotanic.org/plantinfo/winter_rose_preparation (excerpt); https://libguides.nybg.org/winterroses (excerpt) |
| 30 | Sep: water less | ✅ supported. September is Ruse's driest month (32 mm), but it is also cooler and helps the canes harden. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 31 | Sep late: semi-ripe cuttings from this year's canes | ⚠️ timing is fine, but it is inconsistent with the cuttings guide. The guide's outdoor method is for ripe cuttings taken after leaf fall (Oct–Nov in Ruse). Semi-ripe cuttings normally go under cover. | https://www.rhs.org.uk/propagation/hardwood-cuttings (excerpt) |
| 32 | Oct: gather and remove fallen diseased leaves | ❓ not confirmed from an opened page. It is standard black-spot sanitation (UC IPM), but the hosts were blocked. | https://ipm.ucanr.edu/home-and-landscape/roses-diseases-and-abiotic-disorders/ (blocked) |
| 33 | Oct late: plant new roses, autumn is the best time in Ruse | ✅ supported with a caveat. RHS favours autumn; Ruse's hot, dry summers favour root growth in autumn. UMN prefers spring in very cold climates, but Ruse is milder, and the mounding step covers the risk. | https://www.rhs.org.uk/plants/roses/planting (excerpt); https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 34 | Oct late: if autumn is dry, water deeply once | ✅ supported. UMN advises deep watering in autumn; Ruse's October rainfall is 34 mm. | https://extension.umn.edu/node/181116 (excerpt) |
| 35 | Oct: spread compost around roses for winter | ✅ supported (general) | https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters (excerpt) |
| 36 | Nov early: finish autumn planting while the soil is warm | ✅ supported. The November mean is 7.0 °C; RHS allows planting until the ground freezes. | https://en.wikipedia.org/wiki/Ruse,_Bulgaria |
| 37 | Nov late: mound soil or compost over the base after the first frosts | ✅ supported. Extension sources give mounds of 10–12 in (25–30 cm). | https://extension.psu.edu/protecting-your-roses-through-pennsylvania-winters (excerpt); https://extension.illinois.edu/roses/care (excerpt) |
| 38 | Nov: shorten very long canes that wind would break by a third | ❓ not confirmed (common practice; no source opened) | — |
| 39 | Nov late: wrap tender varieties and standards in fleece | ✅ supported (standards need extra protection) | https://yardandgarden.extension.iastate.edu/faq/how-do-i-over-winter-tree-rose (excerpt) |
| 40 | Dec early: finish mounding and covering before the soil freezes | ✅ supported | https://extension.missouri.edu/news/winterize-roses-in-december (excerpt) |
| 41 | Dec late: check cover after storms and hard frost | ✅ supported | as 1 |
| 42 | Dec: note in the journal how each rose did | — opinion, skipped | — |

### Suggested changes (calendar.yaml)
1. Month 9, late: either change the task to ripe cuttings in month 10 late or month 11 early, after leaf fall, or say "в саксия под бутилка" for semi-ripe cuttings, so it matches the cuttings guide's methods.
2. Month 7, early: "no nitrogen after mid-July" is safe. If the author wants more autumn flowers, early August would also work (6–8 weeks before first frost). This is optional.
3. Month 6, early, "feed after first flush": this is common practice but I found no source; keep it.

### Sources that could not be reached
Refused by the session's network (host not allowed): www.rhs.org.uk, fps.ucdavis.edu, ucanr.edu (and ipm.ucanr.edu), rose.org, extension.psu.edu, extension.umn.edu, extension.illinois.edu, yardandgarden.extension.iastate.edu, hgic.clemson.edu, extension.missouri.edu, extension.unh.edu, lancaster.unl.edu, extension.colostate.edu, extension.oregonstate.edu, content.ces.ncsu.edu, www.purdue.edu, ipm.missouri.edu, extension.wvu.edu, hort.extension.wisc.edu, ag.umass.edu, aggie-horticulture.tamu.edu, libanswers.nybg.org, bg.wikipedia.org, www.meteo.bg (NIMH), www.stringmeteo.com. For these, the evidence above is the search engine's excerpt of the page. No source for Ruse's average last-frost date or forsythia flowering dates was found at all.
