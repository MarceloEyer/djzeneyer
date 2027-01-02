import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2, RefreshCw, ChevronRight, Music, Heart, Zap, Sparkles, Coffee,
  Download, Copy, Check,
} from 'lucide-react';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { ARTIST } from '../data/artistData';
import { getLocalizedRoute, normalizeLanguage } from '../config/routes';
import patternSvg from '../assets/images/pattern.svg';
import { logger } from '../lib/logger';

// ============================================================================
// DATA & LOGIC
// ============================================================================

type PersonaType = 'lambadeiro' | 'cremoso' | 'tecnico' | 'fritador' | 'rolezeiro';

interface PersonaResult {
  id: PersonaType;
  color: string;
  gradient: [string, string];
  emoji: string;
  icon: React.ReactNode;
}

type QuestionId = keyof typeof import('../locales/en/quiz.json')['quiz']['questions'] extends `q${infer N extends number}` ? N : never;
const OPTION_KEYS = ['o1', 'o2', 'o3', 'o4'] as const;

interface Question {
  id: QuestionId;
  options: {
    points: Partial<Record<PersonaType, number>>;
  }[];
}

const QUESTION_INITIAL = { opacity: 0, x: 20 };
const QUESTION_ANIMATE = { opacity: 1, x: 0 };
const QUESTION_EXIT = { opacity: 0, x: -20 };
const QUESTION_TRANSITION = { duration: 0.3 };
const PROGRESS_INITIAL = { width: 0 };
const RESULT_INITIAL = { opacity: 0, y: 24 };
const RESULT_ANIMATE = { opacity: 1, y: 0 };
const QUIZ_OPTION_HOVER = { scale: 1.02, backgroundColor: 'rgba(255,255,255,0.1)' };
const QUIZ_OPTION_TAP = { scale: 0.98 };

const PERSONAS: Record<PersonaType, PersonaResult> = {
  lambadeiro: {
    id: 'lambadeiro',
    color: 'from-yellow-500 to-orange-600',
    gradient: ['#f59e0b', '#ea580c'],
    emoji: '🌪️',
    icon: <Zap size={40} />,
  },
  cremoso: {
    id: 'cremoso',
    color: 'from-accent to-secondary',
    gradient: ['#ec4899', '#7c3aed'],
    emoji: '🍦',
    icon: <Heart size={40} />,
  },
  tecnico: {
    id: 'tecnico',
    color: 'from-primary to-primary/70',
    gradient: ['#0ea5e9', '#2563eb'],
    emoji: '📐',
    icon: <Sparkles size={40} />,
  },
  fritador: {
    id: 'fritador',
    color: 'from-error to-secondary',
    gradient: ['#dc2626', '#7c2d12'],
    emoji: '🤘',
    icon: <Music size={40} />,
  },
  rolezeiro: {
    id: 'rolezeiro',
    color: 'from-success to-primary',
    gradient: ['#10b981', '#0d9488'],
    emoji: '🥂',
    icon: <Coffee size={40} />,
  },
};

const QUESTIONS: Question[] = [
  {
    id: 1,
    options: [
      { points: { cremoso: 3, rolezeiro: 1 } },
      { points: { tecnico: 2, fritador: 1 } },
      { points: { rolezeiro: 3, lambadeiro: 1 } },
      { points: { lambadeiro: 3 } },
    ],
  },
  {
    id: 2,
    options: [
      { points: { fritador: 3, lambadeiro: 2 } },
      { points: { lambadeiro: 3, tecnico: 1 } },
      { points: { cremoso: 3, rolezeiro: 1 } },
      { points: { tecnico: 2, rolezeiro: 2 } },
    ],
  },
  {
    id: 3,
    options: [
      { points: { tecnico: 3 } },
      { points: { lambadeiro: 3 } },
      { points: { cremoso: 3 } },
      { points: { rolezeiro: 3 } },
    ],
  },
  {
    id: 4,
    options: [
      { points: { tecnico: 3, cremoso: 1 } },
      { points: { lambadeiro: 3 } },
      { points: { fritador: 3 } },
      { points: { rolezeiro: 2, lambadeiro: 1 } },
    ],
  },
  {
    id: 5,
    options: [
      { points: { tecnico: 3 } },
      { points: { cremoso: 3 } },
      { points: { lambadeiro: 2, fritador: 3 } },
      { points: { rolezeiro: 3 } },
    ],
  },
];

