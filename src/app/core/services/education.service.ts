import { Injectable } from '@angular/core';

export type EducationCategoryKey = 'cycle' | 'tips' | 'wellness';

export interface EducationTopic {
  id: string;
  title: string;
  subtitle: string;
  content: string[];
  categoryKey?: EducationCategoryKey;
  readTimeMinutes?: number;
  quickTips?: string[];
}

@Injectable({
  providedIn: 'root',
})
export class EducationService {
  private topics: EducationTopic[] = [
    {
      id: 'cycle-decoding-period-blood-color',
      title: 'Decoding Period Blood Color',
      subtitle: 'What the color of your period blood may indicate',
      content: [
        'Did you know the color of your period blood can change from day to day and cycle to cycle? It serves as a vital health sign. Bright red blood is typical at the start of your cycle when the flow is heaviest, indicating fresh blood is shedding quickly.',
        'Dark brown or black blood usually appears at the very beginning or end of your period. This is simply older blood that has taken longer to leave the uterus and has oxidized. Pink or watery discharge can sometimes indicate low estrogen levels or spotting, while gray discharge may be a sign of infection and should be checked by a doctor.',
      ],
      categoryKey: 'cycle',
      readTimeMinutes: 2,
      quickTips: [
        'Bright red usually indicates a heavy, active flow.',
        "Brown/Black is normal for the start or end of a period (it's just oxidation!).",
        'Orange or gray discharge with a strong odor may indicate an infection.',
        'Consult a doctor if you bleed heavily between periods.',
      ],
    },
    {
      id: 'cycle-the-ovulation-window',
      title: 'The Ovulation Window',
      subtitle: 'Understanding ovulation timing and fertility signs',
      content: [
        'Ovulation is the main event of the menstrual cycle, even if menstruation gets all the attention. It is the short window—usually lasting 12 to 24 hours—when the ovary releases an egg. However, the "fertile window" is actually about 6 days long because sperm can survive inside the body for up to 5 days waiting for the egg.',
        'Recognizing this phase is crucial not just for pregnancy planning (or prevention), but for understanding your body. You might feel a sharp twinge on one side of your lower abdomen (called mittelschmerz) or notice your discharge becoming clear and stretchy like egg whites.',
      ],
      categoryKey: 'cycle',
      readTimeMinutes: 2,
      quickTips: [
        'Ovulation usually happens 14 days before your next period starts.',
        '"Egg white" cervical mucus is a key sign of high fertility.',
        'Libido often peaks during this window due to testosterone and estrogen spikes.',
        'Tracking basal body temperature can help confirm if ovulation occurred.',
      ],
    },
    {
      id: 'cycle-irregular-cycles-causes-myths',
      title: 'Irregular Cycles: Causes & Myths',
      subtitle: 'Why cycles vary and when to get checked',
      content: [
        'An "irregular" period is one that is shorter than 21 days, longer than 35 days, or varies significantly from month to month. While teenagers often have irregular cycles for the first few years after menarche, persistent irregularity in adulthood can signal underlying issues.',
        "Common causes include stress, extreme exercise, significant weight changes, or hormonal imbalances like Polycystic Ovary Syndrome (PCOS) or thyroid issues. It's a myth that every healthy cycle is exactly 28 days; consistency is what matters more than the specific number.",
      ],
      categoryKey: 'cycle',
      readTimeMinutes: 2,
      quickTips: [
        'Occasional irregularity due to high stress or travel is normal.',
        "Missing three periods in a row (amenorrhea) requires a doctor's visit.",
        'Hormonal birth control can mask the signs of an irregular natural cycle.',
        'Sudden changes in cycle length should be tracked and discussed with a pro.',
      ],
    },
    {
      id: 'cycle-the-role-of-hormones-estrogen-vs-progesterone',
      title: 'The Role of Hormones: Estrogen vs. Progesterone',
      subtitle: 'How hormones shape your symptoms and cycle phases',
      content: [
        'Your cycle is a dance between two major hormones. Estrogen is the dominant hormone in the first half of your cycle (Follicular Phase). It builds up the uterine lining and is often associated with higher energy, clearer skin, and better mood.',
        'Progesterone takes over in the second half (Luteal Phase) after ovulation. Its job is to stabilize the uterine lining for a potential pregnancy. If no pregnancy occurs, progesterone drops, triggering your period. High progesterone can be responsible for bloating and breast tenderness, while the drop in both hormones causes PMS.',
      ],
      categoryKey: 'cycle',
      readTimeMinutes: 2,
      quickTips: [
        'Estrogen = "Grow and Go" (energy and lining growth).',
        'Progesterone = "Slow and Stabilize" (calming but can cause bloating).',
        'A sudden drop in both hormones triggers menstruation.',
        'Hormonal imbalances can often be managed with diet and lifestyle changes.',
      ],
    },
    {
      id: 'cycle-perimenopause-and-cycle-changes',
      title: 'Perimenopause and Cycle Changes',
      subtitle: 'What to expect as hormones shift in your 30s–40s',
      content: [
        'Perimenopause is the transition period leading up to menopause, and it can start as early as your mid-30s or 40s. During this time, your ovaries gradually produce less estrogen. You might notice your cycles becoming shorter, longer, or skipping entirely.',
        "The flow might also change, becoming surprisingly heavy or very light. These fluctuations are normal parts of the aging process, but they can be confusing if you aren't expecting them. It is still possible to get pregnant during perimenopause, though fertility is declining.",
      ],
      categoryKey: 'cycle',
      readTimeMinutes: 2,
      quickTips: [
        'Cycle length often shortens (e.g., 28 days to 25 days) initially.',
        'Skipped periods become more common as you get closer to menopause.',
        'PMS symptoms may worsen during this transition due to hormonal erraticism.',
        'Keep tracking your cycle to help your doctor distinguish perimenopause from other issues.',
      ],
    },
    {
      id: 'tips-managing-iron-deficiency',
      title: 'Managing Iron Deficiency',
      subtitle: 'How heavy periods can affect iron and energy',
      content: [
        'Heavy periods (menorrhagia) are a leading cause of iron-deficiency anemia in women. When you lose a significant amount of blood monthly, your iron stores can deplete faster than you can replace them, leading to fatigue, weakness, pale skin, and dizziness.',
        'To combat this, focus on iron-rich foods during and after your period. There are two types of iron: heme (from animal products like red meat) and non-heme (from plants like spinach and lentils). Heme iron is absorbed more easily, but Vitamin C helps your body absorb non-heme iron better.',
      ],
      categoryKey: 'tips',
      readTimeMinutes: 2,
      quickTips: [
        'Pair plant-based iron (spinach/beans) with Vitamin C (citrus/peppers) for better absorption.',
        'Avoid drinking coffee or tea with meals, as tannins block iron absorption.',
        'If you feel constantly exhausted, ask for a ferritin blood test.',
        'Cooking in a cast-iron skillet can add small amounts of iron to your food.',
      ],
    },
    {
      id: 'tips-period-hygiene-options-explained',
      title: 'Period Hygiene Options Explained',
      subtitle: 'Pads, tampons, cups, discs, and period underwear',
      content: [
        'Gone are the days when pads and tampons were the only choices. Today, there are sustainable and comfortable options for everyone. Menstrual cups and discs are reusable silicone devices that collect blood rather than absorbing it. They can be worn for up to 12 hours and are eco-friendly.',
        'Period panties are another great option; they look like regular underwear but have built-in absorbent layers. They are excellent for lighter days or as a backup to cups. Choosing the right product depends on your flow, lifestyle, and comfort level with internal versus external products.',
      ],
      categoryKey: 'tips',
      readTimeMinutes: 2,
      quickTips: [
        'Wash hands thoroughly before changing any menstrual product.',
        'Change tampons every 4-8 hours to prevent Toxic Shock Syndrome (TSS).',
        'Menstrual cups lessen waste and can save money over time.',
        'Period panties are great for "free bleeding" comfort at night.',
      ],
    },
    {
      id: 'tips-combating-period-bloating',
      title: 'Combating Period Bloating',
      subtitle: 'Why bloating happens and how to reduce puffiness',
      content: [
        'Period bloating is caused by changes in progesterone and estrogen levels, which cause your body to retain more water and salt. It usually starts a few days before your period and subsides once menstruation begins.',
        "While you can't stop the hormones, you can manage the reaction. Paradoxically, drinking more water helps flush out retained fluid. Reducing sodium intake is also crucial, as salt holds onto water. Potassium-rich foods like bananas can help counterbalance sodium levels and reduce the puffiness.",
      ],
      categoryKey: 'tips',
      readTimeMinutes: 2,
      quickTips: [
        'Avoid salty snacks and processed foods the week before your period.',
        'Eat potassium-rich foods like bananas, avocados, and sweet potatoes.',
        'Stay active—sweating helps release excess fluid.',
        'Avoid carbonated drinks, which can trap gas in the belly.',
      ],
    },
    {
      id: 'tips-dealing-with-breast-tenderness',
      title: 'Dealing with Breast Tenderness',
      subtitle: 'Simple ways to ease luteal-phase breast soreness',
      content: [
        'Cyclical breast pain (mastalgia) is very common in the luteal phase. As progesterone rises to prepare milk glands for a potential pregnancy, breasts can feel swollen, heavy, or sore. This usually resolves as soon as your period starts.',
        'To manage the discomfort, support is key. Wearing a supportive sports bra, even while sleeping, can reduce movement and pain. Limiting caffeine is also frequently recommended, as caffeine can dilate blood vessels and potentially worsen breast sensitivity for some people.',
      ],
      categoryKey: 'tips',
      readTimeMinutes: 2,
      quickTips: [
        'Wear a supportive bra (avoid underwires if they dig in) when tender.',
        'Reduce caffeine intake (coffee, soda, chocolate) before your period.',
        'A warm compress or shower can soothe the soreness.',
        'Vitamin E or Evening Primrose Oil supplements help some people (ask a doctor first).',
      ],
    },
    {
      id: 'tips-how-to-talk-to-your-doctor',
      title: 'How to Talk to Your Doctor',
      subtitle: 'Advocate for yourself with symptoms and tracking data',
      content: [
        'Many people suffer in silence because they are told painful periods are "normal." While some discomfort is common, pain that stops you from going to school or work is not normal. Conditions like Endometriosis and PCOS often go undiagnosed for years.',
        'When you see a doctor, come prepared. Bring your cycle tracking log showing dates and symptoms. Be specific about pain levels (e.g., "The pain is an 8/10 and makes me vomit"). Don\'t be afraid to advocate for yourself or seek a second opinion if your pain is dismissed.',
      ],
      categoryKey: 'tips',
      readTimeMinutes: 2,
      quickTips: [
        'Track symptoms for at least 3 cycles before your appointment.',
        'Be honest about sexual history and lifestyle habits.',
        'Ask specifically: "Could this be Endometriosis or PCOS?"',
        'If you feel unheard, it is okay to switch doctors.',
      ],
    },
    {
      id: 'wellness-cycle-syncing-your-workouts',
      title: 'Cycle Syncing Your Workouts',
      subtitle: 'Match exercise intensity to your cycle phases',
      content: [
        'Cycle syncing involves tailoring your exercise intensity to your hormonal phases. During the first half of your cycle (Follicular phase), estrogen gives you higher energy and pain tolerance. This is the best time for HIIT, heavy lifting, and intense cardio.',
        'In the second half (Luteal phase), as progesterone rises, your body temperature increases and your endurance may dip. Pushing too hard here can increase cortisol (stress hormone). This is the time to switch to steady-state cardio, Pilates, or yoga. During menstruation, stick to walking or gentle stretching if you feel tired.',
      ],
      categoryKey: 'wellness',
      readTimeMinutes: 2,
      quickTips: [
        'Follicular Phase: Go for personal bests (HIIT, Running, Weights).',
        'Ovulation: Peak energy—great for group classes or high intensity.',
        'Luteal Phase: Lower intensity strength training or Pilates.',
        'Menstruation: Rest, yin yoga, or light walking.',
      ],
    },
    {
      id: 'wellness-mood-swings-and-mental-health',
      title: 'Mood Swings and Mental Health',
      subtitle: 'How hormones affect mood and what can help',
      content: [
        "It's not \"just in your head\"—hormones directly impact brain chemistry. Estrogen boosts serotonin (the happiness hormone) and dopamine, which is why you might feel great mid-cycle. As these drop before your period, so do your \"happy chemicals,\" leading to irritability or sadness.",
        'For some, this drop causes Premenstrual Dysphoric Disorder (PMDD), a severe form of PMS that includes depression and anxiety. Prioritizing mental health during your luteal phase is vital. Schedule lighter work days if possible and practice patience with yourself.',
      ],
      categoryKey: 'wellness',
      readTimeMinutes: 2,
      quickTips: [
        'Track your mood to separate hormonal shifts from situational stress.',
        'Get sunlight exposure in the morning to boost serotonin naturally.',
        'Reduce sugar intake, which can cause mood crashes.',
        'If mood swings severely impact your life/relationships, screen for PMDD.',
      ],
    },
    {
      id: 'wellness-skin-care-by-the-cycle',
      title: 'Skin Care by the Cycle',
      subtitle: 'Why skin changes happen and how to adjust your routine',
      content: [
        'Your skin changes throughout the month. During ovulation, high estrogen usually gives you a "glow" and keeps skin hydrated. However, in the luteal phase (pre-period), progesterone stimulates oil production, and testosterone becomes relatively higher.',
        'This combination often leads to hormonal acne, typically along the jawline and chin. During this phase, switch to a salicylic acid cleanser to keep pores clear. During menstruation, your skin might be dry and sensitive due to low hormones, so focus on hydration and soothing ingredients like hyaluronic acid.',
      ],
      categoryKey: 'wellness',
      readTimeMinutes: 2,
      quickTips: [
        'Ovulation: You glow! Stick to basic maintenance.',
        'Luteal Phase (Pre-period): Use clay masks or salicylic acid to fight oil.',
        'Menstruation: Focus on hydration and moisturizing.',
        'Avoid trying harsh new products right before your period (skin is sensitive).',
      ],
    },
    {
      id: 'wellness-the-period-poop-phenomenon',
      title: 'The "Period Poop" Phenomenon',
      subtitle: 'Why digestion can change before and during your period',
      content: [
        'Digestive changes during your period are very real. The same chemicals that cause your uterus to contract and shed its lining—called prostaglandins—can leak into the bowels. This causes the intestines to contract too, leading to looser stools or diarrhea during the first few days of your period.',
        'Conversely, high progesterone before your period can slow digestion down, causing constipation in the days leading up to the bleed. Eating fiber-rich foods and staying hydrated helps regulate these extremes.',
      ],
      categoryKey: 'wellness',
      readTimeMinutes: 2,
      quickTips: [
        'Prostaglandins cause uterine cramps AND bowel contractions.',
        'Increase fiber intake before your period to prevent constipation.',
        'Avoid spicy or greasy foods during your period to settle the stomach.',
        'Probiotics or yogurt can help balance gut health all month long.',
      ],
    },
    {
      id: 'wellness-sleep-hygiene-the-cycle',
      title: 'Sleep Hygiene & The Cycle',
      subtitle: 'Why sleep can be harder after ovulation and what to do',
      content: [
        'Your body temperature naturally rises by about 0.5 to 1 degree after ovulation due to progesterone. While this seems small, it can make it harder to fall asleep or stay asleep, as the body needs to be cool to rest deeply. This is why insomnia is a common PMS symptom.',
        "Additionally, lower levels of melatonin (the sleep hormone) can occur during the luteal phase. To combat this, keep your bedroom cooler than usual in the week before your period. A warm bath before bed can also help, as the rapid cool-down afterward signals your body it's time to sleep.",
      ],
      categoryKey: 'wellness',
      readTimeMinutes: 2,
      quickTips: [
        'Lower the thermostat or use a fan during your luteal phase.',
        'Avoid blue light (phones/screens) 1 hour before bed to protect melatonin.',
        'Magnesium supplements (glycinate) can help with sleep and muscle relaxation.',
        'Stick to a consistent wake-up time, even on weekends.',
      ],
    },
  ];

