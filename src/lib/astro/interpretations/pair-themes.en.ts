import type { PointKey } from "../types";

const PAIR_THEMES_EN: Partial<Record<string, string>> = {
  "moon-sun":
    "The link between what you want to become (Sun) and what you need to feel good (Moon). In practice, it is the agreement or disagreement between your ambitions and your emotional comfort: wanting a demanding career but needing lots of family time, for example. When the two get along, you feel coherent; when they clash, you feel you must choose between succeeding and being well.",
  "mercury-sun":
    "The link between who you are and how you think and speak. Since Mercury always stays close to the Sun in the sky, this contact is almost always a conjunction: your way of expressing yourself closely matches your personality. In practice, you talk a lot about what you care about, and easily take criticism of your ideas as criticism of yourself.",
  "sun-venus":
    "The link between self-assertion and pleasure, taste and the way you love. Since Venus stays close to the Sun, this contact is almost always a conjunction or a minor aspect. In practice, it says whether you feel lovable by being yourself: you may have natural charm and love beautiful things, but also try to please so much that you avoid conflict.",
  "mars-sun":
    "The link between what you want and your ability to act on it. In practice, it is the difference between having a plan and actually carrying it out: when these planets get along, wanting and doing go together; when they clash, you may be impatient and quick to anger, or know what you want without managing to start.",
  "jupiter-sun":
    "The link between personality and self-confidence, luck and the urge to think big. In practice, this contact often brings optimism and generosity. In tension, it can push you to overpromise, overestimate yourself or overdo things; in harmony, it helps you seize opportunities at the right time.",
  "saturn-sun":
    "The link between personality and a sense of limits, duty and authority. In practice, this contact often speaks of your relationship with your father or authority figures, and how fast self-confidence is built. In tension, you may feel never good enough and work very hard to prove yourself; in harmony, you have seriousness, reliability and lasting success.",
  "asc-sun":
    "The link between who you are deep down (Sun) and the image you give at first (Ascendant). In practice, when these two points agree, people see you as you feel; when they clash, you may feel misunderstood, or play a role at first before showing who you really are.",
  "mc-sun":
    "The link between personality and career, life direction and reputation. In practice, this contact says whether your work lets you express who you are. In harmony, your calling comes naturally; in tension, you may feel cramped in your professional role or face hard choices between public life and personal needs.",
  "mercury-moon":
    "The link between emotions and thinking. In practice, this contact says whether you talk easily about what you feel, and how much mood shapes your reasoning. In harmony, you find the right words for emotions; in tension, you may overthink, react in the heat of the moment, or analyse everything to avoid feeling.",
  "moon-venus":
    "The link between the need for emotional security and the way you love and enjoy yourself. In practice, this contact often brings gentleness, a taste for comfort and a need for tenderness. In tension, you may confuse love with the need for reassurance, or seek comfort in food or shopping; in harmony, you know how to create a warm atmosphere.",
  "mars-moon":
    "The link between emotions and how you react. In practice, this contact says whether you act immediately under the sway of emotion. In tension, you may flare up quickly, be irritable when tired, or struggle to stay calm at home; in harmony, you have emotional courage and defend loved ones with energy.",
  "jupiter-moon":
    "The link between the need for security and trust in life. In practice, this contact often brings generosity, good spirits and an ability to feel well supported. In tension, you may overdo things, with food, promises or emotions; in harmony, you know how to reassure yourself and others.",
  "moon-saturn":
    "The link between emotional needs and restraint, control, fear of going without. In practice, this contact often speaks of what you learned as a child: was it okay to need others? In tension, you may hide emotions, struggle to ask for help or feel alone even when surrounded; in harmony, you are stable, reliable and emotionally mature.",
  "asc-moon":
    "The link between what you feel and the image you give on first contact. In practice, in harmony, you show emotions easily and seem approachable; in tension, your front may differ from what you feel, seeming distant when you are moved, or showing your mood more than you would like.",
  "mercury-venus":
    "The link between thinking and taste, between speech and gentleness. Since these planets stay close in the sky, the contact is almost always harmonious or subtle. In practice, you often speak tactfully, have a way with words, and may be gifted for writing, sales, negotiation or anything requiring graceful persuasion.",
  "mars-mercury":
    "The link between thinking and acting, between talking and doing. In practice, this contact gives a quick mind, direct speech and a taste for debate. In tension, you may be curt, interrupt, argue easily or speak before thinking; in harmony, you decide fast and defend your ideas effectively.",
  "jupiter-mercury":
    "The link between detail and the big picture. In practice, this contact says whether you can move from the concrete to big ideas. In harmony, you learn easily, teach well and have an open mind; in tension, you may generalise too fast, promise without checking, or get lost in too many projects at once.",
  "mercury-saturn":
    "The link between thinking and rigour. In practice, this contact gives a serious, structured mind capable of concentration. In tension, you may doubt your intelligence, fear expressing yourself badly or dwell on negative thoughts; in harmony, you are precise, methodical and think before speaking.",
  "mars-venus":
    "The link between love and desire, between what attracts you and what you pursue. In practice, this contact speaks of seduction, sensuality and how you experience attraction. In harmony, desire and tenderness go together; in tension, you may live passionate but conflict-ridden relationships, or be drawn to people who are not right for you.",
  "jupiter-venus":
    "The link between pleasure and abundance. In practice, this contact often brings generosity, a taste for celebration and the good life, and some luck in love or money. In tension, you may overindulge, overspend or idealise a relationship; in harmony, you know how to enjoy life without guilt.",
  "saturn-venus":
    "The link between wanting to love and fearing you will not be loved. In practice, this contact often makes you careful in love: you take your time, test the relationship, may feel not good enough. In tension, it can hold back tenderness or attract cold relationships; in harmony, love is serious, faithful and solid over time.",
  "jupiter-mars":
    "The link between action and ambition. In practice, this contact gives energy, enthusiasm and a taste for entrepreneurship or sport. In tension, you may rush, take too many risks or overestimate yourself; in harmony, you easily turn ideas into concrete results.",
  "mars-saturn":
    "The link between drive and limits. In practice, it is like pressing the accelerator and the brake at the same time. In tension, you may feel frustration, suppressed anger or a sense of being blocked; in harmony, you have remarkable stamina and discipline, able to see a long effort through.",
  "jupiter-saturn":
    "The link between the wish to grow and the need for security. These two planets form a cycle of about twenty years, shared by a whole generation. In practice, this contact says how you balance risk and caution: in tension, you swing between surges and brakes; in harmony, you build ambitiously but realistically.",

  // Pairs involving Uranus, Neptune or Pluto — the "generational planets".
  // Their slow orbits make them rare in an individual natal chart (usually
  // just a wide aspect, or a whole generation's shared conjunction), but
  // they show up constantly in TRANSITS to personal points. Without a pair
  // theme here, a Neptune, Uranus or Pluto transit read as a generic aspect
  // sentence, cut off from what that planet actually represents (rupture,
  // dissolution, transformation).
  "jupiter-neptune":
    "The link between confidence and ideals. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it brings imagination, compassion and an interest in spirituality or art. In tension, you may be too trusting or too idealistic; in harmony, you know how to inspire others.",
  "jupiter-pluto":
    "The link between ambition and power. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it can bring a strong will to succeed and have influence. In tension, you may want too much control; in harmony, you can lead large projects of transformation.",
  "jupiter-uranus":
    "The link between luck and change. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it brings a taste for innovation, sudden opportunities and original ideas. In tension, you may make decisions too abruptly; in harmony, you quickly seize new openings.",
  "mars-neptune":
    "The link between action and ideals, or imagination. In practice, this contact can bring a great ability to act for a cause or to help others. In tension, you may lack energy, get discouraged fast, act vaguely or be manipulated; in harmony, you put your energy at the service of a dream or a creation.",
  "mars-pluto":
    "The link between action and power, intensity. In practice, this contact gives very strong willpower and great resilience. In tension, there may be intense anger, power struggles or an all-or-nothing streak; in harmony, you have a strength of character able to overcome great difficulties.",
  "mars-uranus":
    "The link between action and the need for freedom. In practice, this contact gives fast reactions, daring and a taste for innovation. In tension, you may be impulsive, nervous, unpredictable, and have small accidents from rushing; in harmony, you react fast and find original solutions.",
  "mercury-neptune":
    "The link between thinking and imagination. In practice, this contact brings intuition, imagination and a talent for poetry, music or stories. In tension, you may be distracted, confused, forget details or believe false information; in harmony, you can express what is hard to put into words.",
  "mercury-pluto":
    "The link between thinking and depth. In practice, this contact gives a penetrating mind, able to grasp what is hidden, and great persuasive power. In tension, you may become obsessed with an idea, suspicious or hurtful with words; in harmony, you make an excellent investigator, researcher or psychologist.",
  "mercury-uranus":
    "The link between thinking and originality. In practice, this contact gives a quick, inventive mind that has sudden ideas and loves new technology. In tension, you may be nervous, scattered, or struggle with conventional methods; in harmony, you think fast and differently from others.",
  "moon-neptune":
    "The link between emotions and imagination. In practice, this contact brings great sensitivity, empathy and a rich imagination. In tension, you may absorb others' emotions, idealise loved ones or escape into dreams when things go wrong; in harmony, you have strong intuition and great compassion.",
  "moon-pluto":
    "The link between emotions and intensity. In practice, this contact brings very strong emotions and a great capacity to get through crises. In tension, you may experience jealousy, fear of loss, or a very intense bond with your mother; in harmony, you have an emotional strength that helps others get back on their feet.",
  "moon-uranus":
    "The link between emotions and the need for freedom. In practice, this contact brings sudden mood changes and a need for independence in emotional life. In tension, you may feel uneasy with attachment or go through abrupt breakups; in harmony, you are open, tolerant and adapt quickly to change.",
  "neptune-saturn":
    "The link between dreams and reality. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it says how you give concrete shape to your ideals. In tension, you may be disappointed by reality or doubt your dreams; in harmony, you know how to build something solid from an inspiration.",
  "neptune-sun":
    "The link between personality and imagination, sensitivity. In practice, this contact brings imagination, compassion and an attraction to art or spirituality. In tension, you may struggle to know who you are, lack energy, or idealise your father or an authority figure; in harmony, you inspire others and can put yourself in their shoes.",
  "neptune-venus":
    "The link between love and ideals. In practice, this contact brings strong romanticism, a great artistic sense and much compassion. In tension, you may idealise a partner, sacrifice yourself in love or be drawn to impossible relationships; in harmony, you experience tender love and have real talent for art or music.",
  "pluto-saturn":
    "The link between structure and transformation. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it touches how you experience authority, rules and collective crises. In tension, you may feel strong pressure or fears; in harmony, you have a great ability to rebuild after a crisis.",
  "pluto-sun":
    "The link between personality and power, intensity. In practice, this contact gives strong willpower, a magnetic presence and a capacity to transform yourself. In tension, you may have power struggles, notably with an authority figure, or want to control everything; in harmony, you have great strength of character and bounce back from anything.",
  "pluto-venus":
    "The link between love and intensity. In practice, this contact brings passionate, deep, transformative relationships. In tension, you may experience jealousy, possessiveness or relationships where one dominates the other; in harmony, you live an intense, sincere love able to weather hardship.",
  "saturn-uranus":
    "The link between tradition and change. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it says how you reconcile security and freedom. In tension, you may feel torn between wanting to change everything and fearing to lose what you have; in harmony, you know how to modernise without breaking everything.",
  "sun-uranus":
    "The link between personality and the need for freedom. In practice, this contact brings originality, independence and a taste for change. In tension, you may be rebellious, unpredictable or struggle with authority; in harmony, you own your difference and bring new ideas.",
  "uranus-venus":
    "The link between love and freedom. In practice, this contact brings a need for independence in relationships, sudden crushes and original tastes. In tension, you may struggle to commit or live unstable relationships; in harmony, you live free relationships that respect each person.",
  "asc-neptune":
    "The link between the image you give and imagination. In practice, you give off gentleness, sensitivity or mystery, and others easily project their dreams onto you. In tension, your image may be blurry or you may be misunderstood; in harmony, you have artistic charm and great empathy.",
  "asc-pluto":
    "The link between the image you give and intensity. In practice, you give off a strong, magnetic, sometimes intimidating presence. In tension, you may inspire wariness or want to control your image; in harmony, you impress and have a great capacity to reinvent yourself.",
  "asc-uranus":
    "The link between the image you give and originality. In practice, you seem different, independent, sometimes surprising. In tension, you may be unpredictable or nervous around others; in harmony, you own your individuality and attract people who love novelty.",
  "mc-neptune":
    "The link between career and ideals. In practice, you look for meaningful work, often linked to art, care, spirituality or media. In tension, your professional direction may stay unclear for a long time or your job may disappoint you; in harmony, you inspire others through your work.",
  "mc-pluto":
    "The link between career and power. In practice, you may have strong ambition, influence in your field, and go through major professional transformations. In tension, there may be conflicts with authority; in harmony, you can lead big changes in your field.",
  "mc-uranus":
    "The link between career and freedom. In practice, you need autonomy at work, and your career may change suddenly. In tension, hierarchy may be hard to bear; in harmony, you succeed in innovative or independent work.",
  "neptune-uranus":
    "The link between innovation and ideals. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it gives this generation a sensitivity to new technology, virtual worlds and collective ideals. It reads personally only when it touches a key point of the chart.",
  "neptune-pluto":
    "The link between ideals and deep transformation. This contact is very slow and shared by whole generations, even centuries. It reads personally only when it touches a key point of the chart.",
  "pluto-uranus":
    "The link between sudden change and deep transformation. This contact is shared by a whole generation; it becomes personal when it touches a key point of the chart. In practice, it marks periods of social upheaval. It reads personally only when it touches a key point of the chart.",

  "northNode-sun":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With the Sun, this direction runs through self-assertion: daring to be fully yourself, take your place and express your personality. In tension, you may hesitate between who you are and who you need to become; in harmony, you naturally move in the right direction.",
  "moon-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With the Moon, this direction runs through emotions and close bonds: learning to listen to your needs, create a home, care for others. In tension, you may cling to reassuring habits; in harmony, your sensitivity helps you move forward.",
  "mercury-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Mercury, this direction runs through learning, speaking, writing or teaching. In tension, you may doubt your ideas or stay in old ways of thinking; in harmony, learning and communicating move you forward.",
  "northNode-venus":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Venus, this direction runs through relationships, love, art or your relationship to pleasure. In tension, you may repeat old romantic patterns; in harmony, relationships and creativity help you grow.",
  "mars-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Mars, this direction runs through courage and action: daring to start, defending what you want. In tension, you may act impulsively or freeze; in harmony, action puts you on the right path.",
  "jupiter-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Jupiter, this direction runs through openness: travel, study, self-confidence and generosity. In tension, you may scatter yourself; in harmony, opportunities arrive at the right time.",
  "northNode-saturn":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Saturn, this direction runs through effort, discipline and responsibility. In tension, you may fear not measuring up; in harmony, perseverance builds solid success.",
  "northNode-uranus":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Uranus, this direction runs through change, originality and freedom. In tension, you may go through sudden upheavals; in harmony, you dare to leave the beaten path.",
  "neptune-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Neptune, this direction runs through intuition, compassion, art or spirituality. In tension, you may lack clarity about what you want; in harmony, inspiration guides you.",
  "northNode-pluto":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With Pluto, this direction runs through deep transformations, sometimes after crises. In tension, you may want to control everything; in harmony, you rebuild yourself stronger.",
  "asc-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With the Ascendant, this direction runs through how you present yourself and act in the world. In tension, you may feel torn between yourself and others; in harmony, you move forward simply by being yourself.",
  "mc-northNode":
    "The North Node points to a direction in life to develop, which often means stepping out of your habits. With the Midheaven, this direction runs through career and public life. In tension, you may hesitate between private life and vocation; in harmony, your work helps you grow.",

  "asc-mercury":
    "The link between the image you give and how you think and speak. In practice, you often introduce yourself through your ideas: you seem curious, quick and talkative. In tension, you may seem nervous or overly rational; in harmony, you communicate easily from first contact.",
  "mc-mercury":
    "The link between career and thinking, speech. In practice, your work often runs through communication, writing, teaching, sales or analysis. In tension, you may scatter yourself professionally; in harmony, you are recognised for your ideas.",
  "asc-venus":
    "The link between the image you give and charm. In practice, you seem pleasant, smiling, well-groomed, and put others at ease. In tension, you may try to please so much you forget yourself; in harmony, you have a natural charm that opens doors.",
  "mc-venus":
    "The link between career and taste, relationships. In practice, you may succeed in art, beauty, fashion, diplomacy or public relations, and are often liked at work. In tension, you may favour image over substance; in harmony, you succeed through your people skills.",
  "asc-mars":
    "The link between the image you give and energy, courage. In practice, you seem direct, dynamic, sporty, sometimes impatient. In tension, you may seem aggressive or react too fast; in harmony, your courage inspires trust.",
  "mars-mc":
    "The link between career and action. In practice, you are ambitious, enjoy professional challenges and may succeed in jobs requiring courage or initiative. In tension, there may be conflicts with superiors; in harmony, you drive your career forward with energy.",
  "asc-jupiter":
    "The link between the image you give and generosity, optimism. In practice, you seem open, warm and confident. In tension, you may overdo it or promise without delivering; in harmony, you easily attract goodwill and opportunities.",
  "jupiter-mc":
    "The link between career and growth. In practice, your career tends to develop well, with chances to progress, teach or work internationally. In tension, you may aim too high too fast; in harmony, you succeed through confidence and reputation.",
  "asc-saturn":
    "The link between the image you give and seriousness. In practice, you seem responsible, reserved, older than your age. In tension, you may seem cold or lack confidence at first; in harmony, your reliability inspires trust.",
  "mc-saturn":
    "The link between career and discipline. In practice, your career builds slowly but solidly, with significant responsibilities. In tension, you may feel strong pressure or delays; in harmony, you reach lasting success through perseverance.",
  "mc-moon":
    "The link between career and emotions. In practice, you may choose work linked to care, family, the public or food, and your professional life strongly affects your mood. In tension, balancing family and career may be hard; in harmony, you are valued for your sensitivity.",
  "asc-mc":
    "The link between the image you give and your life direction. These two points come from the house calculation, so their relationship depends mostly on the place of birth. In practice, they say whether your spontaneous way of acting serves your career goals.",
};

function pairKey(a: PointKey, b: PointKey): string {
  return [a, b].sort().join("-");
}

// isRomanticCodedPair (the set of flagged pairs) is locale-independent —
// reuse the one exported from pair-themes.ts rather than duplicating it.
export function getPairThemeEn(a: PointKey, b: PointKey): string | undefined {
  return PAIR_THEMES_EN[pairKey(a, b)];
}
