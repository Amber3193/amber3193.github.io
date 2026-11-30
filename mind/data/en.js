/* 心境自评 · 英文版数据（2026-12-01）
 * 只覆盖英文界面开放的 10 份量表。题目、选项、指导语一律使用各量表官方英文原文，不回译：
 *   PHQ-9 / PHQ-PD：Pfizer PHQ 表（"No permission required to reproduce, translate, display or distribute."）
 *   GAD-7：Spitzer et al. 2006 原表；WHO-5：WHO/UCN/MSD/MHE/2024.1（CC BY-NC-SA 3.0 IGO）
 *   K10：Harvard NCS 自填版 K10；RSES：Rosenberg 1965（马里兰大学社会学系发布）
 *   PCL-5：美国国家 PTSD 中心标准版（2023-08-29）；ITQ：Cloitre et al. 2018
 *   ASRS v1.1：Harvard NCS 6 题筛查版；SCI：Espie et al. 2014 BMJ Open 附录
 * 计分用的 value 和题目顺序与中文版完全一致，只换文字。
 * 切换语言时由 apply() 把这些文字换进 INSTRUMENTS / COPY / RESOURCES，换回中文时还原。 */
(function (root) {
  var FREQ4 = ["Not at all", "Several days", "More than half the days", "Nearly every day"];
  var DIFF = {
    text: "If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?",
    labels: ["Not difficult at all", "Somewhat difficult", "Very difficult", "Extremely difficult"]
  };
  var PCL = ["Not at all", "A little bit", "Moderately", "Quite a bit", "Extremely"];
  var TRAUMA_NOTE = "Please think of the experience that troubles you most and answer in relation to it. You don't need to write down, say or go over the details. If answering feels hard, you can stop at any time: take a few slow breaths, name five things you can see around you, and let yourself come back to the present.";

  var INSTR = {
    phq9: {
      nameZh: "Depression symptoms", recall: "Past 2 weeks", population: "Adults (18+)",
      measures: "How often 9 symptoms related to depression have bothered you over the past 2 weeks.",
      notMeasures: "It can't diagnose depression, and it can't tell apart depression, bipolar disorder or similar symptoms from other causes (such as physical illness or grief).",
      textVersion: { note: "Official English text of the PHQ-9 (Pfizer Inc.; developed by Drs Spitzer, Williams, Kroenke and colleagues)." },
      license: { terms: "No permission required to reproduce, translate, display or distribute.", commercialDisplay: "Allowed" },
      evidence: { chinese: "Validated in many languages and settings; the original cut-offs come from US primary care.", limits: "Cut-offs come from US primary care; a Chinese community study suggests a lower cut-off. Scores are affected by recent events, physical illness and sleep." },
      stem: "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
      options: FREQ4,
      items: [
        "Little interest or pleasure in doing things",
        "Feeling down, depressed, or hopeless",
        "Trouble falling or staying asleep, or sleeping too much",
        "Feeling tired or having little energy",
        "Poor appetite or overeating",
        "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
        "Trouble concentrating on things, such as reading the newspaper or watching television",
        "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
        "Thoughts that you would be better off dead or of hurting yourself in some way"
      ],
      bands: ["0–4", "5–9", "10–14", "15–19", "20–27"],
      thresholds: [
        { who: "Original study (US primary care)", meaning: "commonly used as the point to suggest a professional assessment" },
        { who: "Wang et al. 2014 (community adults, Shanghai)", meaning: "the screening cut-off this study suggests for community samples" }
      ],
      impairment: DIFF
    },
    gad7: {
      nameZh: "Anxiety symptoms", recall: "Past 2 weeks", population: "Adults (18+)",
      measures: "How often worry, nervousness and trouble relaxing have bothered you over the past 2 weeks.",
      notMeasures: "It mainly picks up generalized anxiety. It is less good at spotting panic, social anxiety or post-traumatic stress, and it can't diagnose any anxiety disorder.",
      textVersion: { note: "Official English text of the GAD-7 (Spitzer, Kroenke, Williams & Löwe, 2006; Pfizer Inc.)." },
      license: { terms: "No permission required to reproduce, translate, display or distribute.", commercialDisplay: "Allowed" },
      evidence: { chinese: "Validated in many languages and settings.", limits: "Less accurate for anxiety problems other than generalized anxiety." },
      stem: "Over the last 2 weeks, how often have you been bothered by the following problems?",
      options: FREQ4,
      items: [
        "Feeling nervous, anxious, or on edge",
        "Not being able to stop or control worrying",
        "Worrying too much about different things",
        "Trouble relaxing",
        "Being so restless that it is hard to sit still",
        "Becoming easily annoyed or irritable",
        "Feeling afraid as if something awful might happen"
      ],
      bands: ["0–4", "5–9", "10–14", "15–21"],
      thresholds: [{ who: "Original study (US primary care)", meaning: "commonly used as the point to suggest a professional assessment" }],
      impairment: DIFF
    },
    who5: {
      nameZh: "Well-being", recall: "Past 2 weeks", population: "Adults (18+)",
      measures: "How much you've felt cheerful, calm, active, rested and interested over the past 2 weeks.",
      notMeasures: "It isn't a symptom scale and can't diagnose anything. A high score doesn't rule out difficulties.",
      textVersion: { note: "Official English text: World Health Organization, The World Health Organization-Five Well-Being Index (WHO-5), WHO/UCN/MSD/MHE/2024.1. © WHO 2024, CC BY-NC-SA 3.0 IGO." },
      license: { terms: "CC BY-NC-SA 3.0 IGO: may be copied and adapted for non-commercial purposes with citation.", commercialDisplay: "Non-commercial use only" },
      evidence: { chinese: "Translated, tested and used in a wide range of languages and settings.", limits: "The cut-off is a screening guide, not a diagnostic line." },
      stem: "Please indicate for each of the five statements which is closest to how you have been feeling over the last two weeks.",
      options: ["All of the time", "Most of the time", "More than half of the time", "Less than half of the time", "Some of the time", "At no time"],
      items: [
        "I have felt cheerful and in good spirits",
        "I have felt calm and relaxed",
        "I have felt active and vigorous",
        "I woke up feeling fresh and rested",
        "My daily life has been filled with things that interest me"
      ],
      bands: ["50 or below", "Above 50"],
      thresholds: [{ who: "Topp et al. 2015 systematic review", meaning: "when used to screen for depression, 50 or below suggests a further assessment" }]
    },
    k10: {
      nameZh: "Psychological distress", recall: "Past 30 days", population: "Adults (18+)",
      measures: "How much general psychological distress (anxiety- and depression-type feelings) you've had over the past 30 days.",
      notMeasures: "It doesn't say which specific problem is involved and can't diagnose anything.",
      textVersion: { note: "Official English text of the self-administered K10 (© Ronald C. Kessler, Harvard Medical School). Kessler RC et al. Psychol Med. 2002;32(6):959–976." },
      license: { terms: "Free to use without formal permission; keep the copyright notice and cite the original paper.", commercialDisplay: "Allowed (keep the copyright notice)" },
      evidence: { chinese: "Widely used in population surveys.", limits: "The score ranges follow Australian Bureau of Statistics survey practice; they aren't diagnostic lines, and there is no single agreed set." },
      stem: "The following questions ask about how you have been feeling during the past 30 days. During that month, how often did you feel …",
      options: ["None of the time", "A little of the time", "Some of the time", "Most of the time", "All of the time"],
      items: [
        "… tired out for no good reason?", "… nervous?", "… so nervous that nothing could calm you down?", "… hopeless?",
        "… restless or fidgety?", "… so restless you could not sit still?", "… depressed?", "… that everything was an effort?",
        "… so sad that nothing could cheer you up?", "… worthless?"
      ],
      bands: ["10–15 (low)", "16–21 (moderate)", "22–29 (high)", "30–50 (very high)"],
      thresholds: [{ who: "Australian Bureau of Statistics survey ranges", meaning: "the \"very high\" range, where professional help may be needed" }]
    },
    rses: {
      nameZh: "Self-esteem", recall: "No set time period", population: "Adults (18+)",
      measures: "How you see your own worth overall.",
      notMeasures: "It isn't a mental health screening tool and has no official cut-off.",
      textVersion: { note: "Original English text of the Rosenberg Self-Esteem Scale (Rosenberg, 1965), as published by the Department of Sociology, University of Maryland." },
      license: { terms: "Public domain; free to use.", commercialDisplay: "Allowed" },
      evidence: { chinese: "Used and validated in many countries.", limits: "The \"15–25 is typical\" range often quoted comes from teaching material, not an official cut-off." },
      stem: "Below is a list of statements dealing with your general feelings about yourself.",
      options: ["Strongly agree", "Agree", "Disagree", "Strongly disagree"],
      items: [
        "On the whole, I am satisfied with myself.", "At times I think I am no good at all.", "I feel that I have a number of good qualities.",
        "I am able to do things as well as most other people.", "I feel I do not have much to be proud of.", "I certainly feel useless at times.",
        "I feel that I'm a person of worth, at least on an equal plane with others.", "I wish I could have more respect for myself.",
        "All in all, I am inclined to feel that I am a failure.", "I take a positive attitude toward myself."
      ],
      bands: ["0–14", "15–30"]
    },
    pcl5: {
      nameZh: "Post-traumatic stress (PTSD)", recall: "Past month",
      population: "Adults (18+) who have been through a very stressful or traumatic experience",
      measures: "20 PTSD symptoms (DSM-5) over the past month, linked to a very stressful experience.",
      notMeasures: "It can't diagnose PTSD, and scores can also rise with depression or grief. It doesn't assess complex PTSD (see the ITQ).",
      preNote: "Below is a list of problems that people sometimes have in response to a very stressful experience. Keeping your worst event in mind, please read each problem carefully and indicate how much you have been bothered by that problem in the past month. You don't need to write down, say or go over the details. If answering feels hard, you can stop at any time: take a few slow breaths, name five things you can see around you, and let yourself come back to the present.",
      textVersion: { note: "Official English text: PTSD Checklist for DSM-5 (PCL-5), standard form, National Center for PTSD, version dated 29 August 2023." },
      license: { terms: "Public domain; not copyrighted. The National Center for PTSD says it is intended for qualified professionals and researchers.", commercialDisplay: "Allowed by copyright; officially intended for professional use" },
      evidence: { chinese: "Widely validated in English-speaking samples.", limits: "The National Center for PTSD notes that the right cut-off depends on the population and purpose; 31–33 is the range most often quoted for probable PTSD." },
      stem: "In the past month, how much were you bothered by:",
      options: PCL,
      items: [
        "Repeated, disturbing, and unwanted memories of the stressful experience?",
        "Repeated, disturbing dreams of the stressful experience?",
        "Suddenly feeling or acting as if the stressful experience were actually happening again (as if you were actually back there reliving it)?",
        "Feeling very upset when something reminded you of the stressful experience?",
        "Having strong physical reactions when something reminded you of the stressful experience (for example, heart pounding, trouble breathing, sweating)?",
        "Avoiding memories, thoughts, or feelings related to the stressful experience?",
        "Avoiding external reminders of the stressful experience (for example, people, places, conversations, activities, objects, or situations)?",
        "Trouble remembering important parts of the stressful experience?",
        "Having strong negative beliefs about yourself, other people, or the world (for example, having thoughts such as: I am bad, there is something seriously wrong with me, no one can be trusted, the world is completely dangerous)?",
        "Blaming yourself or someone else for the stressful experience or what happened after it?",
        "Having strong negative feelings such as fear, horror, anger, guilt, or shame?",
        "Loss of interest in activities that you used to enjoy?",
        "Feeling distant or cut off from other people?",
        "Trouble experiencing positive feelings (for example, being unable to feel happiness or have loving feelings for people close to you)?",
        "Irritable behavior, angry outbursts, or acting aggressively?",
        "Taking too many risks or doing things that could cause you harm?",
        "Being “superalert” or watchful or on guard?",
        "Feeling jumpy or easily startled?",
        "Having difficulty concentrating?",
        "Trouble falling or staying asleep?"
      ],
      bands: ["0–30", "31–80"],
      thresholds: [{ who: "US National Center for PTSD (31–33)", meaning: "the lower end of the range often quoted as probable PTSD worth a professional assessment" }]
    },
    itq: (function () {
      var P = "In the past month, have the above problems:";
      var D0 = "Below are problems that people who have had stressful or traumatic events sometimes experience. The questions refer to ways you typically feel, ways you typically think about yourself and ways you typically relate to others. Answer the following thinking about how true each statement is of you.";
      var D = "Answer thinking about how true each statement is of you.";
      var DI = "In the past month, have the above problems in emotions, in beliefs about yourself and in relationships:";
      return {
        nameZh: "PTSD and complex PTSD (ICD-11)", recall: "Past month",
        population: "Adults (18+) who have been through a very stressful or traumatic experience",
        measures: "The core PTSD symptoms under the World Health Organization's ICD-11, plus the \"disturbances in self-organisation\" specific to complex PTSD (emotion regulation, negative self-concept, relationship difficulties).",
        notMeasures: "It can't diagnose PTSD or complex PTSD, and it doesn't assess the traumatic experience itself.",
        preNote: TRAUMA_NOTE,
        textVersion: { note: "Official English text of the International Trauma Questionnaire (Cloitre et al., 2018, Acta Psychiatrica Scandinavica). Used without alteration, as the authors require." },
        license: { terms: "Freely available for anyone to use, provided it is not altered.", commercialDisplay: "Allowed (no alterations)" },
        evidence: { chinese: "Validated in many languages and countries.", limits: "Developed with UK samples; clinical samples came from trauma services and may not represent everyone who seeks help." },
        stem: "Please read each item carefully, then indicate how much you have been bothered by that problem in the past month.",
        options: PCL,
        items: [
          "Having upsetting dreams that replay part of the experience or are clearly related to the experience?",
          "Having powerful images or memories that sometimes come into your mind in which you feel the experience is happening again in the here and now?",
          "Avoiding internal reminders of the experience (for example, thoughts, feelings, or physical sensations)?",
          "Avoiding external reminders of the experience (for example, people, places, conversations, objects, activities, or situations)?",
          "Being “super-alert”, watchful, or on guard?",
          "Feeling jumpy or easily startled?",
          { text: "Affected your relationships or social life?", stem: P },
          { text: "Affected your work or ability to work?", stem: P },
          { text: "Affected any other important part of your life such as parenting, or school or college work, or other important activities?", stem: P },
          { text: "When I am upset, it takes me a long time to calm down.", stem: D0 },
          { text: "I feel numb or emotionally shut down.", stem: D },
          { text: "I feel like a failure.", stem: D },
          { text: "I feel worthless.", stem: D },
          { text: "I feel distant or cut off from people.", stem: D },
          { text: "I find it hard to stay emotionally close to people.", stem: D },
          { text: "Created concern or distress about your relationships or social life?", stem: DI },
          { text: "Affected your work or ability to work?", stem: DI },
          { text: "Affected any other important parts of your life such as parenting, or school or college work, or other important activities?", stem: DI }
        ],
        bands: ["Meets the questionnaire's rule for complex PTSD", "Meets the questionnaire's rule for PTSD", "Doesn't meet either rule"]
      };
    })(),
    asrs: {
      nameZh: "Adult ADHD screener", recall: "Past 6 months", population: "Adults (18+)",
      measures: "6 experiences linked to adult ADHD over the past 6 months.",
      notMeasures: "It can't diagnose ADHD. Anxiety, depression, lack of sleep and substance use can all cause similar experiences, and a diagnosis needs a look back to childhood.",
      textVersion: { note: "Official English text: Adult ADHD Self-Report Scale-V1.1 (ASRS-V1.1) Screener, from the WHO Composite International Diagnostic Interview. © World Health Organization. © New York University and Ronald C. Kessler, PhD. All rights reserved. Kessler RC et al. Psychol Med. 2005;35(2):245–256." },
      license: { terms: "The 6-question screener is free to use without formal permission; cite the paper, keep the copyright notice and don't alter it.", commercialDisplay: "Allowed (keep the copyright notice, no alterations)" },
      evidence: { chinese: "Used internationally as the WHO adult ADHD screener.", limits: "In people with depression or substance use, a positive result is more often a false positive." },
      stem: "Check the box that best describes how you have felt and conducted yourself over the past 6 months.",
      options: ["Never", "Rarely", "Sometimes", "Often", "Very Often"],
      items: [
        "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
        "How often do you have difficulty getting things in order when you have to do a task that requires organization?",
        "How often do you have problems remembering appointments or obligations?",
        "When you have a task that requires a lot of thought, how often do you avoid or delay getting started?",
        "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
        "How often do you feel overly active and compelled to do things, like you were driven by a motor?"
      ],
      bands: ["0–3 items", "4–6 items"],
      thresholds: [{ who: "ASRS screener instructions", meaning: "symptoms highly consistent with adult ADHD; further assessment is warranted" }]
    },
    sci: (function () {
      var N = "Thinking about a typical night in the last month …", E = "Thinking about the past month, to what extent has poor sleep …";
      var T = ["0–15 min", "16–30 min", "31–45 min", "46–60 min", "≥61 min"], X = ["Not at all", "A little", "Somewhat", "Much", "Very much"];
      return {
        nameZh: "Sleep (insomnia screener)", recall: "Past month", population: "Adults (18+)",
        measures: "Getting to sleep, staying asleep, how often, sleep quality, daytime effects and how long it has lasted over the past month, based on the DSM-5 criteria for insomnia disorder.",
        notMeasures: "It can't diagnose insomnia disorder and doesn't check for other sleep conditions such as sleep apnoea. If you snore and stop breathing, or feel extremely sleepy in the day, please see a doctor directly.",
        textVersion: { note: "Official English text of the Sleep Condition Indicator (Espie et al., BMJ Open 2014;4:e004183, appendix). A higher score means better sleep." },
        license: { terms: "Published with the BMJ Open paper under CC BY-NC; may be copied for non-commercial use with citation.", commercialDisplay: "Non-commercial use only" },
        evidence: { original: "Espie CA, Kyle SD, Hames P, Gardani M, Fleming L, Cape J. The Sleep Condition Indicator: a clinical screening tool to evaluate insomnia disorder. BMJ Open. 2014;4(3):e004183. (5 samples, 30,941 people in total; α ≥ 0.86)", chinese: "Validated in English and in several translations.", limits: "The authors say the cut-off of 16 still needs to be checked further against clinical assessment; validation data came from online samples." },
        bands: ["0–16", "17–32"],
        thresholds: [{ who: "Espie et al. 2014", meaning: "suggests possible insomnia disorder (the authors note this still needs clinical confirmation)" }],
        stem: N,
        items: [
          { text: "… how long does it take you to fall asleep?", stem: N, options: T },
          { text: "… if you then wake up during the night … how long are you awake for in total? (add all the wakenings up)", stem: N, options: T },
          { text: "… how many nights a week do you have a problem with your sleep?", stem: N, options: ["0–1", "2", "3", "4", "5–7"] },
          { text: "… how would you rate your sleep quality?", stem: N, options: ["Very good", "Good", "Average", "Poor", "Very poor"] },
          { text: "… affected your mood, energy, or relationships?", stem: E, options: X },
          { text: "… affected your concentration, productivity, or ability to stay awake?", stem: E, options: X },
          { text: "… troubled you in general?", stem: E, options: X },
          { text: "… how long have you had a problem with your sleep?", stem: "Finally …", options: ["I don't have a problem / <1 mo", "1–2 mo", "3–6 mo", "7–12 mo", ">1 yr"] }
        ]
      };
    })(),
    phqpd: (function () {
      var A = "Questions about anxiety.", L = "Think about your last bad anxiety attack.";
      return {
        nameZh: "Panic attacks", recall: "Last 4 weeks", population: "Adults (18+)",
        measures: "Whether you've had a sudden anxiety (panic) attack in the last 4 weeks, and the physical symptoms during it.",
        notMeasures: "It can't diagnose panic disorder. A racing heart, chest pain or shortness of breath can also come from physical illness, which a doctor needs to rule out.",
        preNote: "If you have chest pain, trouble breathing or similar symptoms right now, please get medical help or call emergency services first instead of doing this questionnaire.",
        textVersion: { note: "Official English text of the panic module of the Patient Health Questionnaire (PHQ; Pfizer Inc.). If you answer \"No\" to the first question, the rest are skipped, as on the original form." },
        license: { terms: "No permission required to reproduce, translate, display or distribute.", commercialDisplay: "Allowed" },
        evidence: { chinese: "Part of the widely used PHQ.", limits: "Moderate accuracy in high-risk primary care samples; with other mental health problems, sensitivity rises and specificity falls." },
        stem: A,
        options: ["Yes", "No"],
        items: [
          { text: "In the last 4 weeks, have you had an anxiety attack — suddenly feeling fear or panic?", stem: A },
          { text: "Has this ever happened before?", stem: A },
          { text: "Do some of these attacks come suddenly out of the blue — that is, in situations where you don't expect to be nervous or uncomfortable?", stem: A },
          { text: "Do these attacks bother you a lot or are you worried about having another attack?", stem: A },
          { text: "Were you short of breath?", stem: L }, { text: "Did your heart race, pound, or skip?", stem: L },
          { text: "Did you have chest pain or pressure?", stem: L }, { text: "Did you sweat?", stem: L },
          { text: "Did you feel as if you were choking?", stem: L }, { text: "Did you have hot flashes or chills?", stem: L },
          { text: "Did you have nausea or an upset stomach, or the feeling that you were going to have diarrhea?", stem: L },
          { text: "Did you feel dizzy, unsteady, or faint?", stem: L }, { text: "Did you have tingling or numbness in parts of your body?", stem: L },
          { text: "Did you tremble or shake?", stem: L }, { text: "Were you afraid you were dying?", stem: L }
        ],
        bands: ["Meets the questionnaire's rule for panic syndrome", "Had anxiety attacks, but doesn't meet the rule", "No anxiety attacks in the last 4 weeks"]
      };
    })()
  };

  var DOMAINS = { "情绪与压力": "Mood & stress", "自我": "Self", "创伤相关": "Trauma", "其他": "Other", "睡眠": "Sleep", "焦虑相关": "Anxiety", "双相相关": "Bipolar-related", "解离相关": "Dissociation", "人格与关系": "Personality & relationships", "进食相关": "Eating" };

  var COPY = {
    disclaimerShort: "This is a self-check screener, not a diagnosis. The score only reflects how you've felt recently. As things change, so can the score.",
    encourage: "Taking a few minutes to check in with yourself is already a way of looking after yourself.",
    lowScoreNote: "A lower score doesn't mean your feelings don't matter. If something is bothering you, that alone is worth taking seriously.",
    notRealtime: "This site isn't an emergency service, and no one is reading your answers in real time.",
    bands: {
      phq9: {
        minimal: "Your mood has been fairly steady lately. Keep up the rhythm that works for you.",
        mild: "You've had some low or flat days lately, which is common when life is busy or stressful. Paying attention to rest and sleep usually helps things ease.",
        moderate: "You seem to have had quite a few low, tired days lately, and you may really be worn out. This is a signal worth taking seriously: if you're open to it, talking with a professional can help you sort things out.",
        modsevere: "You've been carrying a lot emotionally lately. You don't have to handle it alone. Talking with a professional can really help, just as you'd see a doctor when your body isn't well.",
        severe: "You've been living with painful feelings almost every day lately, and that's hard. This is a good time to have a professional alongside you. It doesn't mean something is badly wrong with you; it's simply more support for you."
      },
      gad7: {
        minimal: "You've been fairly relaxed lately, without much nervousness or worry.",
        mild: "You've felt nervous or worried at times lately, a reaction many people have under pressure.",
        moderate: "There seems to have been quite a lot of worry and tension lately, and your body and mind may be wound up. If you're open to it, a professional can help you learn ways to loosen up.",
        severe: "You seem to have been tense and worried most of the time lately, which is exhausting. Talking with a professional can really help. You deserve to feel lighter."
      },
      who5: {
        low: "There seem to have been fewer cheerful, calm and lively moments lately. Keep an eye on how you're doing, and make a little more room for things that feel good.",
        above: "You've had a good number of cheerful, calm and lively moments lately. That's good to see."
      },
      k10: {
        low: "Overall you've been doing fairly well lately, without much distress.",
        moderate: "Some stress and strain has been building up lately. That's common; rest and talking with people around you can help.",
        high: "You've been carrying a fair amount of distress lately. Look after yourself, and consider talking with a professional.",
        veryhigh: "Things seem really hard for you right now. Working it through with a professional can help a lot. You don't have to carry this alone."
      },
      rses: {
        low: "You seem to be quite hard on yourself lately. How you see yourself can gradually become kinder, and this is something counselling is good at helping with.",
        typical: "Your overall view of yourself is fairly steady, which is a good foundation."
      },
      pcl5: {
        below: "That experience isn't affecting you much right now. If it still hurts at times, that feeling deserves attention too.",
        above: "That experience is still affecting you. That's not surprising, and it's not your fault. Talking with a professional experienced in trauma can help you ease up over time."
      },
      itq: {
        cptsd: "What you've been through has left recurring difficulties, and it has also affected how you see yourself, handle emotions and relate to people. All of this can be understood and can get better over time. Working with a professional experienced in trauma is strongly recommended.",
        ptsd: "What you've been through is still affecting your life through memories, avoidance or feeling on edge. These are common reactions after hard experiences, and talking with a professional experienced in trauma can really help.",
        none: "Your answers didn't meet this questionnaire's rules. That doesn't mean the experience hasn't affected you; your feelings still matter."
      },
      asrs: {
        below: "Your answers show few difficulties with attention.",
        above: "You have quite a few difficulties with focus, putting things off or sitting still. Anxiety, tiredness and poor sleep can do this too. If it's getting in your way, a professional can help you look into it further."
      },
      sci: {
        below: "Your sleep doesn't seem great lately. The good news is that insomnia has effective, drug-free treatments, such as cognitive behavioural therapy for insomnia (CBT-I).",
        above: "Your sleep has been okay overall lately. Higher scores mean better sleep."
      },
      phqpd: {
        positive: "You've had sudden waves of intense fear lately with strong physical reactions, which must feel awful. It's a good idea to see a doctor first to rule out physical causes, then find ways to cope together.",
        attacks: "You've had sudden anxiety attacks lately. If they worry or bother you, it's worth talking with a doctor.",
        noattack: "You said you haven't had a sudden anxiety attack in the last 4 weeks."
      }
    },
    impairment: [
      "You said these feelings haven't affected your daily life. That's good.",
      "You said these feelings have made daily life somewhat harder.",
      "You said these feelings have made daily life quite hard. Whatever the score, life being affected is worth talking to someone about.",
      "You said these feelings have made daily life very hard. Whatever the score, now is a good time to have a professional help you find a way through."
    ],
    support: {
      phq9: ["Try to get up at the same time each day", "Get outside in daylight for a walk", "Plan one small, concrete thing you can actually do", "Tell someone you trust how you've been"],
      gad7: ["Notice and cut back on caffeine and late nights", "Try slow breathing: in for 4 seconds, out for 6, for a few minutes", "Write your worries down and sort them into \"can act on now\" and \"can't do anything about yet\"", "Regular moderate exercise, such as brisk walking"],
      who5: ["Think back to moments that felt a bit better recently, and make room for more of them", "Protect your sleep and basic routine", "Stay in touch with people", "If you keep feeling flat, you could also try the depression questionnaire"],
      k10: ["Notice where the distress gathers: mood, tension or tiredness", "Protect your sleep and keep a regular routine", "Tell someone you trust how you feel"],
      rses: ["Notice self-critical thoughts and try answering them the way you'd talk to a friend", "Write down the small things you get done each day", "Compare yourself with others less"],
      pcl5: ["When memories flood in, bring your attention back to now: look around, feel your feet on the floor", "Keep a regular routine and stay in touch with people you trust", "You don't have to force yourself to remember or talk about what happened"],
      itq: ["When memories flood in, bring your attention back to now: look around, feel your feet on the floor", "When emotions are hard to settle, look after your body first: slow breathing, a drink of water, step away from what's setting you off", "You don't have to force yourself to remember or talk about what happened"],
      asrs: ["Get things out of your head with lists, reminders and a calendar", "Break tasks into small steps and set a specific time to start", "Protect your sleep; lack of sleep makes attention problems worse"],
      sci: ["Get up at the same time every day, even after a bad night", "Only go to bed when sleepy; if you've lain awake a long time, get up and do something relaxing", "Avoid caffeine after midday and screens before bed", "CBT for insomnia (CBT-I) is the first-choice treatment; ask your doctor about it"],
      phqpd: ["During an attack, remind yourself: panic feels awful, but it usually peaks within minutes and then fades", "Breathe slowly, with the out-breath longer than the in-breath", "See a doctor first to rule out heart, thyroid or other physical causes", "CBT has strong research support for panic disorder"]
    },
    seekHelp: [
      "These feelings have lasted more than two weeks, or are getting stronger",
      "They're starting to affect study, work, sleep or how you get on with people",
      "You have thoughts of hurting yourself or not wanting to live (please contact a helpline below right away; don't wait)",
      "You simply feel like talking to someone — that's reason enough"
    ],
    askDoctor: {
      phq9: ["When did these symptoms start? Was there a trigger?", "Could changes in my sleep, appetite or energy be linked to my physical health?", "What treatment options are there (talking therapy, medication, etc.)? How long does each take?", "What further assessment do I need?"],
      gad7: ["What kind of worry and tension is this? Does anything else need ruling out?", "Do my physical symptoms (racing heart, poor sleep, etc.) need checking?", "What treatments work?", "How can I practise relaxing and managing worry day to day?"],
      who5: ["What might be behind my recent dip?", "Do I need an assessment for depression or anxiety?", "What could help me get my energy and interest back?"],
      k10: ["Is my distress mainly about mood, anxiety or my body?", "What further assessment do I need?"],
      rses: ["When did my negative view of myself start?", "How could counselling help?"],
      pcl5: ["Do my symptoms need a professional trauma assessment?", "Which trauma treatments are backed by research?", "Can I talk about what happened at my own pace?"],
      itq: ["Are my symptoms closer to PTSD or complex PTSD? How would that be assessed?", "Which treatments are backed by research?", "Can I talk about what happened at my own pace?"],
      asrs: ["Did my attention problems start in childhood?", "What does an ADHD assessment involve? Do anxiety, depression or sleep need ruling out?"],
      sci: ["Is my insomnia linked to mood, stress or physical health?", "Do other sleep problems such as sleep apnoea need ruling out?", "Is CBT for insomnia (CBT-I) right for me?"],
      phqpd: ["Do my attacks need physical checks (heart, thyroid, etc.)?", "Is this panic disorder? What treatments work?"]
    }
  };

  var RES = {
    cn: { name: "Mainland China", lines: [["National mental health helpline", "Set up by the National Health Commission; available in all 31 provinces since 1 May 2025. Chinese."]], emergency: "In immediate danger: call 120 (ambulance) or 110 (police), or go to the nearest emergency department." },
    kr: { name: "South Korea", lines: [["Suicide Prevention Hotline (자살예방상담전화)", "24 hours, every day; replaced 1393 and other old numbers from January 2024. Korean."]], emergency: "In immediate danger: call 119 (ambulance) or 112 (police), or go to the nearest emergency department." },
    hk: { name: "Hong Kong", lines: [["The Samaritan Befrienders Hong Kong", "24 hours, Cantonese."], ["The Samaritans (multilingual)", "24 hours, Cantonese, Mandarin and English."], ["Suicide Prevention Services", "24 hours, Cantonese."], ["Shall We Talk 18111 mental health support hotline", "24 hours, set up by the HKSAR Government."]], emergency: "In immediate danger: call 999, or go to the nearest emergency department." },
    mo: { name: "Macao", lines: [["Caritas Macau Life Hope Hotline", "24 hours, Chinese."], ["Life Hope foreign-language line (English, Portuguese)", "Not 24 hours; check the official service hours."]], emergency: "In immediate danger: call 999, or go to the nearest emergency department." },
    tw: { name: "Taiwan", lines: [["Mental health hotline (Ministry of Health and Welfare)", "24 hours, free."], ["Lifeline", "Emotional support and counselling."], ["Teacher Chang hotline", "Emotional support and counselling."]], emergency: "In immediate danger: call 119 (ambulance) or 110 (police), or go to the nearest emergency department." },
    jp: { name: "Japan", lines: [["Yorisoi Hotline (よりそいホットライン)", "24 hours, free; foreign-language support can be chosen in the voice menu."], ["#Inochi SOS (#いのちSOS)", "24 hours, free, Japanese."]], emergency: "In immediate danger: call 119 (ambulance) or 110 (police), or go to the nearest emergency department." },
    sg: { name: "Singapore", lines: [["Samaritans of Singapore (SOS)", "24 hours; you can also text on WhatsApp at 9151 1767."], ["national mindline", "24 hours, national mental health line."]], emergency: "In immediate danger: call 995 (ambulance) or 999 (police), or go to the nearest emergency department." },
    my: { name: "Malaysia", lines: [["Befrienders Kuala Lumpur", "24 hours, free and confidential."], ["Talian Kasih", "24 hours, government line in Malay, English and Chinese."], ["Talian HEAL (Ministry of Health)", "Daily 8 am to midnight."]], emergency: "In immediate danger: call 999, or go to the nearest emergency department." },
    us: { name: "United States", lines: [["988 Suicide & Crisis Lifeline", "24 hours, call or text; interpretation available on request."]], emergency: "In immediate danger: call 911, or go to the nearest emergency department." },
    ca: { name: "Canada", lines: [["9-8-8 Suicide Crisis Helpline", "24 hours, call or text, English and French."]], emergency: "In immediate danger: call 911, or go to the nearest emergency department." },
    uk: { name: "UK / Ireland", lines: [["Samaritans", "24 hours, free, from the UK and Ireland."]], emergency: "In immediate danger: in the UK call 999; in Ireland call 112 or 999; or go to the nearest emergency department." },
    au: { name: "Australia", lines: [["Lifeline Australia", "24 hours; for an interpreter, call TIS on 13 14 50 first and ask them to connect you to 13 11 14."]], emergency: "In immediate danger: call 000, or go to the nearest emergency department." },
    nz: { name: "New Zealand", lines: [["Need to talk?", "24 hours, free, call or text."]], emergency: "In immediate danger: call 111, or go to the nearest emergency department." },
    other: { name: "Other countries/regions", lines: [], emergency: "You can find free helplines for your country or region at findahelpline.com. If you're in immediate danger, call your local emergency number or go to the nearest emergency department, and reach out to someone you trust to be with you." }
  };

  /* ---------- 切换：英文时把文字换进去，中文时换回原文 ---------- */
  var zh = null;
  function labelsOnto(opts, labels) { return opts.map(function (o, i) { return { label: labels[i] != null ? labels[i] : o.label, value: o.value }; }); }
  function snapshot() {
    var I = root.INSTRUMENTS, C = root.COPY, R = root.RESOURCES, s = { I: {}, C: {}, R: {} };
    Object.keys(INSTR).forEach(function (id) {
      var x = I[id]; if (!x) return;
      s.I[id] = { nameZh: x.nameZh, recall: x.recall, population: x.population, measures: x.measures, notMeasures: x.notMeasures, preNote: x.preNote,
        stem: x.stem, options: x.options, items: x.items, bands: x.bands, thresholds: x.thresholds, impairment: x.impairment,
        tv: x.textVersion.note, lt: x.license.terms, lc: x.license.commercialDisplay, ec: x.evidence.chinese, el: x.evidence.limits, eo: x.evidence.original };
    });
    Object.keys(COPY).forEach(function (k) { s.C[k] = C[k]; });
    s.R = R.regions;
    return s;
  }
  function apply(lang) {
    var I = root.INSTRUMENTS, C = root.COPY, R = root.RESOURCES;
    if (!I || !C || !R) return;
    if (!zh) zh = snapshot();
    var en = lang === "en";
    Object.keys(INSTR).forEach(function (id) {
      var x = I[id], z = zh.I[id], e = INSTR[id]; if (!x || !z) return;
      if (!en) {
        x.nameZh = z.nameZh; x.recall = z.recall; x.population = z.population; x.measures = z.measures; x.notMeasures = z.notMeasures; x.preNote = z.preNote;
        x.stem = z.stem; x.options = z.options; x.items = z.items; x.bands = z.bands; x.thresholds = z.thresholds; x.impairment = z.impairment;
        x.textVersion.note = z.tv; x.license.terms = z.lt; x.license.commercialDisplay = z.lc; x.evidence.chinese = z.ec; x.evidence.limits = z.el; x.evidence.original = z.eo;
        return;
      }
      ["nameZh", "recall", "population", "measures", "notMeasures", "stem"].forEach(function (k) { if (e[k] != null) x[k] = e[k]; });
      x.preNote = e.preNote || (z.preNote ? z.preNote : undefined);
      if (e.options && z.options && z.options.length) x.options = labelsOnto(z.options, e.options);
      x.items = z.items.map(function (zi, i) {
        var ei = e.items[i];
        if (typeof ei === "string") return (typeof zi === "object" && zi.options) ? { text: ei, options: zi.options } : ei;
        var o = { text: ei.text };
        if (ei.stem) o.stem = ei.stem;
        var zo = typeof zi === "object" && zi.options;
        if (zo) o.options = ei.options ? labelsOnto(zo, ei.options) : zo;
        return o;
      });
      if (e.bands) x.bands = z.bands.map(function (b, i) { var c = {}; for (var k in b) c[k] = b[k]; if (e.bands[i] != null) c.label = e.bands[i]; return c; });
      if (e.thresholds) x.thresholds = z.thresholds.map(function (t, i) { var c = {}; for (var k in t) c[k] = t[k]; if (e.thresholds[i]) { c.who = e.thresholds[i].who; c.meaning = e.thresholds[i].meaning; } return c; });
      if (e.impairment && z.impairment) x.impairment = { text: e.impairment.text, options: labelsOnto(z.impairment.options, e.impairment.labels), scored: false };
      if (e.textVersion) x.textVersion.note = e.textVersion.note;
      if (e.license) { x.license.terms = e.license.terms; x.license.commercialDisplay = e.license.commercialDisplay; }
      if (e.evidence) { x.evidence.chinese = e.evidence.chinese; x.evidence.limits = e.evidence.limits; if (e.evidence.original) x.evidence.original = e.evidence.original; }
    });
    Object.keys(COPY).forEach(function (k) {
      var zv = zh.C[k], ev = COPY[k];
      if (!en) { C[k] = zv; return; }
      if (k === "bands" || k === "support" || k === "askDoctor") { var m = {}; for (var a in zv) m[a] = zv[a]; for (var b in ev) m[b] = ev[b]; C[k] = m; }
      else C[k] = ev;
    });
    if (!en) R.regions = zh.R;
    else {
      var regs = {};
      Object.keys(zh.R).forEach(function (k) {
        var g = zh.R[k], t = RES[k] || {};
        regs[k] = { name: t.name || g.name, emergency: t.emergency || g.emergency,
          lines: g.lines.map(function (l, i) { var tl = (t.lines || [])[i] || []; return { name: tl[0] || l.name, number: l.number, note: tl[1] || l.note, source: l.source }; }) };
      });
      R.regions = regs;
    }
    if (root.document) {
      var els = root.document.querySelectorAll("header, main, footer");
      for (var i = 0; i < els.length; i++) els[i].setAttribute("lang", en ? "en" : "zh-CN");
    }
  }

  root.MIND_EN = {
    apply: apply,
    domain: function (d) { return (root.I18N && root.I18N.lang === "en" && DOMAINS[d]) || d; }
  };
  apply(root.I18N ? root.I18N.lang : "zh");
  if (root.document) root.document.addEventListener("langchange", function (e) {
    apply(e.detail && e.detail.lang);
    if (!(e.detail && e.detail.initial) && root.App && root.App.refresh) root.App.refresh();
  });
})(this);