  private loaded = false;
  private loading: Promise<void> | null = null;

  async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    if (this.loading) return this.loading;

    this.loading = this.loadFromAssets();
    await this.loading;
    this.loaded = true;
    this.loading = null;
  }

  private async loadFromAssets(): Promise<void> {
    try {
      // If topics are already embedded in code (our desired source of truth), don't overwrite them.
      // Only attempt loading from assets when the service still has the old fallback content.
      if (this.topics.length && this.topics[0]?.id !== 'cycle-basics') return;

      const res = await fetch('assets/learn_data.md');
      if (!res.ok) return;

      const text = await res.text();
      const parsed = parseLearnMarkdown(text);
      if (parsed.length) {
        this.topics = parsed;
      }
    } catch {
      // Keep fallback topics
    }
  }

  listTopics(): EducationTopic[] {
    return [...this.topics];
  }

  getTopicById(id: string): EducationTopic | null {
    return this.topics.find(t => t.id === id) ?? null;
  }
}

function parseLearnMarkdown(md: string): EducationTopic[] {
  const lines = md.split(/\r?\n/);
  const topics: EducationTopic[] = [];

  let categoryKey: EducationCategoryKey | undefined;

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i] ?? '';
    const line = raw.trim();

    const catMatch = line.match(/^###\s+\*\*Category:\s+(.+?)\*\*$/);
    if (catMatch) {
      const label = catMatch[1].trim().toLowerCase();
      if (label === 'your cycle') categoryKey = 'cycle';
      else if (label === 'health tips') categoryKey = 'tips';
      else if (label === 'wellness') categoryKey = 'wellness';
      else categoryKey = undefined;
      i += 1;
      continue;
    }

    const titleMatch = line.match(/^\*\*(\d+)\.\s+(.+?)\*\*$/);
    if (!titleMatch) {
      i += 1;
      continue;
    }

    const title = titleMatch[2].trim();
    i += 1;

    // Read time line (optional)
    let readTimeMinutes: number | undefined;
    while (i < lines.length && !(lines[i] ?? '').trim().length) i += 1;
    const maybeRead = (lines[i] ?? '').trim();
    const readMatch = maybeRead.match(/^\*Read time:\s*(\d+)\s*mins\*$/i);
    if (readMatch) {
      readTimeMinutes = Number(readMatch[1]);
      i += 1;
    }

    const paragraphs: string[] = [];
    const quickTips: string[] = [];
    let buf = '';

    const flushBuf = (): void => {
      const v = buf.trim();
      if (v.length) paragraphs.push(v);
      buf = '';
    };

    // Body until quick tips or next article/category
    while (i < lines.length) {
      const l = (lines[i] ?? '').trim();

      if (l.match(/^###\s+\*\*Category:/)) break;
      if (l.match(/^\*\*\d+\./)) break;
      if (l === '---') {
        i += 1;
        continue;
      }

      if (l.includes('**💡 Quick Tips**')) {
        flushBuf();
        i += 1;
        // parse tip bullets
        while (i < lines.length) {
          const tl = (lines[i] ?? '').trim();
          if (tl.match(/^###\s+\*\*Category:/)) break;
          if (tl.match(/^\*\*\d+\./)) break;
          if (tl === '---') {
            i += 1;
            continue;
          }
          const tipMatch = tl.match(/^(?:•|-)\s*(.+)$/);
          if (tipMatch) {
            const tip = tipMatch[1].trim();
            if (tip.length) quickTips.push(tip);
          }
          i += 1;
        }
        break;
      }

      if (!l.length) {
        flushBuf();
        i += 1;
        continue;
      }

      buf = buf.length ? `${buf} ${l}` : l;
      i += 1;
    }
    flushBuf();

    const subtitle = makeSubtitle(paragraphs[0] ?? '');
    topics.push({
      id: slugify(`${categoryKey ?? 'learn'}-${title}`),
      title,
      subtitle,
      content: paragraphs,
      categoryKey,
      readTimeMinutes,
      quickTips: quickTips.length ? quickTips : undefined,
    });
  }

  return topics;
}

function makeSubtitle(text: string): string {
  const t = text.trim();
  if (!t.length) return '';
  if (t.length <= 90) return t;
  return `${t.slice(0, 90).trim()}…`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}