// ============================================================================
// STORY IMAGE (1080x1920, generated on the client — no external service)
// ============================================================================

interface StoryContent {
  gradient: [string, string];
  emoji: string;
  kicker: string;
  title: string;
  subtitle: string;
  message: string;
  slogan: string;
  quizLabel: string;
  quizUrlDisplay: string;
}

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines;
};

const drawCenteredLines = (
  ctx: CanvasRenderingContext2D,
  lines: string[],
  centerX: number,
  startY: number,
  lineHeight: number,
): number => {
  lines.forEach((line, index) => {
    ctx.fillText(line, centerX, startY + index * lineHeight);
  });
  return startY + lines.length * lineHeight;
};

const generateStoryImage = async (content: StoryContent): Promise<Blob | null> => {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient + soft decorative circles.
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, content.gradient[0]);
  bg.addColorStop(1, content.gradient[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = (x: number, y: number, r: number, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  glow(W * 0.85, H * 0.12, 520, 0.35);
  glow(W * 0.1, H * 0.78, 620, 0.28);
  glow(W * 0.5, H * 0.45, 700, 0.16);

  // Dark veil at the bottom for legibility of the link.
  const veil = ctx.createLinearGradient(0, H * 0.72, 0, H);
  veil.addColorStop(0, 'rgba(0,0,0,0)');
  veil.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const cx = W / 2;
  const font = (weight: number, size: number) =>
    `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;

  // Header: brand + quiz name.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = font(900, 64);
  ctx.fillText('ZEN EYER', cx, 170);
  ctx.font = font(600, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(content.kicker.toUpperCase(), cx, 232);

  // Emoji medallion: solid cream disc so light emoji (e.g. the tornado)
  // stay crisp on every persona gradient instead of washing out.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  ctx.beginPath();
  ctx.arc(cx, 520, 175, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8ec';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, 520, 175, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.font = font(400, 225);
  ctx.textBaseline = 'middle';
  // Dark opaque fill so monochrome glyphs stay visible on the cream disc;
  // color emoji keep their own colors.
  ctx.fillStyle = '#1f2937';
  ctx.fillText(content.emoji, cx, 528);
  ctx.textBaseline = 'alphabetic';

  // "You are..." + persona title.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = font(700, 44);
  ctx.fillText(content.message, cx, 830);

  ctx.fillStyle = '#ffffff';
  ctx.font = font(900, 118);
  const titleLines = wrapText(ctx, content.title, W - 160);
  let y = drawCenteredLines(ctx, titleLines, cx, 960, 128);

  // Subtitle.
  ctx.font = font(700, 54);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  const subtitleLines = wrapText(ctx, content.subtitle, W - 200);
  y = drawCenteredLines(ctx, subtitleLines, cx, y + 30, 66);

  // Slogan (Cremosidade identity).
  ctx.font = `italic ${font(600, 46)}`;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const sloganLines = wrapText(ctx, `“${content.slogan}”`, W - 220);
  drawCenteredLines(ctx, sloganLines, cx, Math.max(y + 90, 1420), 58);

  // Quiz link pill at the bottom.
  const pillText = content.quizUrlDisplay;
  ctx.font = font(800, 52);
  const pillWidth = Math.min(W - 140, ctx.measureText(pillText).width + 120);
  const pillX = cx - pillWidth / 2;
  const pillY = H - 300;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillWidth, 118, 59);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = content.gradient[1];
  ctx.fillText(pillText, cx, pillY + 78);

  ctx.font = font(600, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(content.quizLabel, cx, H - 110);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
};

// ============================================================================
// COMPONENT
// ============================================================================

const ZoukPersonaQuizPage: React.FC = () => {
  const { t, i18n } = useTranslation(['translation', 'quiz']);
  const currentLang = normalizeLanguage(i18n.language);
  const quizPath = getLocalizedRoute('quiz', currentLang);
  const quizUrl = `${ARTIST.site.baseUrl}${quizPath}`;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState<Record<PersonaType, number>>({
    lambadeiro: 0,
    cremoso: 0,
    tecnico: 0,
    fritador: 0,
    rolezeiro: 0,
  });
  const [result, setResult] = useState<PersonaResult | null>(null);
  const [storyUrl, setStoryUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const storyBlobRef = useRef<Blob | null>(null);

  const handleAnswer = (points: Partial<Record<PersonaType, number>>) => {
    const newScores = { ...scores };
    (Object.keys(points) as PersonaType[]).forEach((key) => {
      newScores[key] = (newScores[key] || 0) + (points[key] || 0);
    });
    setScores(newScores);

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      let maxScore = -1;
      let winner: PersonaType = 'cremoso';
      (Object.keys(newScores) as PersonaType[]).forEach((key) => {
        if (newScores[key] > maxScore) {
          maxScore = newScores[key];
          winner = key;
        }
      });
      setResult(PERSONAS[winner]);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScores({ lambadeiro: 0, cremoso: 0, tecnico: 0, fritador: 0, rolezeiro: 0 });
    setResult(null);
    setCopied(false);
  };

  // Generate the 9:16 story image as soon as the result appears.
  useEffect(() => {
    if (!result) {
      setStoryUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      storyBlobRef.current = null;
      return undefined;
    }

    let cancelled = false;
    const rawTitle = t(`quiz.personas.${result.id}.title`);
    const title = rawTitle.replace(result.emoji, '').trim();
    generateStoryImage({
      gradient: result.gradient,
      emoji: result.emoji,
      kicker: t('quiz:quiz.ui.story_kicker'),
      title,
      subtitle: t(`quiz.personas.${result.id}.subtitle`),
      message: t('quiz.ui.you_are'),
      slogan: t('quiz:quiz.ui.story_slogan'),
      quizLabel: t('quiz:quiz.ui.story_cta'),
      quizUrlDisplay: `djzeneyer.com${quizPath}`,
    })
      .then((blob) => {
        if (cancelled || !blob) return;
        storyBlobRef.current = blob;
        setStoryUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      })
      .catch((err) => {
        logger.error('ZOUK_PERSONA_QUIZ', 'Story image generation failed', { error: String(err) });
      });

    return () => {
      cancelled = true;
    };
  }, [result, t, quizPath]);

  const shareText = result
    ? `${t(`quiz.personas.${result.id}.shareText`)} ${t('quiz.ui.take_quiz_at')} ${quizUrl}`
    : '';

  const shareResult = useCallback(async () => {
    if (!result) return;
    const blob = storyBlobRef.current;
    const file = blob
      ? new File([blob], `zen-eyer-quiz-${result.id}.png`, { type: 'image/png' })
      : null;

    try {
      // Preferred: share the story image itself (stories / friends).
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: t('quiz.ui.meta_title', { stageName: ARTIST.identity.stageName }),
          text: shareText,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: t('quiz.ui.meta_title', { stageName: ARTIST.identity.stageName }),
          text: shareText,
          url: quizUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch (err) {
      // User cancelling the share sheet is not an error worth surfacing.
      if ((err as Error)?.name !== 'AbortError') {
        logger.error('ZOUK_PERSONA_QUIZ', 'Share failed', { error: String(err) });
      }
    }
  }, [result, shareText, t, quizUrl]);

  const downloadStory = useCallback(() => {
    if (!result || !storyUrl) return;
    const link = document.createElement('a');
    link.href = storyUrl;
    link.download = `zen-eyer-quiz-${result.id}.png`;
    link.click();
  }, [result, storyUrl]);

  const copyText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch (err) {
      logger.error('ZOUK_PERSONA_QUIZ', 'Copy failed', { error: String(err) });
    }
  }, [shareText]);

  return (
    <>
      <HeadlessSEO
        title={t('quiz.ui.meta_title', { stageName: ARTIST.identity.stageName })}
        description={t('quiz.ui.meta_desc')}
        url={quizUrl}
        image={`${ARTIST.site.baseUrl}/images/zen-eyer-og-image.png`}
        imageAlt={t('og.image_alt.default')}
      />

      <div className="min-h-screen bg-background text-text flex items-start sm:items-center justify-center p-4 relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/30 via-background to-surface z-0" />
        <div
          className="absolute inset-0 opacity-10 z-0 pointer-events-none"
          style={{ backgroundImage: `url(${patternSvg})` }}
        />

        <div className="relative z-10 w-full max-w-2xl py-6">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key={currentQuestion}
                initial={QUESTION_INITIAL}
                animate={QUESTION_ANIMATE}
                exit={QUESTION_EXIT}
                transition={QUESTION_TRANSITION}
                className="bg-surface/80 backdrop-blur-md p-5 sm:p-8 rounded-2xl shadow-2xl border border-border/10"
              >
                <h1 className="sr-only">{t('quiz.ui.h1')}</h1>
                <div className="flex justify-between items-center mb-6 text-sm text-text/50 font-mono">
                  <span>{t('quiz.ui.question_count', { current: currentQuestion + 1, total: QUESTIONS.length })}</span>
                  <span>{t('quiz.ui.complete', { percent: Math.round((currentQuestion / QUESTIONS.length) * 100) })}</span>
                </div>

                <div className="w-full bg-text/10 h-2 rounded-full mb-8 overflow-hidden">
                  <motion.div
                    className="bg-primary h-full rounded-full"
                    initial={PROGRESS_INITIAL}
                    animate={{ width: `${(currentQuestion / QUESTIONS.length) * 100}%` }}
                  />
                </div>

                <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
                  {t(`quiz:quiz.questions.q${QUESTIONS[currentQuestion].id}.text`)}
                </h2>

                <div className="space-y-4">
                  {QUESTIONS[currentQuestion].options.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={QUIZ_OPTION_HOVER}
                      whileTap={QUIZ_OPTION_TAP}
                      onClick={() => handleAnswer(option.points)}
                      className="w-full p-4 text-left bg-background/50 hover:bg-text/10 rounded-xl border border-border/5 transition-colors flex items-center justify-between group"
                    >
                      <span className="text-lg">{t(`quiz:quiz.questions.q${QUESTIONS[currentQuestion].id}.options.${OPTION_KEYS[index]}`)}</span>
                      <ChevronRight className="opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={RESULT_INITIAL}
                animate={RESULT_ANIMATE}
                className="space-y-6"
              >
                {/* Story image first — ready to post / send to friends. */}
                <div className={`mx-auto w-full max-w-[340px] rounded-[28px] bg-gradient-to-br ${result.color} p-1.5 shadow-2xl`}>
                  {storyUrl ? (
                    <img
                      src={storyUrl}
                      alt={t(`quiz.personas.${result.id}.title`)}
                      className="aspect-[9/16] w-full rounded-[22px] object-cover"
                      width="1080"
                      height="1920"
                    />
                  ) : (
                    <div className="flex aspect-[9/16] w-full items-center justify-center rounded-[22px] bg-[#fff8ec] text-8xl text-gray-800" aria-hidden="true">
                      {result.emoji}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <button
                    onClick={shareResult}
                    className="btn bg-text text-background hover:brightness-95 flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-bold transition-all"
                  >
                    <Share2 size={20} />
                    {t('quiz:quiz.ui.share_story')}
                  </button>
                  <button
                    onClick={downloadStory}
                    disabled={!storyUrl}
                    className="btn border border-border/30 hover:bg-text/10 text-text flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-bold transition-all disabled:opacity-40"
                  >
                    <Download size={20} />
                    {t('quiz:quiz.ui.download_story')}
                  </button>
                  <button
                    onClick={copyText}
                    className="btn border border-border/30 hover:bg-text/10 text-text flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-bold transition-all"
                  >
                    {copied ? <Check size={20} /> : <Copy size={20} />}
                    {copied ? t('quiz.ui.copied') : t('quiz:quiz.ui.copy_text')}
                  </button>
                </div>

                {/* Full result text below the image. */}
                <div className={`bg-gradient-to-br ${result.color} p-1 rounded-2xl shadow-2xl`}>
                  <div className="bg-background rounded-xl p-5 sm:p-8 md:p-12 text-center h-full">
                    <div className={`w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-tr ${result.color} flex items-center justify-center ${result.id === 'lambadeiro' ? 'text-gray-900' : 'text-white'} drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] ring-4 ring-white/70`}>
                      {result.icon}
                    </div>

                    <h3 className="text-text/60 uppercase tracking-widest text-sm font-bold mb-2">{t('quiz.ui.you_are')}</h3>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold mb-2 text-text">
                      {t(`quiz.personas.${result.id}.title`)}
                    </h1>
                    <p className="text-xl text-primary font-medium mb-6">{t(`quiz.personas.${result.id}.subtitle`)}</p>

                    <p className="text-text/70 text-lg leading-relaxed mb-10 max-w-lg mx-auto border-t border-b border-border/10 py-6">
                      {t(`quiz.personas.${result.id}.description`)}
                    </p>

                    <button
                      onClick={resetQuiz}
                      className="btn border border-border/30 hover:bg-text/10 text-text inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full font-bold transition-all"
                    >
                      <RefreshCw size={20} />
                      {t('quiz.ui.take_again')}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
};

export default React.memo(ZoukPersonaQuizPage);
